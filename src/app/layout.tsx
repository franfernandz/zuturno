import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ChakraProvider } from "@/infra/chakra";
import { ToastProvider } from "@/shared/components/ToastProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zuturno",
  description: "Plataforma de gestión de turnos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ChakraProvider>
          <ToastProvider>{children}</ToastProvider>
        </ChakraProvider>
      </body>
    </html>
  );
}
