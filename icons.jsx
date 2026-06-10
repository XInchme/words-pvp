// icons.jsx — SVG icons + avatars (stroke uses currentColor)
const S = ({ d, fill, ...p }) => <path d={d} fill={fill || "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p} />;
const Svg = ({ children, vb = "0 0 24 24", ...p }) => <svg viewBox={vb} {...p}>{children}</svg>;

const Icons = {
  gem: (p) => (
    <Svg {...p}>
      <path d="M6 3h12l3 5-9 13L3 8z" fill="currentColor" opacity=".9" />
      <path d="M3 8h18M8.5 3 6 8l6 13M15.5 3 18 8l-6 13" stroke="rgba(255,255,255,.5)" strokeWidth="1" fill="none" />
    </Svg>
  ),
  plus: (p) => <Svg {...p}><S d="M12 6v12M6 12h12" /></Svg>,
  menu: (p) => <Svg {...p}><circle cx="5" cy="12" r="2" fill="currentColor" /><circle cx="12" cy="12" r="2" fill="currentColor" /><circle cx="19" cy="12" r="2" fill="currentColor" /></Svg>,
  exit: (p) => <Svg {...p}><S d="M16 17l5-5-5-5M21 12H9M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6" /></Svg>,
  sound: (p) => <Svg {...p}><S d="M4 9v6h4l5 4V5L8 9zM16 9a3 3 0 0 1 0 6M18.5 7a6 6 0 0 1 0 10" /></Svg>,
  music: (p) => <Svg {...p}><S d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" fill="currentColor" /><circle cx="17" cy="16" r="3" fill="currentColor" /></Svg>,
  support: (p) => <Svg {...p}><S d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M3 14a2 2 0 0 1 2-2h1v6H5a2 2 0 0 1-2-2zM21 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2z" fill="currentColor" /><S d="M18 18v1a3 3 0 0 1-3 3h-3" /></Svg>,
  settings: (p) => <Svg {...p}><circle cx="12" cy="12" r="3.2" /><S d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></Svg>,
  clock: (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><S d="M12 7v5l3 2" /></Svg>,
  shuffle: (p) => <Svg {...p}><S d="M16 3h5v5M21 3l-7 7M4 20l6-6M16 21h5v-5M4 4l4 4" /></Svg>,
  freeze: (p) => (
    <Svg {...p}>
      <S d="M12 2v20M3 7l18 10M21 7L3 17" />
      <S d="M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5M3 7l.4 3.4M3 7l3.4-.4M21 17l-.4-3.4M21 17l-3.4.4M21 7l-3.4-.4M21 7l-.4 3.4M3 17l3.4.4M3 17l.4-3.4" />
    </Svg>
  ),
  magic: (p) => (
    <Svg {...p}>
      <path d="M14 4l1.2 2.6L18 8l-2.8 1.4L14 12l-1.2-2.6L10 8l2.8-1.4z" fill="currentColor" />
      <S d="M5 19l8-8" strokeWidth="2.6" />
      <path d="M6 5l.7 1.5L8 7l-1.3.5L6 9l-.7-1.5L4 7l1.3-.5zM19 15l.6 1.3L21 17l-1.4.7L19 19l-.6-1.3L17 17l1.4-.7z" fill="currentColor" />
    </Svg>
  ),
  light: (p) => (
    <Svg {...p}>
      <path d="M9 3h6l-1 5h-4z" fill="currentColor" />
      <path d="M10 8h4v3a2 2 0 0 1-2 2 2 2 0 0 1-2-2z" fill="currentColor" />
      <S d="M12 13v8" />
      <S d="M12 4.5v-2M16 6l1.2-1.2M8 6 6.8 4.8" opacity=".8" />
    </Svg>
  ),
  trophy: (p) => (
    <Svg {...p}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor" />
      <S d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 21a3 3 0 0 1 3-3 3 3 0 0 1 3 3" />
    </Svg>
  ),
  sad: (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><S d="M8.5 14.5s1.5-2 3.5-2 3.5 2 3.5 2M9 9.5h.01M15 9.5h.01" /></Svg>,
  lock: (p) => <Svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" /><S d="M8 11V8a4 4 0 0 1 8 0v3" /></Svg>,
};

// ---- Avatars (cartoon critters) ----
function AvatarFox() {
  return (
    <svg viewBox="0 0 100 100">
      <defs><radialGradient id="fx" cx="50%" cy="30%"><stop offset="0%" stopColor="#ffb066" /><stop offset="100%" stopColor="#e8762e" /></radialGradient></defs>
      <rect width="100" height="100" fill="url(#fx)" />
      <path d="M22 34 18 16l18 10zM78 34 82 16 64 26z" fill="#c75a1c" />
      <path d="M22 34 22 20l12 7zM78 34 78 20 66 27z" fill="#ffd9b0" />
      <path d="M30 40c0-12 9-20 20-20s20 8 20 20c0 16-9 30-20 30s-20-14-20-30z" fill="#ff9b4d" />
      <path d="M38 58c0-7 5-11 12-11s12 4 12 11c0 8-6 14-12 14s-12-6-12-14z" fill="#fff4e8" />
      <circle cx="41" cy="50" r="4.2" fill="#3a2415" /><circle cx="59" cy="50" r="4.2" fill="#3a2415" />
      <circle cx="42.4" cy="48.6" r="1.4" fill="#fff" /><circle cx="60.4" cy="48.6" r="1.4" fill="#fff" />
      <path d="M50 60l-4 4h8z" fill="#3a2415" />
    </svg>
  );
}
function AvatarOwl() {
  return (
    <svg viewBox="0 0 100 100">
      <defs><radialGradient id="ow" cx="50%" cy="30%"><stop offset="0%" stopColor="#9b7bff" /><stop offset="100%" stopColor="#6a45c4" /></radialGradient></defs>
      <rect width="100" height="100" fill="url(#ow)" />
      <path d="M26 30 32 18l8 10zM74 30 68 18l-8 10z" fill="#b89bff" />
      <path d="M28 44c0-14 10-24 22-24s22 10 22 24-10 28-22 28-22-14-22-28z" fill="#c3b0ff" />
      <circle cx="40" cy="46" r="11" fill="#fff" /><circle cx="60" cy="46" r="11" fill="#fff" />
      <circle cx="40" cy="47" r="5" fill="#3a2a5a" /><circle cx="60" cy="47" r="5" fill="#3a2a5a" />
      <circle cx="41.6" cy="45.4" r="1.6" fill="#fff" /><circle cx="61.6" cy="45.4" r="1.6" fill="#fff" />
      <path d="M50 54l-5 5 5 3 5-3z" fill="#ffb24f" />
      <path d="M34 64c4 5 9 7 16 7s12-2 16-7" fill="#a98fff" />
    </svg>
  );
}

window.Icons = Icons;
window.AvatarFox = AvatarFox;
window.AvatarOwl = AvatarOwl;
