// Minimal types for the part of `qrcode` used here (the package ships none;
// @types/qrcode would pull @types/node into the project).
declare module "qrcode" {
  interface QRCodeToStringOptions {
    type?: "svg" | "utf8" | "terminal";
    margin?: number;
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
    color?: { dark?: string; light?: string };
  }
  export function toString(
    text: string,
    options?: QRCodeToStringOptions,
  ): Promise<string>;
  const QRCode: { toString: typeof toString };
  export default QRCode;
}
