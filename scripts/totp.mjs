#!/usr/bin/env node
/**
 * newmall — demo helper: print the current TOTP code for a secret (Stage 5.1).
 *
 * The /2fa enrolment page shows the QR code AND the manual secret. A phone
 * camera turns the QR into an `otpauth://` URI — not a web link, so a browser
 * shows nothing. If you do not want to install an authenticator app (free
 * options: Ente Auth, Aegis, 2FAS, Authy, Microsoft Authenticator), paste the
 * secret from the page into this script instead:
 *
 *   node scripts/totp.mjs <base32-secret>
 *   node scripts/totp.mjs "otpauth://totp/newmall:admin@newmall.uz?secret=...&issuer=newmall"
 *   node scripts/totp.mjs <secret> --at 59        # RFC 6238 check → 287082
 *
 * DEMO ONLY: whoever holds the secret can produce codes — a real deployment
 * keeps the secret on a separate device. The secret is never stored here.
 */
import { createHmac } from "node:crypto";

function base32Decode(input) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const char of clean) {
    const value = alphabet.indexOf(char);
    if (value === -1) throw new Error(`invalid base32 character: ${char}`);
    bits += value.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

function totpCode(secret, { at, digits = 6, period = 30 }) {
  const key = base32Decode(secret);
  const counter = Math.floor(at / period);
  const message = Buffer.alloc(8);
  message.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
  message.writeUInt32BE(counter >>> 0, 4);
  const digest = createHmac("sha1", key).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const value = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(value % 10 ** digits).padStart(digits, "0");
}

const args = process.argv.slice(2);
const atFlag = args.indexOf("--at");
const at = atFlag !== -1 ? Number(args[atFlag + 1]) : undefined;
const raw = args.find(
  (arg, index) => !arg.startsWith("--") && (atFlag === -1 || index !== atFlag + 1),
);
if (!raw) {
  console.error(
    "Usage: node scripts/totp.mjs <base32-secret | otpauth://...> [--at <unix-seconds>]",
  );
  process.exit(1);
}

let secret = raw;
let digits = 6;
let period = 30;
if (raw.startsWith("otpauth://")) {
  const uri = new URL(raw);
  secret = uri.searchParams.get("secret") ?? "";
  digits = Number(uri.searchParams.get("digits") ?? 6);
  period = Number(uri.searchParams.get("period") ?? 30);
}
if (!secret) {
  console.error("No secret found (pass a base32 secret or an otpauth:// URI with ?secret=)");
  process.exit(1);
}

const now = Math.floor(Date.now() / 1000);
const code = totpCode(secret, { at: at ?? now, digits, period });
if (at !== undefined) {
  console.log(code);
} else {
  console.log(`${code}  (valid for ${period - (now % period)}s)`);
}
