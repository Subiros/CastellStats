import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Castellstats",
  description: "La comunitat digital del món casteller."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ca"><body>{children}</body></html>;
}
