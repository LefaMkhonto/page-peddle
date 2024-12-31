import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Trade and Exchange Textbooks Easily",
  description:
    "PagePeddle is the ultimate platform for students to buy, sell, and trade textbooks seamlessly. Connect with peers, find affordable books, and save money on your studies. Join today to simplify your textbook experience!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
