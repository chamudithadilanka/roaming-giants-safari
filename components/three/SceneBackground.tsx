"use client";

import dynamic from "next/dynamic";

const SafariScene = dynamic(() => import("./SafariScene"), { ssr: false });

/** Fixed full-screen 3D savanna that lives behind every section. */
export default function SceneBackground() {
  return (
    <div className="scene-bg fixed inset-0 -z-10" aria-hidden>
      <SafariScene />
      {/* darkens the scene as you scroll past the hero so text stays readable */}
      <div id="scene-dim" className="pointer-events-none absolute inset-0 bg-jungle-950 opacity-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(5,12,6,0.55)_100%)]" />
    </div>
  );
}
