// Customer logo uploads (custom-gear page) → S3, served at https://www.hsracegear.com/media/...
// Replaces the Vercel Blob version. The server's IAM role grants s3:PutObject; no keys in .env.
// (Copied from the production server 2026-11-29 so the repo matches what is live.)
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import crypto from "crypto";

const s3 = new S3Client({ region: process.env.AWS_REGION || "ap-southeast-2" });
// Matches ACCEPTED in components/hsRaceGear/customGear/LogoUpload.jsx
const ALLOWED = new Set(["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/webp", "application/pdf"]);

export async function POST(request) {
  try {
    const file = (await request.formData()).get("file");
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "File size exceeds 5MB limit" }, { status: 400 });
    if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    const safe = file.name.replace(/[^A-Za-z0-9._-]/g, "_");
    const rel = `logo-uploads/${crypto.randomUUID().slice(0, 8)}-${safe}`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.IMAGES_BUCKET, Key: `hs-race-gear/${rel}`,
      Body: Buffer.from(await file.arrayBuffer()), ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }));
    return NextResponse.json({ url: `${process.env.CDN_BASE.replace(/\/$/, "")}/${rel}`, pathname: rel });
  } catch (error) {
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}
