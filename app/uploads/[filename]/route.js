import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contentTypes = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf"
};

// Production's public-file index does not include uploads added after startup.
export async function GET(_request, { params }) {
  const { filename } = params;
  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const file = await readFile(path.join(process.cwd(), "public", "uploads", filename));
    return new Response(file, {
      headers: {
        "Content-Type": contentTypes[path.extname(filename).toLowerCase()] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "public, max-age=3600"
      }
    });
  } catch (error) {
    if (error.code === "ENOENT") return new Response("Not found", { status: 404 });
    console.error("Upload GET error:", error);
    return new Response("Unable to read file", { status: 500 });
  }
}
