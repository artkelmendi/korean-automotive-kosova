import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "Korean Automotive Kosova | Vetura nga Korea në Kosovë",
  description:
    "Vetura nga tregu korean me kilometra të garantuara, inspektim falas dhe transport 35–45 ditë. Prishtinë, Mitrovicë, Gjakovë, Berlin. Tel. 049 120 275.",
  openGraph: {
    title: "Korean Automotive Kosova",
    description: "Vetura nga Korea në Kosovë. Kilometra të garantuara, inspektim falas, transport 35–45 ditë.",
    locale: "sq_XK",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#060709" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
