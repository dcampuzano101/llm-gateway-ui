import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MuleSoft LLM Gateway - Semantic Routing",
  description:
    "Intelligent LLM routing powered by MuleSoft Omni Gateway semantic analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
