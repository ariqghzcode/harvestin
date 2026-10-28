import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "HarvestIn - Platform B2B Agrikultur Petani & UMKM Indonesia",
  description:
    "Platform digital B2B penghubung langsung petani lokal (first supplier) dengan pelaku UMKM di seluruh Indonesia. Dilengkapi peta geospasial terdekat, negosiasi harga ala inDrive, dan ulasan terverifikasi.",
  keywords: [
    "HarvestIn",
    "Agrikultur",
    "B2B Petani UMKM",
    "Supplier Pertama",
    "Sayur Buah Murah",
    "Negosiasi inDrive",
    "PostGIS Peta Pertanian",
  ],
};

import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${nunitoSans.variable}`}>
      <body className="text-slate-800 antialiased min-h-screen flex flex-col bg-[#f7f9ff]">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
