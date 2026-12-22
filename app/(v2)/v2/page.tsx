import type { Metadata } from "next";
import { V2Intro } from "@/components/v2/chrome/V2Intro";
import { V2TopBar } from "@/components/v2/chrome/V2TopBar";
import { V2Pipeline as V2PipelineNav } from "@/components/v2/chrome/V2Pipeline";
import { V2Run } from "@/components/v2/chrome/V2Run";
import { V2Veil } from "@/components/v2/chrome/V2Veil";
import { V2Cursor } from "@/components/v2/chrome/V2Cursor";
import { V2Tiles } from "@/components/v2/chrome/V2Tiles";
import { V2MotionBoot } from "@/components/v2/V2MotionBoot";
import { V2Boot } from "@/components/v2/scenes/V2Boot";
import { V2Whoami } from "@/components/v2/scenes/V2Whoami";
import { V2Principle } from "@/components/v2/scenes/V2Principle";
import { V2Pipeline } from "@/components/v2/scenes/V2Pipeline";
import { V2Layers } from "@/components/v2/scenes/V2Layers";
import { V2Xray } from "@/components/v2/scenes/V2Xray";
import { V2Flagship } from "@/components/v2/scenes/V2Flagship";
import { V2Standards } from "@/components/v2/scenes/V2Standards";
import { V2Releases } from "@/components/v2/scenes/V2Releases";
import { V2Modules } from "@/components/v2/scenes/V2Modules";
import { V2Deploy } from "@/components/v2/scenes/V2Deploy";
import { V2Footer } from "@/components/v2/scenes/V2Footer";
import { fullName, v2Id } from "@/content/v2";

export const metadata: Metadata = {
  title: { absolute: `${fullName} · The Build · Software Engineer & Architect` },
};

export default function V2Page() {
  return (
    <>
      <a className="v2-skip" href={`#${v2Id("whoami")}`}>
        Skip to content
      </a>
      <V2Intro />
      <div className="v2-grid" aria-hidden="true" />
      <V2TopBar />
      <V2PipelineNav />
      <V2Run />
      <V2Veil />
      <V2Cursor />
      <main id="v2" className="v2-main">
        {/* act I: one pinned stage; the camera zooms through the O of the name into "who I am" */}
        <div className="v2-stage" id="v2Stage">
          <V2Boot />
          <V2Whoami />
          <V2Tiles className="v2-stage-tiles" />
        </div>
        <V2Principle />
        <V2Pipeline />
        <V2Layers />
        <V2Xray />
        <V2Flagship />
        <V2Standards />
        <V2Releases />
        <V2Modules />
        <V2Deploy />
        <V2Footer />
      </main>
      <V2MotionBoot />
    </>
  );
}
