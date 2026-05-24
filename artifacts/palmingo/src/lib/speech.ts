let cached: SpeechSynthesisVoice[] = [];
let ready = false;

function load(): Promise<SpeechSynthesisVoice[]> {
  if (ready) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const tick = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) { cached = v; ready = true; resolve(v); }
      else setTimeout(tick, 120);
    };
    window.speechSynthesis.onvoiceschanged = () => {
      cached = window.speechSynthesis.getVoices();
      ready = true;
      resolve(cached);
    };
    tick();
  });
}

function pick(lang: string) {
  const v = cached;
  const lc = lang.toLowerCase();
  const score = (voice: SpeechSynthesisVoice) => {
    let s = 0;
    const n = voice.name.toLowerCase();
    if (voice.lang.toLowerCase() === lc) s += 10;
    else if (voice.lang.toLowerCase().startsWith(lc.split("-")[0])) s += 6;
    if (n.includes("google")) s += 5;
    if (n.includes("natural")) s += 5;
    if (n.includes("neural")) s += 4;
    if (n.includes("online")) s += 2;
    if (n.includes("premium") || n.includes("enhanced")) s += 3;
    if (voice.localService === false) s += 2;
    if (n.includes("female") || /samantha|aria|jenny|libby|emma|sonia|amelia/.test(n)) s += 1;
    return s;
  };
  return [...v].sort((a, b) => score(b) - score(a))[0];
}

export async function speak(text: string, lang = "en-US") {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  await load();
  const clean = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*_`~#>]/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  const voice = pick(lang);
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = lang;
  u.rate = 0.95;
  u.pitch = 1.02;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function stopSpeech() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}
