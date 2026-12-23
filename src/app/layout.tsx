import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Footer, Nav, ToastProvider } from "@/design/components";
import { SearchButton } from "@/store/components/search-dialog";
import { AurelixBridge } from "@/components/aurelix-bridge";
import { themeScript } from "@/design/components/theme-script";
import { jsonLd } from "@/lib/json-ld";
import { footerGroups, navAction, navItems } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], style: ["normal", "italic"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const DESCRIPTION =
  "Client sites, products, agent systems and the writing about them, by Craig Kunte in Cape Town. Every piece says what it is, what it was built with, and whether it is live.";

export const metadata: Metadata = {
  title: {
    default: "Aragon: everything Craig Kunte builds",
    template: "%s | Aragon",
  },
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Aragon",
    title: "Aragon: everything Craig Kunte builds",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Aragon: everything Craig Kunte builds",
    description: DESCRIPTION,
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
  name: "Aragon",
  alternateName: ["A.R.A.G.O.N.", "Automated RAG Orchestrated Narratives"],
  url: SITE_URL,
  description: "Client builds, products, agent systems and writing by Craig Kunte.",
  author: {
    "@type": "Person",
    name: "Craig Kunte",
    jobTitle: "AI Systems Architect",
    url: "https://github.com/craigdanielk",
  },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${sourceSerif.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }} />
        <ToastProvider>
          <Nav items={navItems} action={navAction}>
            <SearchButton />
          </Nav>
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer groups={footerGroups}>
            <p>Everything here was built by Craig Kunte in Cape Town, with help from the agents. Logos belong to their owners.</p>
          </Footer>
          {modal}
        </ToastProvider>
        <AurelixBridge />
      </body>
    </html>
  );
}
