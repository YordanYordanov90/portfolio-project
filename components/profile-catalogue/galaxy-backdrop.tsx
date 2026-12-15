"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import s from "./catalogue.module.css";

const Galaxy = dynamic(() => import("./galaxy/Galaxy"), { ssr: false });
const motionQuery = "(prefers-reduced-motion: reduce)";
const starColors = ["#ffffff", "#ffd3a6", "#b7bed7"];

function subscribe(notify: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => {
    media.removeEventListener("change", notify);
  };
}

function getSnapshot() {
  return window.matchMedia(motionQuery).matches;
}

function getServerSnapshot() {
  return true;
}

export function GalaxyBackdrop() {
  const still = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className={s.galaxyBackdrop} aria-hidden="true">
      {!still && (
        <Galaxy
          starColors={starColors}
          density={0.8}
          layers={3}
          starSize={0.9}
          glowIntensity={0.25}
          twinkleIntensity={0.2}
          starSpeed={0.3}
          speed={0.55}
          rotationSpeed={0.025}
          dpr={1}
          intro={false}
          clickWarp={false}
        />
      )}
    </div>
  );
}
