#!/usr/bin/env node
/**
 * newmall — generate the demo QR code SVGs (Stage 6.6).
 *
 * Each QR encodes the map URL with `?qr=<id>`; the map opens on that floor,
 * selects the access point and logs `map_open` with the QR id (TZ §8/§12).
 * Run after the deploy with the live base URL:
 *
 *   SITE_URL=https://<live-domain> npm run gen:qr
 *
 * Local default: http://localhost:3000 (taken from `.env` SITE_URL when set).
 * Writes `public/qr/<id>.svg` (9 files): entrance-f1 + lift/escalator f1–f4.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readEnv(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    out[t.slice(0, i).trim()] = t
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = readEnv(path.join(root, ".env"));
const base = (
  process.env.SITE_URL ??
  env.SITE_URL ??
  env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "");

const ids = ["entrance-f1"];
for (const floor of [1, 2, 3, 4]) {
  ids.push(`lift-f${floor}`, `escalator-f${floor}`);
}

const outDir = path.join(root, "public", "qr");
fs.mkdirSync(outDir, { recursive: true });

for (const id of ids) {
  const url = `${base}/xarita?qr=${id}`;
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 512,
  });
  fs.writeFileSync(path.join(outDir, `${id}.svg`), svg);
  console.log(`${id}.svg → ${url}`);
}
console.log(`Done: ${ids.length} QR files in public/qr (base: ${base})`);
