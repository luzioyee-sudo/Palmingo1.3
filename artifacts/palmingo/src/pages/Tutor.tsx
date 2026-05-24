import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Volume2, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Markdown } from "@/components/Markdown";
import { speak, stopSpeech } from "@/lib/speech";
import { getProgress, addXp, saveProgress } from "@/lib/progress";

type Msg = { role: "user" | "assistant"; content: string };

const LANG_MAP: Record<string, string> = {
  English: "en-US", Spanish: "es-ES", French: "fr-FR", German: "de-DE",
  Italian: "it-IT", Japanese: "ja-JP", Arabic: "ar-SA",
};

function extractReply(md: string) {
  const m = md.match(/\*\*Reply\*\*\s*[—-]?\s*([\s\S]*?)(?=\n\s*\*\*|$)/i);
  const body = m ? m[1] : md;
  return body.replace(/\[(.*?)\]\(.*?\)/g, "$1").replace(/[*_`~#>]/g, "").trim();
}

/* ── Official Laxa Sparkle — v3 identity spec ─────────── */
/* Single-color orange 4-point star + 2 mini companions    */
const LAXA_PATH = "M100 8 C 104 60,140 96,192 100 C 140 104,104 140,100 192 C 96 140,60 104,8 100 C 60 96,96 60,100 8 Z";
const MINI_PATH = "M10 0 C 10.6 6,14.4 9.4,20 10 C 14.4 10.6,10.6 14,10 20 C 9.4 14,5.6 10.6,0 10 C 5.6 9.4,9.4 6,10 0 Z";

function LaxaGemSparkle({ size = 64, pulse = false }: { size?: number; pulse?: boolean }) {
  return (
    <div style={{ width: size, height: size, position: "relative", flexShrink: 0 }}>
      {/* Halo — pulsing glow */}
      <motion.div
        style={{
          position: "absolute",
          inset: -Math.round(size * 0.18),
          borderRadius: "50%",
          background: "#FF4D2E",
          opacity: 0.14,
          filter: `blur(${Math.round(size * 0.18)}px)`,
        }}
        animate={pulse ? { opacity: [0.08, 0.22, 0.08], scale: [0.85, 1.1, 0.85] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main 4-point sparkle */}
      <motion.svg
        viewBox="0 0 200 200" width={size} height={size}
        style={{ position: "absolute", inset: 0, color: "#FF4D2E" }}
        initial={{ scale: 0, rotate: -90, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.2, 1.2, 0.3, 1] }}
      >
        <motion.path
          fill="currentColor" d={LAXA_PATH}
          animate={pulse ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "center", transformBox: "fill-box" }}
        />
      </motion.svg>

      {/* Mini sparkle 1 — top-right */}
      <motion.svg
        viewBox="0 0 20 20"
        width={Math.round(size * 0.25)} height={Math.round(size * 0.25)}
        style={{ position: "absolute", top: -Math.round(size * 0.06), right: -Math.round(size * 0.08), color: "#FFB37A" }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.4, ease: [0.2, 1.4, 0.4, 1] }}
      >
        <motion.path
          fill="currentColor" d={MINI_PATH}
          animate={pulse ? { scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] } : { opacity: 0.9 }}
          transition={{ duration: 2.4, repeat: Infinity, delay: 0.3, ease: "easeInOut" }}
          style={{ transformOrigin: "center", transformBox: "fill-box" }}
        />
      </motion.svg>

      {/* Mini sparkle 2 — bottom-right (smaller) */}
      <motion.svg
        viewBox="0 0 20 20"
        width={Math.round(size * 0.16)} height={Math.round(size * 0.16)}
        style={{ position: "absolute", bottom: Math.round(size * 0.04), right: Math.round(size * 0.04), color: "#FFB37A" }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.4, ease: [0.2, 1.4, 0.4, 1] }}
      >
        <motion.path
          fill="currentColor" d={MINI_PATH}
          animate={pulse ? { scale: [1, 1.35, 1], opacity: [0.5, 0.9, 0.5] } : { opacity: 0.7 }}
          transition={{ duration: 2.4, repeat: Infinity, delay: 0.55, ease: "easeInOut" }}
          style={{ transformOrigin: "center", transformBox: "fill-box" }}
        />
      </motion.svg>
    </div>
  );
}

/* ── Thinking indicator ────────────────────────────────── */
function Thinking() {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl rounded-bl-sm"
        style={{ background: "oklch(0.96 0.01 200 / 0.8)", border: "1px solid oklch(0.9 0.01 200 / 0.5)" }}>
        <LaxaGemSparkle size={18} pulse />
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#FF4D2E" }}
              animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground">Laxa is thinking…</span>
      </div>
    </motion.div>
  );
}

/* ── Waveform bars — listening animation ──────────────── */
function WaveformBars({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-[2px]" style={{ height: 20, width: 22 }}>
      {[0.4, 0.9, 0.6, 1, 0.7, 0.5, 0.85].map((h, i) => (
        <motion.div
          key={i}
          style={{ width: 2, borderRadius: 2, background: active ? "#FF4D2E" : "oklch(0.6 0.01 200)" }}
          animate={active ? { scaleY: [h, 0.2 + (i % 3) * 0.4, h] } : { scaleY: h * 0.3 }}
          transition={{ duration: 0.5 + i * 0.05, repeat: active ? Infinity : 0, ease: "easeInOut" }}
          initial={false}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
export default function Tutor() {
  const initial = getProgress();
  const [level, setLevel] = useState(initial.level);
  const [targetLang, setTargetLang] = useState(initial.targetLang);
  const [scenario, setScenario] = useState("Free conversation");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<unknown>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveProgress({ targetLang, level: level as "A1" | "A2" | "B1" | "B2" | "C1" });
  }, [targetLang, level]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const lang = LANG_MAP[targetLang] || "en-US";

  const send = async (text: string) => {
    if (!text.trim()) return;
    const newMsgs: Msg[] = [...messages, { role: "user", content: text.trim() }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true); setError("");
    try {
      const profile = getProgress();
      const r = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMsgs, level: String(level), targetLang, scenario,
          nativeLang: profile.nativeLang,
          profile: { xp: profile.xp, streak: profile.streak, wordsLearned: profile.wordsLearned, cardsReviewed: profile.cardsReviewed },
        }),
      });
      if (!r.ok) throw new Error(`API error ${r.status}`);
      const data = (await r.json()) as { text: string };
      setMessages((m) => [...m, { role: "assistant", content: data.text }]);
      addXp(5);
      speak(extractReply(data.text), lang);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally { setLoading(false); }
  };

  const toggleMic = () => {
    const SR = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SR) { setError("Speech recognition not supported in this browser."); return; }
    if (listening) { (recogRef.current as { stop: () => void } | null)?.stop(); setListening(false); return; }
    const r = new (SR as new () => {
      continuous: boolean; interimResults: boolean; lang: string;
      onresult: (e: { results: { [i: number]: { [i: number]: { transcript: string } } } }) => void;
      onend: () => void; onerror: () => void; start: () => void;
    })();
    r.continuous = false; r.interimResults = false; r.lang = lang;
    r.onresult = (e) => { send(e.results[0][0].transcript); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogRef.current = r;
    r.start(); setListening(true);
  };

  const isEmpty = messages.length === 0 && !loading;

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] md:h-[calc(100vh-64px)] relative">

      {/* ── Settings drawer ─────────────────────────────── */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="absolute top-0 left-0 right-0 z-30 p-3 rounded-2xl"
            style={{ background: "oklch(0.99 0.005 200 / 0.97)", backdropFilter: "blur(24px)", border: "1px solid oklch(0.9 0.01 200 / 0.5)", boxShadow: "0 8px 32px oklch(0 0 0 / 0.08)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Session Settings</span>
              <button onClick={() => setShowSettings(false)} className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { label: "Language", value: targetLang, options: ["English","Spanish","French","German","Italian","Japanese"], onChange: (v: string) => setTargetLang(v) },
                { label: "Level", value: level, options: ["A1","A2","B1","B2","C1"], onChange: (v: string) => setLevel(v as "A1"|"A2"|"B1"|"B2"|"C1") },
                { label: "Scenario", value: scenario, options: ["Free conversation","Ordering at a cafe","Job interview","Travel & airport","Doctor visit","Small talk","Debate practice"], onChange: (v: string) => setScenario(v) },
              ].map((s) => (
                <div key={s.label}>
                  <label className="block text-[10px] text-muted-foreground mb-1 uppercase tracking-wider">{s.label}</label>
                  <select value={s.value} onChange={(e) => s.onChange(e.target.value)}
                    className="w-full rounded-xl px-2 py-1.5 text-xs outline-none border"
                    style={{ background: "oklch(0.97 0.005 200)", border: "1px solid oklch(0.88 0.01 200)", color: "var(--foreground)" }}>
                    {s.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chat area / Empty state ─────────────────────── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {isEmpty ? (
            /* EMPTY STATE — Gemini style */
            <motion.div key="empty"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="absolute inset-0 flex flex-col items-center justify-center px-6"
              style={{
                background: "radial-gradient(ellipse 80% 60% at 50% 100%, oklch(0.88 0.05 195 / 0.35), transparent 70%), linear-gradient(180deg, oklch(0.99 0 0) 0%, oklch(0.96 0.02 200) 100%)"
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 160, damping: 18 }}
              >
                <LaxaGemSparkle size={72} pulse />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="mt-6 text-3xl md:text-4xl font-bold tracking-tight text-center"
                style={{ color: "oklch(0.18 0.02 220)", fontFamily: "'Inter', system-ui, sans-serif", letterSpacing: "-0.03em" }}
              >
                Ready when you are
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="mt-3 text-center text-sm text-muted-foreground max-w-xs"
              >
                Your AI language coach — adapts to your level, corrects gently, speaks back.
              </motion.p>

              {/* Quick suggestions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.5 }}
                className="mt-8 flex flex-wrap gap-2 justify-center max-w-sm"
              >
                {[
                  "Let's practice ordering coffee ☕",
                  "Correct my grammar 📝",
                  "Tell me something in " + targetLang,
                  "Start a job interview 💼",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => send(suggestion)}
                    className="text-xs px-3 py-1.5 rounded-full border transition hover:scale-105 active:scale-95"
                    style={{
                      background: "oklch(1 0 0 / 0.8)",
                      border: "1px solid oklch(0.88 0.01 200 / 0.7)",
                      color: "oklch(0.35 0.02 220)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            /* CHAT MESSAGES */
            <motion.div key="chat"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="px-4 md:px-8 py-6 space-y-4 pb-4"
            >
              <AnimatePresence initial={false}>
                {messages.map((m, idx) => (
                  <motion.div
                    key={idx}
                    initial={m.role === "user"
                      ? { opacity: 0, x: 40, scale: 0.92 }
                      : { opacity: 0, y: 16, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 240, damping: 24 }}
                    className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {m.role === "assistant" && (
                      <div className="flex-shrink-0 mt-1">
                        <LaxaGemSparkle size={24} />
                      </div>
                    )}
                    <div className={`max-w-[85%] md:max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "text-white rounded-3xl rounded-br-lg shadow-md"
                        : "rounded-3xl rounded-bl-lg"
                    }`}
                      style={m.role === "user"
                        ? { background: "linear-gradient(135deg, #FF4D2E, #FF6B3D)", boxShadow: "0 4px 20px rgba(255,77,46,0.25)" }
                        : { background: "oklch(0.98 0.005 200 / 0.85)", border: "1px solid oklch(0.9 0.01 200 / 0.5)", backdropFilter: "blur(16px)" }
                      }
                    >
                      {m.role === "user" ? (
                        <div className="whitespace-pre-wrap font-medium">{m.content}</div>
                      ) : (
                        <div className="tutor-skin">
                          <Markdown>{m.content}</Markdown>
                          <button
                            onClick={() => speak(extractReply(m.content), lang)}
                            className="mt-2 text-xs flex items-center gap-1 opacity-50 hover:opacity-100 transition"
                          >
                            <Volume2 className="w-3 h-3" /> Replay
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && <Thinking />}
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-sm text-destructive px-4 py-2 rounded-xl"
                  style={{ background: "oklch(0.96 0.02 25 / 0.5)" }}>
                  {error}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bottom Input Bar — pill style ─────────────────── */}
      <div className="px-2 pb-2 pt-2">
        <form
          onSubmit={(e) => { e.preventDefault(); stopSpeech(); send(input); }}
          className="flex items-center gap-0 rounded-3xl overflow-hidden"
          style={{
            background: "oklch(0.99 0.003 200 / 0.95)",
            border: "1px solid oklch(0.88 0.01 200 / 0.7)",
            boxShadow: "0 4px 32px oklch(0.4 0.05 220 / 0.1), 0 1px 2px oklch(0.4 0.05 220 / 0.06)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Left: settings trigger */}
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className="flex-shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center ml-1 rounded-2xl transition hover:bg-black/5"
            title="Session settings"
          >
            <Plus className="w-4 h-4 text-muted-foreground" />
          </button>

          {/* Label */}
          <span className="text-xs font-bold mr-2 hidden sm:block flex-shrink-0"
            style={{ color: "#FF4D2E" }}>Ask Laxa</span>

          {/* Input */}
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? "Listening…" : "Type a message…"}
            className="flex-1 bg-transparent outline-none py-3 text-sm"
            style={{ color: "var(--foreground)", caretColor: "#FF4D2E" }}
            data-testid="input-message"
          />

          {/* Mic */}
          <button
            type="button"
            onClick={toggleMic}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-2xl transition hover:bg-black/5"
            aria-label="Toggle microphone"
            data-testid="button-mic"
          >
            {listening
              ? <MicOff className="w-4 h-4" style={{ color: "#FF4D2E" }} />
              : <Mic className="w-4 h-4 text-muted-foreground" />}
          </button>

          {/* Waveform / Send */}
          <button
            type="submit"
            disabled={loading || (!input.trim() && !listening)}
            className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-2xl mr-0.5 transition hover:opacity-90 disabled:opacity-40"
            style={{
              background: input.trim() ? "linear-gradient(135deg, #FF4D2E, #FF6B3D)" : "transparent",
              color: input.trim() ? "#fff" : undefined,
            }}
            data-testid="button-send"
          >
            {input.trim()
              ? <Send className="w-4 h-4" />
              : <WaveformBars active={listening} />}
          </button>
        </form>
      </div>
    </div>
  );
}
