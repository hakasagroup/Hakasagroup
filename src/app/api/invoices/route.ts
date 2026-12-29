import { desc, eq, like } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import {
  INVOICE_STATUSES,
  invoiceItems,
  invoices,
  type InvoiceStatus,
} from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";

export type IncomingInvoiceItem = {
  serviceId?: unknown;
  description?: unknown;
  qty?: unknown;
  unitPrice?: unknown;
};

function sanitizeItems(rawItems: unknown) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return null;

  const cleaned: {
    serviceId: string | null;
    description: string;
    qty: number;
    unitPrice: number;
    amount: number;
  }[] = [];

  for (const item of rawItems as IncomingInvoiceItem[]) {
    const description =
      typeof item.description === "string" ? item.description.trim() : "";
    const qty = Math.floor(Number(item.qty));
    const unitPrice = Math.round(Number(item.unitPrice));

    if (!description || !Number.isFinite(qty) || qty < 1) return null;
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return null;

    cleaned.push({
      serviceId:
        typeof item.serviceId === "string" && item.serviceId.trim()
          ? item.serviceId.trim()
          : null,
      description,
      qty,
      unitPrice,
      amount: qty * unitPrice,
    });
  }

  return cleaned;
}

function computeTotals(
  items: { amount: number }[],
  rawDiscount: unknown,
  rawTaxRate: unknown,
) {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discountNum = Number(rawDiscount);
  const discount =
    Number.isFinite(discountNum) && discountNum > 0
      ? Math.min(subtotal, Math.round(discountNum))
      : 0;
  const taxRateNum = Number(rawTaxRate);
  const taxRate =
    Number.isFinite(taxRateNum) && taxRateNum >= 0
      ? Math.min(100, Math.round(taxRateNum))
      : 0;
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round((taxable * taxRate) / 100);
  const total = taxable + taxAmount;
  return { subtotal, discount, taxRate, taxAmount, total };
}

export async function GET(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat mengakses invoice." },
      { status: 403 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const validStatus =
      statusParam && (INVOICE_STATUSES as readonly string[]).includes(statusParam)
        ? (statusParam as InvoiceStatus)
        : null;

    const db = await getDb();
    const rows = validStatus
      ? await db
          .select()
          .from(invoices)
          .where(eq(invoices.status, validStatus))
          .orderBy(desc(invoices.createdAt))
      : await db.select().from(invoices).orderBy(desc(invoices.createdAt));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Failed to fetch invoices:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar invoice." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat membuat invoice." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const clientName =
      typeof body.clientName === "string" ? body.clientName.trim() : "";
    const issueDate =
      typeof body.issueDate === "string" ? body.issueDate.trim() : "";
    const cleanedItems = sanitizeItems(body.items);

    if (!clientName || !issueDate) {
      return NextResponse.json(
        { error: "Nama klien dan tanggal invoice wajib diisi." },
        { status: 400 },
      );
    }
    if (!cleanedItems) {
      return NextResponse.json(
        {
          error:
            "Minimal 1 item layanan dengan deskripsi, qty >= 1, dan harga >= 0.",
        },
        { status: 400 },
      );
    }

    const statusRaw = typeof body.status === "string" ? body.status : "UNPAID";
    const status: InvoiceStatus = (
      INVOICE_STATUSES as readonly string[]
    ).includes(statusRaw)
      ? (statusRaw as InvoiceStatus)
      : "UNPAID";

    const totals = computeTotals(cleanedItems, body.discount, body.taxRate);

    const db = await getDb();
    const ym = issueDate.replace(/-/g, "").slice(0, 6);
    const prefix = `INV/HKG/${/^\d{6}$/.test(ym) ? ym : new Date().toISOString().slice(0, 7).replace("-", "")}/`;

    const existing = await db
      .select({ invoiceNumber: invoices.invoiceNumber })
      .from(invoices)
      .where(like(invoices.invoiceNumber, `${prefix}%`));

    let maxSeq = 0;
    for (const row of existing) {
      const seqPart = Number(row.invoiceNumber.slice(prefix.length));
      if (Number.isFinite(seqPart) && seqPart > maxSeq) maxSeq = seqPart;
    }
    const invoiceNumber = `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;

    const invoiceId = crypto.randomUUID();
    const now = new Date();

    const [created] = await db
      .insert(invoices)
      .values({
        id: invoiceId,
        invoiceNumber,
        clientName,
        clientCompany:
          typeof body.clientCompany === "string" && body.clientCompany.trim()
            ? body.clientCompany.trim()
            : null,
        clientEmail:
          typeof body.clientEmail === "string" && body.clientEmail.trim()
            ? body.clientEmail.trim()
            : null,
        clientPhone:
          typeof body.clientPhone === "string" && body.clientPhone.trim()
            ? body.clientPhone.trim()
            : null,
        clientAddress:
          typeof body.clientAddress === "string" && body.clientAddress.trim()
            ? body.clientAddress.trim()
            : null,
        status,
        issueDate,
        dueDate:
          typeof body.dueDate === "string" && body.dueDate.trim()
            ? body.dueDate.trim()
            : null,
        subtotal: totals.subtotal,
        discount: totals.discount,
        taxRate: totals.taxRate,
        taxAmount: totals.taxAmount,
        total: totals.total,
        notes:
          typeof body.notes === "string" && body.notes.trim()
            ? body.notes.trim()
            : null,
        createdById: session.sub,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const insertedItems = await db
      .insert(invoiceItems)
      .values(
        cleanedItems.map((item) => ({
          id: crypto.randomUUID(),
          invoiceId,
          serviceId: item.serviceId,
          description: item.description,
          qty: item.qty,
          unitPrice: item.unitPrice,
          amount: item.amount,
        })),
      )
      .returning();

    return NextResponse.json(
      { ...created, items: insertedItems },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create invoice:", error);
    return NextResponse.json(
      { error: "Gagal membuat invoice." },
      { status: 500 },
    );
  }
}
