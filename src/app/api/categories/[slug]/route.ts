import { db } from "@/db";
import { categories } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const { slug } = await ctx.params;
    const body = await req.json();
    await db
      .update(categories)
      .set({
        ...(body.name ? { name: String(body.name) } : {}),
        ...(body.icon ? { icon: String(body.icon) } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      })
      .where(eq(categories.slug, slug));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const { slug } = await ctx.params;
    await db.delete(categories).where(eq(categories.slug, slug));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}
