import { useState } from "react";
import { Search, Volume2, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Markdown } from "@/components/Markdown";
import { speak } from "@/lib/speech";
import { addXp } from "@/lib/progress";

export default function Dictionary() {
  const [q, setQ] = useState("");
  const [word, setWord] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true); setError(""); setResult(""); setWord(q.trim());
    try {
      const r = await fetch("/api/ai/dictionary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: q.trim() }),
      });
      if (!r.ok) throw new Error(`API error ${r.status}`);
      const data = (await r.json()) as { text: string };
      setResult(data.text);
      addXp(4, "word");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally { setLoading(false); }
  };

  const lookup = (w: string) => { setQ(w); };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl md:text-4xl font-bold">Smart Dictionary</h1>
        <p className="text-muted-foreground text-sm mt-1">AI explanations, pronunciation & examples.</p>
      </header>

      <form onSubmit={onSubmit} className="glass-strong rounded-3xl p-2 flex items-center gap-2">
        <Search className="w-5 h-5 ml-3 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Look up any word…"
          className="flex-1 bg-transparent outline-none px-2 py-3 text-base"
          data-testid="input-word"
        />
        <button
          type="submit"
          disabled={loading}
          className="gradient-primary text-white rounded-2xl px-5 py-2.5 text-sm font-medium flex items-center gap-2"
          data-testid="button-search"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Ask AI
        </button>
      </form>

      {error && <div className="glass rounded-2xl p-4 text-sm text-destructive">{error}</div>}

      {(loading || result) && (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-2xl md:text-3xl font-display font-semibold">{word}</h2>
            <button
              onClick={() => speak(word, "en-US")}
              className="glass rounded-full px-4 py-2 text-sm flex items-center gap-2"
              data-testid="button-pronounce"
            >
              <Volume2 className="w-4 h-4" /> Pronounce
            </button>
          </div>
          {loading && !result && (
            <div className="mt-6 space-y-3">
              <div className="h-4 w-1/2 bg-muted/60 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-muted/60 rounded animate-pulse" />
              <div className="h-4 w-2/3 bg-muted/60 rounded animate-pulse" />
            </div>
          )}
          {result && <div className="mt-5"><Markdown>{result}</Markdown></div>}
        </motion.article>
      )}

      {!result && !loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {["Ephemeral", "Wabi-sabi", "Petrichor", "Sonder"].map((w) => (
            <button
              key={w}
              onClick={() => lookup(w)}
              className="glass rounded-2xl p-4 text-left hover:scale-[1.02] transition"
              data-testid={`button-suggest-${w.toLowerCase()}`}
            >
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Try</div>
              <div className="font-display font-semibold mt-1">{w}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
