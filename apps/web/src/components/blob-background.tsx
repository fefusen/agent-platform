const BLOBS = [
  {
    className: "left-[-10%] top-[-10%] h-[420px] w-[420px]",
    color: "rgba(255,183,197,0.9)",
  },
  {
    className: "right-[-8%] top-[12%] h-[380px] w-[380px]",
    color: "rgba(165,216,255,0.9)",
    delay: "-6s",
  },
  {
    className: "left-[18%] bottom-[-12%] h-[440px] w-[440px]",
    color: "rgba(183,236,208,0.9)",
    delay: "-12s",
  },
  {
    className: "right-[22%] bottom-[8%] h-[300px] w-[300px]",
    color: "rgba(216,196,255,0.85)",
    delay: "-9s",
  },
  {
    className: "left-[45%] top-[30%] h-[260px] w-[260px]",
    color: "rgba(255,224,178,0.7)",
    delay: "-3s",
  },
];

/** 不规则渐变背景光斑（马卡龙色系，缓慢漂浮）。 */
export default function BlobBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {BLOBS.map((blob, i) => (
        <div
          key={i}
          className={`blob animate-blob ${blob.className}`}
          style={{
            background: `radial-gradient(circle at center, ${blob.color}, transparent 70%)`,
            animationDelay: blob.delay,
          }}
        />
      ))}
    </div>
  );
}
