export default function CampaignGlyph({ name }: { name: "arrow" | "chevron" | "pause" | "play" | "check" | "close" }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {name === "arrow" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "chevron" && <path d="m6 9 6 6 6-6" />}
      {name === "pause" && <path d="M9 6v12m6-12v12" />}
      {name === "play" && <path d="m9 5 10 7-10 7V5Z" />}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "close" && <path d="m6 6 12 12M6 18 18 6" />}
    </svg>
  );
}
