import fs from "fs";
import path from "path";

let cachedFontFace: string | null = null;

export function getBengaliFontFaceCss(): string {
  if (cachedFontFace) return cachedFontFace;

  const fontPath = path.join(
    process.cwd(),
    "public/fonts/NotoSansBengali-Regular.ttf",
  );
  const fontBase64 = fs.readFileSync(fontPath).toString("base64");

  cachedFontFace = `
    @font-face {
      font-family: 'NotoBengali';
      src: url(data:font/truetype;charset=utf-8;base64,${fontBase64}) format('truetype');
      font-weight: normal;
      font-style: normal;
      font-display: swap;
    }
    * { font-family: 'NotoBengali', sans-serif; }
  `;

  return cachedFontFace;
}
