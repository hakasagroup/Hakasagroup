import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import {
  INVOICE_STATUSES,
  invoiceItems,
  invoices,
  type InvoiceStatus,
} from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";

type InvoiceRouteContext = {
  params: Promise<{ id: string }>;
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

  for (const raw of rawItems) {
    const item = raw as Record<string, unknown>;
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

export async function GET(_request: Request, { params }: InvoiceRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const db = await getDb();
    const [invoice] = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .limit(1);

    if (!invoice) {
      return NextResponse.json(
        { error: "Invoice tidak ditemukan." },
        { status: 404 },
      );
    }

    const items = await db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id));

    return NextResponse.json({ ...invoice, items });
  } catch (error) {
    console.error("Failed to fetch invoice:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail invoice." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: InvoiceRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const db = await getDb();

    const [existing] = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Invoice tidak ditemukan." },
        { status: 404 },
      );
    }

    const updates: Partial<typeof invoices.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.status === "string") {
      if (!(INVOICE_STATUSES as readonly string[]).includes(body.status)) {
        return NextResponse.json(
          { error: "Status invoice tidak valid." },
          { status: 400 },
        );
      }
      updates.status = body.status as InvoiceStatus;
    }

    if (typeof body.clientName === "string") {
      const val = body.clientName.trim();
      if (!val) {
        return NextResponse.json(
          { error: "Nama klien wajib diisi." },
          { status: 400 },
        );
      }
      updates.clientName = val;
    }
    if (body.clientCompany !== undefined) {
      updates.clientCompany =
        typeof body.clientCompany === "string" && body.clientCompany.trim()
          ? body.clientCompany.trim()
          : null;
    }
    if (body.clientEmail !== undefined) {
      updates.clientEmail =
        typeof body.clientEmail === "string" && body.clientEmail.trim()
          ? body.clientEmail.trim()
          : null;
    }
    if (body.clientPhone !== undefined) {
      updates.clientPhone =
        typeof body.clientPhone === "string" && body.clientPhone.trim()
          ? body.clientPhone.trim()
          : null;
    }
    if (body.clientAddress !== undefined) {
      updates.clientAddress =
        typeof body.clientAddress === "string" && body.clientAddress.trim()
          ? body.clientAddress.trim()
          : null;
    }
    if (typeof body.issueDate === "string" && body.issueDate.trim()) {
      updates.issueDate = body.issueDate.trim();
    }
    if (body.dueDate !== undefined) {
      updates.dueDate =
        typeof body.dueDate === "string" && body.dueDate.trim()
          ? body.dueDate.trim()
          : null;
    }
    if (body.notes !== undefined) {
      updates.notes =
        typeof body.notes === "string" && body.notes.trim()
          ? body.notes.trim()
          : null;
    }

    let nextItems = await db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id));

    if (body.items !== undefined) {
      const cleaned = sanitizeItems(body.items);
      if (!cleaned) {
        return NextResponse.json(
          {
            error:
              "Minimal 1 item layanan dengan deskripsi, qty >= 1, dan harga >= 0.",
          },
          { status: 400 },
        );
      }

      const totals = computeTotals(
        cleaned,
        body.discount ?? existing.discount,
        body.taxRate ?? existing.taxRate,
      );
      updates.subtotal = totals.subtotal;
      updates.discount = totals.discount;
      updates.taxRate = totals.taxRate;
      updates.taxAmount = totals.taxAmount;
      updates.total = totals.total;

      await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
      nextItems = await db
        .insert(invoiceItems)
        .values(
          cleaned.map((item) => ({
            id: crypto.randomUUID(),
            invoiceId: id,
            serviceId: item.serviceId,
            description: item.description,
            qty: item.qty,
            unitPrice: item.unitPrice,
            amount: item.amount,
          })),
        )
        .returning();
    } else if (body.discount !== undefined || body.taxRate !== undefined) {
      const totals = computeTotals(
        nextItems,
        body.discount ?? existing.discount,
        body.taxRate ?? existing.taxRate,
      );
      updates.subtotal = totals.subtotal;
      updates.discount = totals.discount;
      updates.taxRate = totals.taxRate;
      updates.taxAmount = totals.taxAmount;
      updates.total = totals.total;
    }

    const [updated] = await db
      .update(invoices)
      .set(updates)
      .where(eq(invoices.id, id))
      .returning();

    return NextResponse.json({ ...updated, items: nextItems });
  } catch (error) {
    console.error("Failed to update invoice:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui invoice." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: InvoiceRouteContext,
) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const db = await getDb();
    await db.delete(invoices).where(eq(invoices.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete invoice:", error);
    return NextResponse.json(
      { error: "Gagal menghapus invoice." },
      { status: 500 },
    );
  }
}
