import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST() {
  const r = await ensureSeeded();
  return Response.json(r);
}

export async function GET() {
  const r = await ensureSeeded();
  return Response.json(r);
}
