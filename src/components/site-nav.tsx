"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/records", label: "Records" },
  { href: "/webvium", label: "Webvium" },
  { href: "/github", label: "GitHub" },
  { href: "/ask", label: "Ask" },
];

export function SiteNav() {
  const pathname = usePathname();
  
  return (
    <nav aria-label="Main">
      <ul className="-mx-3 flex sm:gap-1">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              className="flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-sheet aria-[current=page]:bg-ink aria-[current=page]:text-page sm:px-5"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
