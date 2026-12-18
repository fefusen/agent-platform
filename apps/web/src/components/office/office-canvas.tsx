"use client";

import { useEffect, useRef } from "react";

export default function OfficeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: import("phaser").Game | null = null;
    let disposed = false;

    async function start() {
      const Phaser = await import("phaser");
      const { OfficeScene } = await import("@/lib/office/OfficeScene");
      if (disposed || !containerRef.current) return;

      const width = containerRef.current.clientWidth || 900;
      const height = containerRef.current.clientHeight || 560;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width,
        height,
        backgroundColor: "#dce7f0",
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [OfficeScene],
      });
    }

    start();

    return () => {
      disposed = true;
      game?.destroy(true);
    };
  }, []);

  return <div ref={containerRef} className="h-full w-full overflow-hidden rounded-2xl" />;
}
