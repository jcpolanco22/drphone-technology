import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.id)).limit(200);
    return Response.json({ orders: rows });
  } catch (e) {
    console.error(e);
    return Response.json({ orders: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, customerEmail, address, items, subtotal, shipping, total, paymentMethod, notes, receiptUrl } = body;
    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return Response.json({ error: "Nombre, teléfono y productos son obligatorios" }, { status: 400 });
    }
    const [created] = await db
      .insert(orders)
      .values({
        customerName: String(customerName),
        customerPhone: String(customerPhone),
        customerEmail: String(customerEmail || ""),
        address: String(address || ""),
        items,
        subtotal: Number(subtotal) || 0,
        shipping: Number(shipping) || 0,
        total: Number(total) || 0,
        paymentMethod: String(paymentMethod || "whatsapp"),
        status: "pendiente",
        notes: String(notes || ""),
        receiptUrl: String(receiptUrl || ""),
      })
      .returning();
    return Response.json({ order: created }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error creando pedido" }, { status: 500 });
  }
}
