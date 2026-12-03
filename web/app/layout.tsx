import type { Metadata } from "next";
import { Lora, Noto_Sans } from "next/font/google";
import "./globals.css";

// Lora for headings, Noto Sans for text: calm and professional, with wide language and accent support.
const lora = Lora({ variable: "--font-head", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["500", "600"] });
const noto = Noto_Sans({ variable: "--font-body", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "SayIt: speak English naturally",
  description: "Practise speaking English and get clear, private feedback on pace, pauses and intonation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lora.variable} ${noto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
