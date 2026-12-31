import type { Metadata } from "next";
import { Maven_Pro, Sora } from "next/font/google";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });
const mavenPro = Maven_Pro({
  variable: "--font-maven-pro",
  subsets: ["latin"],
});

const description =
  "Melvin Jones Repol's 2026 as an audit report: what I claimed, the evidence, and what went wrong.";

export const metadata: Metadata = {
  metadataBase: new URL("https://2026.melvinjonesrepol.com"),
  title: { default: "My 2026, Audited", template: "%s | My 2026, Audited" },
  description,
  openGraph: {
    title: "My 2026, Audited",
    description,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${mavenPro.variable} antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <a
          href="#main"
          className="button sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
        >
          Skip to content
        </a>
        <header className="wrap flex flex-wrap items-center justify-between gap-x-8 py-3 sm:py-5">
          <Link
            href="/"
            className="flex min-h-11 items-center font-display text-lg font-extrabold tracking-tight"
          >
            My 2026, Audited
          </Link>
          <SiteNav />
        </header>

        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>

        <footer className="wrap mt-24 pb-12">
          <div className="flex flex-col gap-3 py-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()}{" "}
              <a
                href="https://www.melvinjonesrepol.com"
                className="font-semibold text-ink hover:underline"
              >
                Melvin Jones Repol
              </a>
              . All rights reserved.
            </p>
            <p className="text-xs">Created with ❤️.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
