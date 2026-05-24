import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Trash2, Info, Check } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getProgress, saveProgress } from "@/lib/progress";

const LANGUAGES = [
  "Arabic", "English", "French", "Spanish", "German", "Italian",
  "Portuguese", "Russian", "Chinese", "Japanese", "Korean", "Turkish",
];
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function Settings() {
  const { user, updateProfile, signOut } = useAuth();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [targetLang, setTargetLang] = useState(user?.targetLang ?? "English");
  const [level, setLevel] = useState(user?.level ?? "A1");
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const handleSave = () => {
    updateProfile({ targetLang, level });
    const p = getProgress();
    saveProgress({ ...p, targetLang, level: level as "A1" | "A2" | "B1" | "B2" | "C1" | "C2" });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearProgress = () => {
    if (!confirmClear) { setConfirmClear(true); return; }
    localStorage.removeItem("palmingo:progress");
    localStorage.removeItem("palmingo:flashcards");
    window.dispatchEvent(new CustomEvent("palmingo:progress"));
    setConfirmClear(false);
  };

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 space-y-4">
      <h2 className="font-semibold text-base">{title}</h2>
      {children}
    </motion.div>
  );

  const inputCls = "glass w-full rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 transition cursor-pointer";

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Customise your Palmingo experience.</p>
      </motion.div>

      {/* Appearance */}
      <Section title="🎨 Appearance">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Color Theme</div>
            <div className="text-xs text-muted-foreground mt-0.5">{dark ? "Dark mode active" : "Light mode active"}</div>
          </div>
          <button onClick={() => setDark((d) => !d)}
            className={`relative w-14 h-7 rounded-full transition-colors ${dark ? "bg-primary" : "bg-slate-200"}`}
          >
            <motion.div animate={{ x: dark ? 26 : 4 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute top-1 w-5 h-5 rounded-full bg-white shadow flex items-center justify-center"
            >
              {dark ? <Moon className="w-2.5 h-2.5 text-slate-500" /> : <Sun className="w-2.5 h-2.5 text-amber-500" />}
            </motion.div>
          </button>
        </div>
      </Section>

      {/* Learning preferences */}
      <Section title="📚 Learning Preferences">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-widest">Target Language</label>
          <select className={inputCls} value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-widest">CEFR Level</label>
          <div className="flex gap-2">
            {LEVELS.map((lv) => (
              <button key={lv} onClick={() => setLevel(lv)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition ${
                  level === lv ? "gradient-primary text-white" : "glass text-muted-foreground hover:text-foreground"
                }`}
              >{lv}</button>
            ))}
          </div>
        </div>
        <button onClick={handleSave}
          className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
            saved ? "bg-green-500/15 text-green-600 dark:text-green-400" : "gradient-primary text-white"
          }`}
        >
          {saved ? <><Check className="w-4 h-4" /> Saved!</> : "Save Preferences"}
        </button>
      </Section>

      {/* Account */}
      <Section title="👤 Account">
        <div className="glass rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold">
            {(user?.name ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-sm">{user?.name}</div>
            <div className="text-xs text-muted-foreground">{user?.email}</div>
          </div>
        </div>
      </Section>

      {/* Data */}
      <Section title="🗑️ Data Management">
        <div className="text-sm text-muted-foreground">
          Clearing progress removes all XP, streaks, and flashcards. This cannot be undone.
        </div>
        <button onClick={clearProgress}
          className={`w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition ${
            confirmClear ? "bg-red-500 text-white" : "glass text-destructive border border-destructive/20"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          {confirmClear ? "Tap again to confirm clear" : "Clear All Progress & Flashcards"}
        </button>
      </Section>

      {/* About */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass rounded-3xl p-5 flex items-center gap-3"
      >
        <Info className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          <strong>Palmingo v2.0</strong> · AI-powered language learning.<br />
          Powered by Gemini 2.0 Flash · All progress stored locally.
        </div>
      </motion.div>
    </div>
  );
}
