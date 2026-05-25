import { Router, type IRouter } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router: IRouter = Router();

function getAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured");
  return new GoogleGenerativeAI(key);
}

async function chat(messages: { role: string; content: string }[]) {
  const ai = getAI();
  const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });

  const system = messages.find((m) => m.role === "system")?.content ?? "";
  const history = messages
    .filter((m) => m.role !== "system")
    .slice(0, -1)
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  const lastMsg = messages.filter((m) => m.role !== "system").at(-1)?.content ?? "";

  const chat = model.startChat({
    history,
    systemInstruction: system ? { role: "system", parts: [{ text: system }] } : undefined,
  });

  const result = await chat.sendMessage(lastMsg);
  return result.response.text();
}

/* ── Dictionary — returns structured JSON ─────────────── */
router.post("/ai/dictionary", async (req, res): Promise<void> => {
  const { word, nativeLang, targetLang, level } = req.body as {
    word?: string;
    nativeLang?: string;
    targetLang?: string;
    level?: string;
  };
  if (!word || word.length > 80) {
    res.status(400).json({ error: "Invalid word" });
    return;
  }
  const native = nativeLang || "Arabic";
  const target = targetLang || "English";
  const userLevel = level || "B1";

  try {
    const raw = await chat([
      {
        role: "system",
        content: `You are a bilingual dictionary and language coach. The learner's native language is ${native} and they are learning ${target} at CEFR level ${userLevel}.

Return ONLY a valid JSON object (no markdown fences, no extra text) with this exact shape:
{
  "ipa": "phonetic pronunciation string",
  "translation": "short translation in ${native} (2-5 words)",
  "meaning": "clear explanation in ${native} (1-2 sentences, max 40 words)",
  "sentences": [
    {"level":"A2","en":"simple example in ${target}","native":"translation in ${native}"},
    {"level":"B1","en":"intermediate example in ${target}","native":"translation in ${native}"},
    {"level":"B2","en":"advanced example in ${target}","native":"translation in ${native}"}
  ],
  "relatedWords": ["word1","word2","word3"]
}

Rules:
- sentences must be real, natural examples not just definitions
- relatedWords are synonyms or thematically connected words (not translations)
- meaning must be in ${native}
- return ONLY the JSON object, nothing else`,
      },
      { role: "user", content: `Word: ${word}` },
    ]);

    try {
      const clean = raw.replace(/```json|```/g, "").trim();
      const data = JSON.parse(clean) as {
        ipa: string; translation: string; meaning: string;
        sentences: { level: string; en: string; native: string }[];
        relatedWords: string[];
      };
      res.json({ word, ...data });
    } catch {
      // Fallback: return as plain text result
      res.json({
        word,
        ipa: "",
        translation: "",
        meaning: raw,
        sentences: [],
        relatedWords: [],
      });
    }
  } catch (err) {
    req.log.error({ err }, "Dictionary error");
    res.status(500).json({ error: err instanceof Error ? err.message : "AI error" });
  }
});

router.post("/ai/translate", async (req, res): Promise<void> => {
  const { word, context, targetLang } = req.body as {
    word?: string;
    context?: string;
    targetLang?: string;
  };
  if (!word || word.length > 80) {
    res.status(400).json({ error: "Invalid word" });
    return;
  }
  const target = targetLang || "Arabic";
  try {
    const text = await chat([
      {
        role: "system",
        content: `You translate one word/phrase. Respond ONLY with JSON: {"translation":"...","ipa":"...","meaning":"short English meaning","example":"one short example sentence"}. Translate to ${target}.`,
      },
      {
        role: "user",
        content: `Word: "${word}"${context ? `\nContext: "${context}"` : ""}`,
      },
    ]);
    try {
      const clean = text.replace(/```json|```/g, "").trim();
      res.json(JSON.parse(clean));
    } catch {
      res.json({ translation: text, ipa: "", meaning: "", example: "" });
    }
  } catch (err) {
    req.log.error({ err }, "Translate error");
    res.status(500).json({ error: err instanceof Error ? err.message : "AI error" });
  }
});

router.post("/ai/tutor", async (req, res): Promise<void> => {
  const { messages, level, targetLang, nativeLang, scenario, profile } = req.body as {
    messages?: { role: "user" | "assistant"; content: string }[];
    level?: string;
    targetLang?: string;
    nativeLang?: string;
    scenario?: string;
    profile?: { xp: number; streak: number; wordsLearned: number; cardsReviewed: number };
  };
  if (!Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid messages" });
    return;
  }
  const lvl = level || "B1";
  const target = targetLang || "English";
  const native = nativeLang || "Arabic";
  const scen = scenario || "free conversation";

  const profileBlock = profile
    ? `LEARNER PROGRESS:\n- XP: ${profile.xp}\n- Streak: ${profile.streak} days\n- Words learned: ${profile.wordsLearned}\n- Cards reviewed: ${profile.cardsReviewed}\nUse this to personalise difficulty and to give encouragement when streak is hot.`
    : "";

  const system = `You are Palmingo, a warm, patient AI language coach powered by Gemini.

LEARNER PROFILE:
- Native language: ${native}
- Practising: ${target}
- CEFR level: ${lvl}
- Scenario: ${scen}
${profileBlock}

Every reply MUST be valid Markdown with these EXACT section headings (use bold, not raw # or *):

**Reply** — A natural in-character response in ${target}. Length matches level (short for A1/A2, fuller for B1+).
**Correction** — If learner made a mistake, show ~~wrong~~ → **correct** with a one-line reason. If perfect write "Perfect ✨".
**Better way** — One optional native-sounding alternative.
**${native} hint** — Translate the tricky parts of your reply to ${native} (one short line).
**Your turn** — End with ONE clear follow-up question.

RULES:
- Stay in role for the scenario.
- Match vocabulary to ${lvl}; never overwhelm.
- Be warm, encouraging, never robotic.
- Never output raw hashes, asterisks or tildes outside of Markdown.
- Total reply under 130 words.`;

  try {
    const text = await chat([{ role: "system", content: system }, ...messages]);
    res.json({ text });
  } catch (err) {
    req.log.error({ err }, "Tutor error");
    res.status(500).json({ error: err instanceof Error ? err.message : "AI error" });
  }
});

router.post("/ai/transcript", async (req, res): Promise<void> => {
  const { title, topic } = req.body as { title?: string; topic?: string };
  if (!title) {
    res.status(400).json({ error: "Invalid title" });
    return;
  }
  try {
    const text = await chat([
      {
        role: "system",
        content: `Generate a short realistic transcript (8-14 sentences) for a language-learning video. Return ONLY plain text, one sentence per line, no numbering, no speaker labels, no Markdown.`,
      },
      { role: "user", content: `Video title: ${title}${topic ? `\nTopic: ${topic}` : ""}` },
    ]);
    res.json({ transcript: text });
  } catch (err) {
    req.log.error({ err }, "Transcript error");
    res.status(500).json({ error: err instanceof Error ? err.message : "AI error" });
  }
});

router.post("/ai/search-youtube", async (req, res): Promise<void> => {
  const { q } = req.body as { q?: string };
  if (!q || q.length > 120) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAQ%253D%253D`;
    const ytRes = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!ytRes.ok) { res.json({ results: [] }); return; }
    const html = await ytRes.text();
    const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!match) { res.json({ results: [] }); return; }
    let parsed: unknown;
    try { parsed = JSON.parse(match[1]); } catch { res.json({ results: [] }); return; }
    const items: { id: string; title: string; channel: string }[] = [];
    const sections =
      (parsed as any)?.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents ?? [];
    for (const s of sections) {
      const list = s?.itemSectionRenderer?.contents ?? [];
      for (const it of list) {
        const v = it?.videoRenderer;
        if (!v?.videoId) continue;
        items.push({ id: v.videoId, title: v.title?.runs?.[0]?.text ?? "", channel: v.ownerText?.runs?.[0]?.text ?? "" });
        if (items.length >= 12) break;
      }
      if (items.length >= 12) break;
    }
    res.json({ results: items });
  } catch (err) {
    req.log.error({ err }, "YouTube search error");
    res.status(500).json({ error: "Search failed" });
  }
});

router.post("/ai/grammar", async (req, res): Promise<void> => {
  const { word, sentence } = req.body as { word?: string; sentence?: string };
  if (!word || word.length > 120) { res.status(400).json({ error: "Invalid word" }); return; }
  try {
    const text = await chat([
      {
        role: "system",
        content: "You are a concise grammar coach. Explain the grammatical role of the given word in the sentence. Include: part of speech, tense/form if a verb, and why this word works here. Max 55 words. Plain prose, no Markdown, no bullet points.",
      },
      { role: "user", content: `Word: "${word}"\nSentence: "${sentence || word}"` },
    ]);
    res.json({ text });
  } catch (err) {
    req.log.error({ err }, "Grammar error");
    res.status(500).json({ error: err instanceof Error ? err.message : "AI error" });
  }
});

router.post("/ai/youtube-captions", async (req, res): Promise<void> => {
  const { videoId } = req.body as { videoId?: string };
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) { res.status(400).json({ error: "Invalid video ID" }); return; }
  type CaptionEvent = { tStartMs: number; dDurationMs: number; segs?: { utf8: string }[] };
  type TimedText = { events?: CaptionEvent[] };
  const tryFetch = async (lang: string) => {
    const url = `https://www.youtube.com/api/timedtext?v=${videoId}&lang=${lang}&fmt=json3`;
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 AppleWebKit/537.36" } });
    if (!r.ok) return null;
    return (await r.json()) as TimedText;
  };
  try {
    for (const lang of ["en", "en-US", "a.en"]) {
      const data = await tryFetch(lang);
      if (!data?.events?.length) continue;
      const captions = data.events
        .filter((e) => e.segs?.some((s) => s.utf8?.trim()))
        .map((e) => ({
          startMs: e.tStartMs, endMs: e.tStartMs + (e.dDurationMs ?? 2000),
          text: (e.segs ?? []).map((s) => s.utf8).join("").replace(/\n/g, " ").trim(),
        }))
        .filter((c) => c.text);
      if (captions.length > 0) { res.json({ captions, source: "youtube" }); return; }
    }
    res.json({ captions: [], source: "none" });
  } catch (err) {
    req.log.error({ err }, "YouTube captions error");
    res.json({ captions: [], source: "none" });
  }
});

export default router;
