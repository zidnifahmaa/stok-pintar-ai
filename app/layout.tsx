import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stok Pintar AI | Dashboard Prediksi Stok",
  description: "Dashboard analisis stok dan prediksi permintaan menggunakan machine learning.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
