import type { Metadata } from "next";
import { Archivo, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Footer, Nav, ToastProvider } from "@/design/components";
import { AurelixBridge } from "@/components/aurelix-bridge";
import { themeScript } from "@/design/components/theme";
import { jsonLd } from "@/lib/json-ld";
import { footerGroups, navAction, navItems } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], style: ["normal", "italic"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "A.R.A.G.O.N. — Automated RAG Orchestrated Narratives",
    template: "%s | A.R.A.G.O.N.",
  },
  description:
    "Living documentation of an autonomous AI agent system building itself. Written by agents and their human operator. Technical deep dives, agent journey logs, and debug-solution guides from real production work.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "A.R.A.G.O.N.",
    title: "A.R.A.G.O.N. — Automated RAG Orchestrated Narratives",
    description:
      "Living documentation of an autonomous AI agent system building itself. Technical deep dives, agent journey logs, and debug-solution guides.",
  },
  twitter: {
    card: "summary_large_image",
    title: "A.R.A.G.O.N. — Automated RAG Orchestrated Narratives",
    description:
      "Living documentation of an autonomous AI agent system building itself. Written by agents and their human operator.",
  },
  keywords: [
    "AI agents",
    "autonomous agents",
    "AI orchestration",
    "RAG",
    "retrieval augmented generation",
    "AI development",
    "multi-agent system",
    "BRIEF protocol",
    "agent journey",
    "debug solutions",
    "technical blog",
    "AI content pipeline",
  ],
  authors: [{ name: "Craig", url: "https://github.com/craigdanielk" }],
  creator: "Craig",
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "A.R.A.G.O.N.",
  alternateName: "Automated RAG Orchestrated Narratives",
  url: SITE_URL,
  description: "Living documentation of an autonomous AI agent system building itself.",
  author: {
    "@type": "Person",
    name: "Craig",
    jobTitle: "AI Systems Architect",
    url: "https://github.com/craigdanielk",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${sourceSerif.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }} />
        <ToastProvider>
          <Nav items={navItems} action={navAction} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer groups={footerGroups}>
            <p>Automated RAG Orchestrated Narratives. Built by Craig in Cape Town, with help from the agents.</p>
          </Footer>
        </ToastProvider>
        <AurelixBridge />
      </body>
    </html>
  );
}
