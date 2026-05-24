import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Volume2, Check, X, RotateCw } from "lucide-react";
import { speak } from "@/lib/speech";
import { addXp } from "@/lib/progress";

type Card = { word: string; meaning: string; example: string; lang: string };

const defaultDeck: Card[] = [
  { word: "Effervescent", meaning: "Vivacious and enthusiastic", example: "Her effervescent personality lit up the room.", lang: "en-US" },
  { word: "Sobremesa", meaning: "Time spent at the table after a meal", example: "We lingered in sobremesa for an hour.", lang: "es-ES" },
  { word: "Komorebi", meaning: "Sunlight filtering through leaves", example: "The komorebi danced across the path.", lang: "ja-JP" },
  { word: "Saudade", meaning: "Deep nostalgic longing", example: "He felt saudade for his hometown.", lang: "pt-PT" },
  { word: "Gemütlich", meaning: "Cozy and warm", example: "The cafe was so gemütlich.", lang: "de-DE" },
];

function loadDeck(): Card[] {
  if (typeof window === "undefined") return defaultDeck;
  try {
    const raw = localStorage.getItem("palmingo:flashcards");
    const saved = raw ? JSON.parse(raw) : [];
    return [...saved, ...defaultDeck];
  } catch { return defaultDeck; }
}

export default function Flashcards() {
  const [deck] = useState<Card[]>(() => loadDeck());
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);

  const card = deck[i % deck.length];

  const next = (good: boolean) => {
    if (good) { setKnown((k) => k + 1); addXp(8, "card"); addXp(0, "word"); }
    else addXp(2, "card");
    setFlipped(false);
    setTimeout(() => setI((x) => x + 1), 150);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") { e.preventDefault(); setFlipped((f) => !f); }
      if (e.key === "ArrowRight") next(true);
      if (e.key === "ArrowLeft") next(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Flashcards</h1>
          <p className="text-muted-foreground text-sm mt-1">Tap to flip · Swipe / arrows to rate</p>
        </div>
        <div className="glass rounded-2xl px-4 py-2 text-sm">
          <span className="text-gradient font-semibold">{known}</span>
          <span className="text-muted-foreground"> / {i + 1}</span>
        </div>
      </header>

      <div className="relative h-[420px] flex items-center justify-center" style={{ perspective: "1200px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, rotate: -8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 100) next(true);
              else if (info.offset.x < -100) next(false);
            }}
            className="w-full max-w-md h-80 cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
            style={{ transformStyle: "preserve-3d" }}
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.5 }}
              className="relative w-full h-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-0 glass-strong rounded-4xl p-8 flex flex-col justify-between glow" style={{ backfaceVisibility: "hidden" }}>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{card.lang}</div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-display font-bold">{card.word}</div>
                  <button
                    onClick={(e) => { e.stopPropagation(); speak(card.word, card.lang); }}
                    className="mt-5 inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm"
                    data-testid="button-pronounce"
                  >
                    <Volume2 className="w-4 h-4" /> Pronounce
                  </button>
                </div>
                <div className="text-xs text-muted-foreground text-center">Tap to reveal</div>
              </div>
              <div
                className="absolute inset-0 glass-strong rounded-4xl p-8 flex flex-col justify-between"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Meaning</div>
                <div>
                  <div className="text-2xl font-display font-semibold">{card.meaning}</div>
                  <p className="mt-3 text-muted-foreground italic">"{card.example}"</p>
                </div>
                <div className="text-xs text-muted-foreground text-center">Tap to flip back</div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button onClick={() => next(false)} className="glass rounded-2xl px-5 py-3 flex items-center gap-2 text-sm" data-testid="button-again">
          <X className="w-4 h-4 text-destructive" /> Again
        </button>
        <button onClick={() => setFlipped((f) => !f)} className="glass rounded-2xl px-5 py-3 flex items-center gap-2 text-sm" data-testid="button-flip">
          <RotateCw className="w-4 h-4" /> Flip
        </button>
        <button onClick={() => next(true)} className="gradient-primary text-white rounded-2xl px-5 py-3 flex items-center gap-2 text-sm" data-testid="button-gotit">
          <Check className="w-4 h-4" /> Got it
        </button>
      </div>
    </div>
  );
}
