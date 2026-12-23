import { ogImage, ogSize } from "@/lib/og-image";

export const alt = "Aragon: everything I build, on one wall.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Everything I build, on one wall.");
}
