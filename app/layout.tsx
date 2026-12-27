import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Database, ShieldCheck } from "lucide-react";
import { Header } from "@/components/header";
import "./globals.css";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Person search · Entity 360", template: "%s · Entity 360" },
  description: "Explore fictional person profiles, corporate relationships and regulatory records.",
  robots: { index: false, follow: false },
};

const initializeTheme = `try{if(localStorage.getItem("entity360-theme")==="day")document.documentElement.dataset.theme="day"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geist.className} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body>
        <Suspense fallback={<header className="site-header" />}>
          <Header />
        </Suspense>
        {children}
        <footer className="container-width site-footer">
          <span>
            <ShieldCheck size={16} />
            SEBI · Internal use only
          </span>
          <span>
            <Database size={15} />
            Mock data
          </span>
        </footer>
      </body>
    </html>
  );
}
