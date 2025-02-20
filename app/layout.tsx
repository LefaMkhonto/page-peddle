import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@radix-ui/react-tooltip";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PagePeddle", template: "%s - PagePeddle" },
  description:
    "PagePeddle is the ultimate platform for students to buy, sell, and trade books and textbooks seamlessly. Connect with peers, find affordable books, and save money on your studies. Join today to simplify your textbook experience!",
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <TooltipProvider>
        <body className={inter.className}>{children}</body>
      </TooltipProvider>
    </html>
  );
}
