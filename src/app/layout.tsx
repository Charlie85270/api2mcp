import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const SITE_URL = "https://api2mcp.dev";
const TITLE = "API2MCP — Generate MCP Servers from OpenAPI Specs";
const DESCRIPTION =
  "Convert any OpenAPI/Swagger specification into a fully working MCP server. Visual endpoint selection, live code preview, and client-side generation — your specs never leave the browser.";

export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: "%s | API2MCP",
  },
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),

  keywords: [
    "MCP server generator",
    "OpenAPI to MCP",
    "Swagger to MCP",
    "Model Context Protocol",
    "MCP tools",
    "API integration",
    "Claude MCP",
    "OpenAI MCP",
    "MCP server builder",
    "code generator",
    "OpenAPI 3.0",
    "OpenAPI 3.1",
    "Swagger 2.0",
    "AI tools",
    "Claude Desktop",
    "Cursor MCP",
    "VS Code MCP",
  ],

  authors: [{ name: "API2MCP" }],
  creator: "API2MCP",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "API2MCP",
    title: TITLE,
    description: DESCRIPTION,
  },

  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  alternates: {
    canonical: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head />
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${outfit.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
