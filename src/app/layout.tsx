import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "@/app/globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://surajkumarsah.dev"),
  title: "Suraj Kumar Sah | Full-Stack Software Engineer",
  description:
    "Portfolio of Suraj Kumar Sah — Full-Stack Software Engineer based in Kathmandu, Nepal. Creator of BlushBook and DevGuard AI. Specializing in React, Node.js, PostgreSQL, static analysis, and complex client-side state.",
  keywords: [
    "Suraj Kumar Sah",
    "Full-Stack Software Engineer",
    "React Developer",
    "Node.js Developer",
    "PostgreSQL",
    "Zustand",
    "DevGuard AI",
    "BlushBook",
    "Kathmandu Nepal Developer",
    "RESTful APIs",
  ],
  authors: [{ name: "Suraj Kumar Sah" }],
  openGraph: {
    title: "Suraj Kumar Sah | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer with hands-on experience architecting and shipping production React, Node.js, and PostgreSQL web platforms.",
    url: "https://surajkumarsah.dev",
    siteName: "Suraj Kumar Sah Portfolio",
    locale: "en_US",
    type: "website",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "Suraj Kumar Sah — Full-Stack Software Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Suraj Kumar Sah | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer with hands-on experience architecting and shipping production React, Node.js, and PostgreSQL web platforms.",
    images: ["/og-image.svg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-paper text-ink antialiased selection:bg-accent selection:text-paper min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
