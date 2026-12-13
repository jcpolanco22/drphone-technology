import { db } from "@/db";
import { newsletter } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return Response.json({ error: "Email inválido" }, { status: 400 });
    }
    try {
      await db.insert(newsletter).values({ email });
    } catch {
      // ya suscrito
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}
