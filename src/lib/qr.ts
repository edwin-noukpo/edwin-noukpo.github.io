/**
 * QR codes generated at build time as inline SVG (spec §9: printed pages
 * replace videos by their thumbnail + a QR code). No client JavaScript.
 */
import QRCode from "qrcode";

export async function qrSvg(text: string): Promise<string> {
  const svg = await QRCode.toString(text, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });
  // Scale to its container; screen readers get the URL from the caption.
  return svg.replace(
    "<svg ",
    '<svg width="100%" height="100%" aria-hidden="true" focusable="false" ',
  );
}
