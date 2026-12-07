import type { Metadata, Viewport } from "next";
import { Courier_Prime, Instrument_Serif, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { profile } from "@/content/profile";

import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/intro.css";
import "@/styles/scenes/prologue.css";
import "@/styles/scenes/signal.css";
import "@/styles/scenes/creed.css";
import "@/styles/scenes/lifecycle.css";
import "@/styles/scenes/blueprint.css";
import "@/styles/scenes/depth.css";
import "@/styles/scenes/flagship.css";
import "@/styles/scenes/lead.css";
import "@/styles/scenes/path.css";
import "@/styles/scenes/toolkit.css";
import "@/styles/scenes/finale.css";
import "@/styles/print.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });
const typewriter = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-type", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--f-serif",
  display: "swap",
});

const fullName = `${profile.name.first} ${profile.name.last}`;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  // set NEXT_PUBLIC_SITE_URL at build time so social previews get absolute image URLs
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: "/" } : undefined,
  title: `${fullName} · Software Engineer & Architect`,
  description: profile.summary,
  authors: [{ name: fullName }],
  openGraph: {
    title: `${fullName} · Software Engineer & Architect`,
    description: profile.tagline,
    type: "profile",
    url: "/",
    images: ["/img/og.jpg"],
  },
  twitter: { card: "summary_large_image", title: fullName, description: profile.tagline, images: ["/img/og.jpg"] },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3EFE6" },
    { media: "(prefers-color-scheme: dark)", color: "#0E1018" },
  ],
  width: "device-width",
  initialScale: 1,
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  jobTitle: profile.title,
  ...(siteUrl ? { url: siteUrl.replace(/\/$/, "") } : {}),
  address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  knowsAbout: profile.interests,
};

// Runs before paint: picks the theme (saved choice, else the system's) so there is no flash of the wrong
// one, marks JS as present (the intro curtain waits for the motion layer) and never lets the curtain stay
// up if the motion bundle fails to load.
const preboot = `(function(){var d=document.documentElement;d.classList.add('cv-js');
try{var t=localStorage.getItem('cv-theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',t)}catch(e){d.setAttribute('data-theme','light')}
try{var calm=localStorage.getItem('cv-motion')==='off';if(calm)d.classList.add('cv-calm');if(calm||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('cv-intro-off')}catch(e){}
setTimeout(function(){if(!d.classList.contains('cv-booted'))d.classList.add('cv-intro-off')},6000);
if('scrollRestoration' in history)history.scrollRestoration='manual';})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} ${typewriter.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preboot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
