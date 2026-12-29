import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const USER_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const LEAD_STATUSES = ["NEW", "CONTACTED", "WON", "LOST"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const INVOICE_STATUSES = [
  "DRAFT",
  "UNPAID",
  "PAID",
  "CANCELLED",
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<UserRole>().notNull().default("ADMIN"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const services = sqliteTable("services", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  price: integer("price"),
  priceLabel: text("price_label"),
  shortDesc: text("short_desc").notNull(),
  featuresJson: text("features_json").notNull().default("[]"),
  requirementsJson: text("requirements_json").notNull().default("[]"),
  processJson: text("process_json").notNull().default("[]"),
  contentHtml: text("content_html"),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  image: text("image"),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  metaTitle: text("meta_title"),
  metaDesc: text("meta_desc"),
  keywords: text("keywords"),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  whatsapp: text("whatsapp").notNull(),
  email: text("email"),
  source: text("source"),
  notes: text("notes"),
  status: text("status").$type<LeadStatus>().notNull().default("NEW"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const invoices = sqliteTable("invoices", {
  id: text("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  clientName: text("client_name").notNull(),
  clientCompany: text("client_company"),
  clientEmail: text("client_email"),
  clientPhone: text("client_phone"),
  clientAddress: text("client_address"),
  status: text("status").$type<InvoiceStatus>().notNull().default("DRAFT"),
  issueDate: text("issue_date").notNull(),
  dueDate: text("due_date"),
  subtotal: integer("subtotal").notNull().default(0),
  discount: integer("discount").notNull().default(0),
  taxRate: integer("tax_rate").notNull().default(0),
  taxAmount: integer("tax_amount").notNull().default(0),
  total: integer("total").notNull().default(0),
  notes: text("notes"),
  createdById: text("created_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const invoiceItems = sqliteTable("invoice_items", {
  id: text("id").primaryKey(),
  invoiceId: text("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),
  serviceId: text("service_id").references(() => services.id, {
    onDelete: "set null",
  }),
  description: text("description").notNull(),
  qty: integer("qty").notNull().default(1),
  unitPrice: integer("unit_price").notNull().default(0),
  amount: integer("amount").notNull().default(0),
});
