import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import { fullName, v4 } from "@/content/v4";

import "@/styles/v4/base.css";
import "@/styles/v4/chapters.css";
import "@/styles/v4/chrome.css";

// One sans for the story, one mono for the machine (HUD, step counter, tokens).
const sans = Inter_Tight({ subsets: ["latin"], variable: "--v4-f-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--v4-f-mono", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const title = `${fullName} · ${v4.title} · Software & AI Engineer`;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { absolute: title },
  description: profile.summary,
  authors: [{ name: fullName }],
  keywords: [...profile.roles, ...profile.interests],
  alternates: siteUrl ? { canonical: "/v4" } : undefined,
  openGraph: {
    title,
    description: profile.tagline,
    type: "profile",
    firstName: profile.name.first,
    lastName: profile.name.last,
    images: ["/img/og.jpg"],
  },
  twitter: { card: "summary_large_image", title, description: profile.tagline, images: ["/img/og.jpg"] },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  givenName: profile.name.first,
  familyName: profile.name.last,
  jobTitle: profile.title,
  description: profile.summary,
  ...(siteUrl ? { url: `${siteUrl.replace(/\/$/, "")}/v4` } : {}),
  image: "/img/portrait-square.jpg",
  address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  hasCredential: { "@type": "EducationalOccupationalCredential", name: profile.education.degree },
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  knowsAbout: [...profile.interests, ...profile.skills.flatMap((s) => s.items)],
};

// Before paint: film mode only when motion is wanted; if the bundle never boots, fall back to the still page.
const preboot = `(function(){var d=document.documentElement;
function still(){d.classList.remove('v4-film');d.classList.add('v4-still')}
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches){still();return}}catch(e){still();return}
d.classList.add('v4-film');
setTimeout(function(){if(!d.classList.contains('v4-booted'))still()},12000);
if('scrollRestoration' in history)history.scrollRestoration='manual';})();`;

export default function V4Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preboot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        <noscript>
          <style>{`.v4-loader,.v4-dock,.v4-canvas,.v4-grade{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="v4-body">{children}</body>
    </html>
  );
}
