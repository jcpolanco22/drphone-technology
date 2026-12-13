import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

// Subida pública de comprobantes de transferencia (checkout). Sin auth porque
// el cliente aún no tiene cuenta; se limita a imágenes de máx 5MB.
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) {
      return Response.json({ error: "Archivo requerido" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return Response.json({ error: "El comprobante debe pesar máximo 5MB" }, { status: 400 });
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "application/pdf"];
    if (!allowed.includes(file.type)) {
      return Response.json({ error: "Sube una imagen o PDF del comprobante" }, { status: 400 });
    }
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const rawExt = (file.name.split(".").pop() || "jpg").toLowerCase().slice(0, 5);
    const safeExt = ["jpg", "jpeg", "png", "webp", "gif", "avif", "pdf", "heic"].includes(rawExt)
      ? rawExt
      : "jpg";
    const filename = `recibo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
    const dir = path.join(process.cwd(), "public", "uploads", "receipts");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
    return Response.json({ url: `/uploads/receipts/${filename}` }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error subiendo comprobante" }, { status: 500 });
  }
}
