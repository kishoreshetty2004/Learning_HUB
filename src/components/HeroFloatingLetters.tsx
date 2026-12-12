"use client";

const FLOATING_TILES = [
  {
    char: "अ",
    sub: "a • Hindi",
    bg: "from-orange-400 to-rose-500",
    pos: "top-6 left-4 sm:left-10",
    anim: "animate-float-slow",
  },
  {
    char: "क",
    sub: "ka • Barakhadi",
    bg: "from-pink-500 to-purple-500",
    pos: "top-16 right-4 sm:right-14",
    anim: "animate-float-medium",
  },
  {
    char: "ಅ",
    sub: "a • Kannada",
    bg: "from-amber-400 to-orange-500",
    pos: "top-52 left-3 xl:left-10",
    anim: "animate-float-medium",
  },
  {
    char: "അ",
    sub: "a • Malayalam",
    bg: "from-emerald-400 to-teal-500",
    pos: "top-56 right-3 xl:right-12",
    anim: "animate-float-slow",
  },
];

export default function HeroFloatingLetters() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden hidden xl:block">
      {FLOATING_TILES.map((tile) => (
        <div
          key={tile.char}
          className={`absolute ${tile.pos} ${tile.anim} opacity-90`}
        >
          <div
            className={`rounded-3xl bg-gradient-to-br ${tile.bg} text-white px-4 py-3 shadow-xl border-2 border-white/70 backdrop-blur-sm text-center`}
          >
            <div className="text-3xl font-bold leading-none">{tile.char}</div>
            <div className="text-[11px] font-extrabold mt-1 opacity-95">
              {tile.sub}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
