import type { Metadata, Viewport } from "next";
import "./globals.css";
import { OrganizationJsonLd } from "@/components/JsonLd";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { CompareProvider } from "@/lib/compare/CompareContext";
import { AICustomerChatbot } from "@/components/ai";

export const viewport: Viewport = {
  themeColor: "#0B192C",
};

export const metadata: Metadata = {
  title: {
    default: "PronaX | Prona që kërkon. Shtëpia që meriton. — Kosovë",
    template: "%s | PronaX Kosovë",
  },
  description:
    "Tregu kryesor i pasurive të paluajtshme në Republikën e Kosovës. Gjej banesa, shtëpi, troje dhe lokale afariste në të gjitha 38 komunat e Kosovës. Publiko me planet tona transparente: Falas (3 ditë), Javor (2.99 €) ose Mujor (9.99 €).",
  keywords: [
    "PronaX", "prona ne kosove", "patundshmeri prishtine",
    "banesa ne shitje kosove", "shtepi ne shitje prizren",
    "qira prishtine", "real estate kosovo", "imobiliare kosove",
    "tregu i pronave kosove", "agjenci patundshmerie",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://pronax-ks.com"),
  openGraph: {
    title: "PronaX | Prona që kërkon. Shtëpia që meriton.",
    description: "Tregu modern dhe i sigurt i patundshmërive në të gjithë Kosovën.",
    url: "https://pronax-ks.com",
    siteName: "PronaX Kosovë",
    locale: "sq_AL",
    type: "website",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "PronaX — Tregu i Pronave në Kosovë" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PronaX Kosovë — Tregu i Pronave",
    description: "Gjej shtëpinë, banesën apo investimin tënd në Kosovë.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  alternates: { canonical: "/" },
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Leaflet CSS - Guarantees map tiles position and render properly across all browsers */}
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
        {/* Prevent flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('pronax-theme');
                if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                if (t === 'dark') document.documentElement.classList.add('dark');
              } catch(e) {}
              if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-600 focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
        >
          Kalo te përmbajtja
        </a>
        <ThemeProvider>
          <CompareProvider>
            <OrganizationJsonLd />
            <div id="main-content" className="flex-1 flex flex-col">
              {children}
            </div>
            <AICustomerChatbot />
          </CompareProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
