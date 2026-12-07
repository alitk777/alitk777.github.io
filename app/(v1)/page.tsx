import { IntroCurtain } from "@/components/chrome/IntroCurtain";
import { TopBar } from "@/components/chrome/TopBar";
import { ChapterRail } from "@/components/chrome/ChapterRail";
import { PlayControls } from "@/components/chrome/PlayControls";
import { Veil } from "@/components/chrome/Veil";
import { Atmosphere } from "@/components/chrome/Atmosphere";
import { CommandPalette } from "@/components/chrome/CommandPalette";
import { MotionBoot } from "@/components/MotionBoot";
import { Prologue } from "@/components/scenes/Prologue";
import { Signal } from "@/components/scenes/Signal";
import { Creed } from "@/components/scenes/Creed";
import { Lifecycle } from "@/components/scenes/Lifecycle";
import { Blueprint } from "@/components/scenes/Blueprint";
import { Depth } from "@/components/scenes/Depth";
import { Flagship } from "@/components/scenes/Flagship";
import { Lead } from "@/components/scenes/Lead";
import { Path } from "@/components/scenes/Path";
import { Toolkit } from "@/components/scenes/Toolkit";
import { Finale } from "@/components/scenes/Finale";
import { Footer } from "@/components/scenes/Footer";
import { PrintCV } from "@/components/print/PrintCV";

export default function Page() {
  return (
    <>
      <IntroCurtain />
      <Atmosphere />
      <TopBar />
      <ChapterRail />
      <PlayControls />
      <Veil />
      <main id="cv" className="cv">
        {/* act I: one pinned stage, prologue dives into the portrait */}
        <div className="cv-stage" id="cvStage">
          <Prologue />
          <Signal />
        </div>
        <Creed />
        <Lifecycle />
        <Blueprint />
        <Depth />
        <Flagship />
        <Lead />
        <Path />
        <Toolkit />
        <Finale />
        <Footer />
      </main>
      <PrintCV />
      <CommandPalette />
      <MotionBoot />
    </>
  );
}
