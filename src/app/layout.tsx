import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Black 42 | The Hub",
  description:
    "Black 42 — a collective of four companies shaping the future of AI, design, digital marketing, and autonomous systems.",
  keywords: ["Black 42", "AI Labs", "Boceto", "MKG Digital", "AVA 10"],
  openGraph: {
    title: "Black 42 | The Hub",
    description: "A collective of four companies shaping the future.",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon.ico" },
    ],
    apple: "/favicon/apple-touch-icon.png",
    other: [
      { rel: "manifest", url: "/favicon/site.webmanifest" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-black text-starlight antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
