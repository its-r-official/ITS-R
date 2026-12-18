import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Eligible Basis",
  description: "Eligible Basis member portal",
  applicationName: "Eligible Basis"
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1020" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header />{children}<footer className="footer">Eligible Basis · Pakistan <span>Demo environment — financial transactions are disabled.</span></footer></body></html>;
}
