import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Kaspi Ноутбуки — Дашборд | Астана",
  description: "Полный анализ всех ноутбуков на Kaspi.kz в Астане. Фильтрация, сортировка, Dev Score.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full" style={{ colorScheme: 'dark' }}>
      <body className={`${inter.className} h-full bg-[#0a0a0a] text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
