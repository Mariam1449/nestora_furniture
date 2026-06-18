import fs from "node:fs";
import path from "node:path";

const LEGACY_MARKUP_PATH = path.join(process.cwd(), "index.html");

export function getSiteMarkup() {
  const html = fs.readFileSync(LEGACY_MARKUP_PATH, "utf8");
  const bodyMatch =
    html.match(/<body>([\s\S]*?)<script src="script\.js"><\/script>\s*<\/body>/i) ??
    html.match(/<body>([\s\S]*?)<\/body>/i);

  if (!bodyMatch) {
    throw new Error("Unable to extract legacy HTML body content.");
  }

  return bodyMatch[1]
    .replaceAll("assets/", "/assets/")
    .replaceAll("923001234567", "923064091202")
    .trim();
}
