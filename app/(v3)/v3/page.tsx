import type { Metadata } from "next";
import { V3Chrome } from "@/components/v3/chrome/V3Chrome";
import { V3MotionBoot } from "@/components/v3/V3MotionBoot";
import { V3Credits } from "@/components/v3/scenes/V3Credits";
import { V3Direction } from "@/components/v3/scenes/V3Direction";
import { V3Feature } from "@/components/v3/scenes/V3Feature";
import { V3Frames } from "@/components/v3/scenes/V3Frames";
import { V3Kit } from "@/components/v3/scenes/V3Kit";
import { V3Lens } from "@/components/v3/scenes/V3Lens";
import { V3Line } from "@/components/v3/scenes/V3Line";
import { V3Overture } from "@/components/v3/scenes/V3Overture";
import { V3Portrait } from "@/components/v3/scenes/V3Portrait";
import { V3Reel } from "@/components/v3/scenes/V3Reel";
import { V3Strata } from "@/components/v3/scenes/V3Strata";
import { fullName, v3Id } from "@/content/v3";

export const metadata: Metadata = {
  title: { absolute: `${fullName} · Prime · Software Engineer & Architect` },
};

export default function V3Page() {
  return (
    <>
      <a className="v3-skip" href={`#${v3Id("portrait")}`}>
        Skip to content
      </a>
      <V3Chrome />
      <main id="v3" className="v3-main">
        <V3Overture />
        <V3Portrait />
        <V3Line />
        <V3Reel />
        <V3Lens />
        <V3Strata />
        <V3Feature />
        <V3Direction />
        <V3Frames />
        <V3Kit />
        <V3Credits />
      </main>
      <V3MotionBoot />
    </>
  );
}
