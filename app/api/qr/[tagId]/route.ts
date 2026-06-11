import QRCode from "qrcode";
import { headers } from "next/headers";

export async function GET(
  _req: Request,
  { params }: { params: { tagId: string } }
) {
  const host = headers().get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const url = `${proto}://${host}/b/${params.tagId}`;
  const png = await QRCode.toBuffer(url, { width: 480, margin: 2 });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
  });
}
