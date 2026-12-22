import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono, Outfit } from "next/font/google";
import { profile } from "@/content/profile";
import { fullName } from "@/content/v3";

import "@/styles/v3/tokens.css";
import "@/styles/v3/base.css";
import "@/styles/v3/chrome.css";
import "@/styles/v3/scenes.css";
import "@/styles/v3/motion.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--v3-f-display",
  display: "swap",
});
const body = Outfit({ subsets: ["latin"], variable: "--v3-f-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--v3-f-mono", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const title = `${fullName} · Prime · Software Engineer & Architect`;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title,
  description: profile.summary,
  authors: [{ name: fullName }],
  keywords: [...profile.roles, ...profile.interests],
  alternates: siteUrl ? { canonical: "/v3" } : undefined,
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
  themeColor: "#08090d",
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
  ...(siteUrl ? { url: `${siteUrl.replace(/\/$/, "")}/v3` } : {}),
  image: "/img/portrait-square.jpg",
  address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  hasCredential: { "@type": "EducationalOccupationalCredential", name: profile.education.degree },
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  knowsAbout: [...profile.interests, ...profile.skills.flatMap((s) => s.items)],
};

// Before paint: cover the page with the iris only when motion will run, and open it if the bundle never boots.
const preboot = `(function(){var d=document.documentElement;
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){return}
d.classList.add('v3-js');
setTimeout(function(){d.classList.add('v3-on')},4500);
if('scrollRestoration' in history)history.scrollRestoration='manual';})();`;

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preboot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body className="v3-body">{children}</body>
    </html>
  );
}
