import fs from "node:fs";
import path from "node:path";

/**
 * True when a file exists under `public/` (Stage 6.8): the home hero renders
 * its photo/video only when the developer has dropped the asset in, and falls
 * back to the text-only hero otherwise (docs/DESIGN_6.8.md §2.1).
 * Rejects paths that are not absolute public paths or try to escape `public/`.
 */
export function publicAssetExists(publicPath: string): boolean {
  if (!publicPath.startsWith("/") || publicPath.includes("..")) return false;
  if (publicPath.includes("\\")) return false;
  const file = path.join(process.cwd(), "public", publicPath.replace(/^\/+/, ""));
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}
