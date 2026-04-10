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
