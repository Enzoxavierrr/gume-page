import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";

const letra = Familjen_Grotesk({ subsets: ["latin"], variable: "--letra", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://gume-page.vercel.app"),
  title: "Gume",
  description: "Gume, barbearia. Corte, barba e navalha com hora marcada.",
};
export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={letra.variable}>
      <body>{children}</body>
    </html>
  );
}
