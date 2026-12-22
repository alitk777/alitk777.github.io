import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import { fullName } from "@/content/v2";

import "@/styles/v2/tokens.css";
import "@/styles/v2/base.css";
import "@/styles/v2/chrome.css";
import "@/styles/v2/intro.css";
import "@/styles/v2/scenes/boot.css";
import "@/styles/v2/scenes/whoami.css";
import "@/styles/v2/scenes/principle.css";
import "@/styles/v2/scenes/pipeline.css";
import "@/styles/v2/scenes/layers.css";
import "@/styles/v2/scenes/xray.css";
import "@/styles/v2/scenes/flagship.css";
import "@/styles/v2/scenes/standards.css";
import "@/styles/v2/scenes/releases.css";
import "@/styles/v2/scenes/modules.css";
import "@/styles/v2/scenes/deploy.css";
import "@/styles/v2/motion.css";

// Archivo is variable on width and weight: the kinetic type in v2 lives on those two axes.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--v2-f-display", display: "swap" });
const body = Geist({ subsets: ["latin"], variable: "--v2-f-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--v2-f-mono", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const title = `${fullName} · The Build · Software Engineer & Architect`;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title,
  description: profile.summary,
  authors: [{ name: fullName }],
  keywords: [...profile.roles, ...profile.interests],
  alternates: siteUrl ? { canonical: "/v2" } : undefined,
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
  themeColor: "#e7eae3",
  colorScheme: "light",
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
  ...(siteUrl ? { url: `${siteUrl.replace(/\/$/, "")}/v2` } : {}),
  image: "/img/portrait-square.jpg",
  address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  hasCredential: { "@type": "EducationalOccupationalCredential", name: profile.education.degree },
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  knowsAbout: [...profile.interests, ...profile.skills.flatMap((s) => s.items)],
};

// Before paint: mark JS as present (the intro waits for the motion layer), skip the intro under reduced motion,
// and never let it stay up if the motion bundle fails to load.
const preboot = `(function(){var d=document.documentElement;d.classList.add('v2-js');
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('v2-intro-off')}catch(e){}
setTimeout(function(){if(!d.classList.contains('v2-booted'))d.classList.add('v2-intro-off')},6000);
if('scrollRestoration' in history)history.scrollRestoration='manual';})();`;

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preboot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body className="v2-body">{children}</body>
    </html>
  );
}
