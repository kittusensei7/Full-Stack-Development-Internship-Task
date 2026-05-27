import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "She Can Foundation — Community Connect Portal",
  description: "Empowering women in technology through mentorship, resources, events, and a supportive full-stack networking portal.",
  metadataBase: new URL(process.env.NEXTAUTH_URL || "https://shecanfoundation.org"),
  keywords: ["women in tech", "mentorship", "coding bootcamps", "career placement", "female developers", "tech community"],
  authors: [{ name: "She Can Foundation" }],
  openGraph: {
    title: "She Can Foundation — Community Connect Portal",
    description: "Empowering women in technology through mentorship, resources, and career pathways. Join our active tech community connect portal today!",
    url: "https://shecanfoundation.org",
    siteName: "She Can Foundation Portal",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "She Can Foundation - Empowering Women in Tech",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "She Can Foundation — Community Connect Portal",
    description: "Empowering women in technology through mentorship, resources, and career pathways.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Providers>
          <Navbar />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
