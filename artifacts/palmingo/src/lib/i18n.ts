// App-wide internationalisation — supports 7 languages
// Arabic (RTL), English, French, Italian, German, Spanish, Portuguese

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { createElement } from "react";

export type LangCode = "ar" | "en" | "fr" | "it" | "de" | "es" | "pt";

export const APP_LANGUAGES: { code: LangCode; label: string; native: string }[] = [
  { code: "ar", label: "Arabic",     native: "العربية"    },
  { code: "en", label: "English",    native: "English"    },
  { code: "fr", label: "French",     native: "Français"   },
  { code: "it", label: "Italian",    native: "Italiano"   },
  { code: "de", label: "German",     native: "Deutsch"    },
  { code: "es", label: "Spanish",    native: "Español"    },
  { code: "pt", label: "Portuguese", native: "Português"  },
];

type T = Record<string, string>;

const dict: Record<LangCode, T> = {
  ar: {
    home: "الرئيسية", cards: "البطاقات", dictionary: "القاموس",
    topics: "المواضيع", videos: "الفيديوهات", laxa_ai: "لاكسا AI",
    settings: "الإعدادات", sign_out: "تسجيل الخروج",
    flashcards: "بطاقات التعلم", your_decks: "ملفاتك",
    create_deck: "إنشاء ملف", preset_decks: "ملفات جاهزة",
    study_now: "ادرس الآن", add_word: "إضافة كلمة",
    word_front: "الكلمة", word_back: "الترجمة", example: "جملة مثال",
    mastered: "متقن", new_card: "جديدة", hard: "صعبة", okay: "مقبولة",
    good: "جيدة", great: "ممتازة", due_today: "مستحقة اليوم",
    cards_count: "بطاقة", no_decks: "لا توجد ملفات بعد",
    smart_dictionary: "القاموس الذكي", search_placeholder: "ابحث عن أي كلمة...",
    history: "السجل", pronounce: "نطق", save_to_cards: "حفظ في البطاقات",
    meaning: "المعنى", examples: "أمثلة", related: "كلمات مرتبطة",
    app_language: "لغة التطبيق", learning_lang: "لغة التعلم",
    appearance: "المظهر", dark_mode: "الوضع الليلي",
    save_settings: "حفظ الإعدادات", saved: "تم الحفظ!",
    back: "رجوع", save: "حفظ", cancel: "إلغاء", delete: "حذف",
    done: "تم", next: "التالي", loading: "جاري التحميل...",
    flip: "اقلب", got_it: "تعلمته", again: "مرة أخرى", easy: "سهل",
    study_complete: "انتهت الجلسة!", well_done: "أحسنت!",
    total_cards: "مجموع البطاقات", correct: "صحيح", deck_name: "اسم الملف",
    deck_lang: "لغة الملف", create: "إنشاء",
  },
  en: {
    home: "Home", cards: "Cards", dictionary: "Dictionary",
    topics: "Topics", videos: "Videos", laxa_ai: "Laxa AI",
    settings: "Settings", sign_out: "Sign out",
    flashcards: "Flashcards", your_decks: "Your Decks",
    create_deck: "Create Deck", preset_decks: "Starter Decks",
    study_now: "Study Now", add_word: "Add Word",
    word_front: "Word", word_back: "Translation", example: "Example sentence",
    mastered: "Mastered", new_card: "New", hard: "Hard", okay: "Okay",
    good: "Good", great: "Great", due_today: "Due today",
    cards_count: "cards", no_decks: "No decks yet",
    smart_dictionary: "Smart Dictionary", search_placeholder: "Look up any word...",
    history: "History", pronounce: "Pronounce", save_to_cards: "Save to Cards",
    meaning: "Meaning", examples: "Examples", related: "Related words",
    app_language: "App Language", learning_lang: "Learning Language",
    appearance: "Appearance", dark_mode: "Dark Mode",
    save_settings: "Save Settings", saved: "Saved!",
    back: "Back", save: "Save", cancel: "Cancel", delete: "Delete",
    done: "Done", next: "Next", loading: "Loading...",
    flip: "Flip", got_it: "Got it", again: "Again", easy: "Easy",
    study_complete: "Session complete!", well_done: "Well done!",
    total_cards: "Total cards", correct: "Correct", deck_name: "Deck name",
    deck_lang: "Deck language", create: "Create",
  },
  fr: {
    home: "Accueil", cards: "Cartes", dictionary: "Dictionnaire",
    topics: "Sujets", videos: "Vidéos", laxa_ai: "Laxa AI",
    settings: "Paramètres", sign_out: "Se déconnecter",
    flashcards: "Fiches", your_decks: "Vos paquets",
    create_deck: "Créer un paquet", preset_decks: "Paquets de départ",
    study_now: "Étudier maintenant", add_word: "Ajouter un mot",
    word_front: "Mot", word_back: "Traduction", example: "Exemple",
    mastered: "Maîtrisé", new_card: "Nouveau", hard: "Difficile", okay: "Correct",
    good: "Bien", great: "Excellent", due_today: "À réviser aujourd'hui",
    cards_count: "cartes", no_decks: "Aucun paquet",
    smart_dictionary: "Dictionnaire intelligent", search_placeholder: "Rechercher un mot...",
    history: "Historique", pronounce: "Prononcer", save_to_cards: "Sauvegarder",
    meaning: "Signification", examples: "Exemples", related: "Mots associés",
    app_language: "Langue de l'app", learning_lang: "Langue d'apprentissage",
    appearance: "Apparence", dark_mode: "Mode sombre",
    save_settings: "Enregistrer", saved: "Enregistré!",
    back: "Retour", save: "Sauvegarder", cancel: "Annuler", delete: "Supprimer",
    done: "Terminé", next: "Suivant", loading: "Chargement...",
    flip: "Retourner", got_it: "Compris", again: "Encore", easy: "Facile",
    study_complete: "Session terminée!", well_done: "Bravo!",
    total_cards: "Total cartes", correct: "Correct", deck_name: "Nom du paquet",
    deck_lang: "Langue du paquet", create: "Créer",
  },
  it: {
    home: "Home", cards: "Carte", dictionary: "Dizionario",
    topics: "Argomenti", videos: "Video", laxa_ai: "Laxa AI",
    settings: "Impostazioni", sign_out: "Esci",
    flashcards: "Flashcard", your_decks: "I tuoi mazzi",
    create_deck: "Crea mazzo", preset_decks: "Mazzi iniziali",
    study_now: "Studia ora", add_word: "Aggiungi parola",
    word_front: "Parola", word_back: "Traduzione", example: "Esempio",
    mastered: "Padroneggiato", new_card: "Nuovo", hard: "Difficile", okay: "Ok",
    good: "Bene", great: "Ottimo", due_today: "Da rivedere oggi",
    cards_count: "carte", no_decks: "Nessun mazzo",
    smart_dictionary: "Dizionario intelligente", search_placeholder: "Cerca una parola...",
    history: "Cronologia", pronounce: "Pronunciare", save_to_cards: "Salva nelle carte",
    meaning: "Significato", examples: "Esempi", related: "Parole correlate",
    app_language: "Lingua dell'app", learning_lang: "Lingua di studio",
    appearance: "Aspetto", dark_mode: "Modalità scura",
    save_settings: "Salva impostazioni", saved: "Salvato!",
    back: "Indietro", save: "Salva", cancel: "Annulla", delete: "Elimina",
    done: "Fatto", next: "Avanti", loading: "Caricamento...",
    flip: "Gira", got_it: "Capito", again: "Di nuovo", easy: "Facile",
    study_complete: "Sessione completata!", well_done: "Ottimo lavoro!",
    total_cards: "Totale carte", correct: "Corretto", deck_name: "Nome mazzo",
    deck_lang: "Lingua mazzo", create: "Crea",
  },
  de: {
    home: "Startseite", cards: "Karten", dictionary: "Wörterbuch",
    topics: "Themen", videos: "Videos", laxa_ai: "Laxa AI",
    settings: "Einstellungen", sign_out: "Abmelden",
    flashcards: "Lernkarten", your_decks: "Deine Stapel",
    create_deck: "Stapel erstellen", preset_decks: "Starter-Stapel",
    study_now: "Jetzt lernen", add_word: "Wort hinzufügen",
    word_front: "Wort", word_back: "Übersetzung", example: "Beispiel",
    mastered: "Beherrscht", new_card: "Neu", hard: "Schwer", okay: "Ok",
    good: "Gut", great: "Sehr gut", due_today: "Heute fällig",
    cards_count: "Karten", no_decks: "Keine Stapel",
    smart_dictionary: "Intelligentes Wörterbuch", search_placeholder: "Wort suchen...",
    history: "Verlauf", pronounce: "Aussprechen", save_to_cards: "In Karten speichern",
    meaning: "Bedeutung", examples: "Beispiele", related: "Verwandte Wörter",
    app_language: "App-Sprache", learning_lang: "Lernsprache",
    appearance: "Darstellung", dark_mode: "Dunkelmodus",
    save_settings: "Einstellungen speichern", saved: "Gespeichert!",
    back: "Zurück", save: "Speichern", cancel: "Abbrechen", delete: "Löschen",
    done: "Fertig", next: "Weiter", loading: "Laden...",
    flip: "Umdrehen", got_it: "Verstanden", again: "Nochmal", easy: "Einfach",
    study_complete: "Sitzung abgeschlossen!", well_done: "Gut gemacht!",
    total_cards: "Karten gesamt", correct: "Richtig", deck_name: "Stapelname",
    deck_lang: "Stapelsprache", create: "Erstellen",
  },
  es: {
    home: "Inicio", cards: "Tarjetas", dictionary: "Diccionario",
    topics: "Temas", videos: "Videos", laxa_ai: "Laxa AI",
    settings: "Ajustes", sign_out: "Cerrar sesión",
    flashcards: "Tarjetas de estudio", your_decks: "Tus mazos",
    create_deck: "Crear mazo", preset_decks: "Mazos iniciales",
    study_now: "Estudiar ahora", add_word: "Añadir palabra",
    word_front: "Palabra", word_back: "Traducción", example: "Ejemplo",
    mastered: "Dominado", new_card: "Nuevo", hard: "Difícil", okay: "Bien",
    good: "Bien", great: "Excelente", due_today: "Para hoy",
    cards_count: "tarjetas", no_decks: "Sin mazos",
    smart_dictionary: "Diccionario inteligente", search_placeholder: "Buscar una palabra...",
    history: "Historial", pronounce: "Pronunciar", save_to_cards: "Guardar en tarjetas",
    meaning: "Significado", examples: "Ejemplos", related: "Palabras relacionadas",
    app_language: "Idioma de la app", learning_lang: "Idioma de aprendizaje",
    appearance: "Apariencia", dark_mode: "Modo oscuro",
    save_settings: "Guardar ajustes", saved: "¡Guardado!",
    back: "Volver", save: "Guardar", cancel: "Cancelar", delete: "Eliminar",
    done: "Hecho", next: "Siguiente", loading: "Cargando...",
    flip: "Voltear", got_it: "Entendido", again: "Otra vez", easy: "Fácil",
    study_complete: "¡Sesión completa!", well_done: "¡Bien hecho!",
    total_cards: "Total tarjetas", correct: "Correcto", deck_name: "Nombre del mazo",
    deck_lang: "Idioma del mazo", create: "Crear",
  },
  pt: {
    home: "Início", cards: "Cartões", dictionary: "Dicionário",
    topics: "Tópicos", videos: "Vídeos", laxa_ai: "Laxa AI",
    settings: "Configurações", sign_out: "Sair",
    flashcards: "Flashcards", your_decks: "Seus baralhos",
    create_deck: "Criar baralho", preset_decks: "Baralhos iniciais",
    study_now: "Estudar agora", add_word: "Adicionar palavra",
    word_front: "Palavra", word_back: "Tradução", example: "Exemplo",
    mastered: "Dominado", new_card: "Novo", hard: "Difícil", okay: "Ok",
    good: "Bom", great: "Ótimo", due_today: "Para hoje",
    cards_count: "cartões", no_decks: "Sem baralhos",
    smart_dictionary: "Dicionário inteligente", search_placeholder: "Procurar uma palavra...",
    history: "Histórico", pronounce: "Pronunciar", save_to_cards: "Salvar nos cartões",
    meaning: "Significado", examples: "Exemplos", related: "Palavras relacionadas",
    app_language: "Idioma do app", learning_lang: "Idioma de aprendizagem",
    appearance: "Aparência", dark_mode: "Modo escuro",
    save_settings: "Salvar configurações", saved: "Salvo!",
    back: "Voltar", save: "Salvar", cancel: "Cancelar", delete: "Excluir",
    done: "Feito", next: "Próximo", loading: "Carregando...",
    flip: "Virar", got_it: "Entendi", again: "De novo", easy: "Fácil",
    study_complete: "Sessão completa!", well_done: "Muito bem!",
    total_cards: "Total cartões", correct: "Correto", deck_name: "Nome do baralho",
    deck_lang: "Idioma do baralho", create: "Criar",
  },
};

/* ── Context ─────────────────────────────────────────── */

interface I18nCtx {
  lang: LangCode;
  t: (key: string) => string;
  isRTL: boolean;
  setLang: (l: LangCode) => void;
}

const I18nContext = createContext<I18nCtx>({
  lang: "en", t: (k) => k, isRTL: false, setLang: () => {},
});

const LANG_KEY = "palmingo:lang";

function applyDir(lang: LangCode) {
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    const stored = localStorage.getItem(LANG_KEY) as LangCode | null;
    return stored && dict[stored] ? stored : "en";
  });

  useEffect(() => { applyDir(lang); }, [lang]);

  const setLang = (l: LangCode) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch {}
    applyDir(l);
  };

  const t = (key: string): string =>
    dict[lang]?.[key] ?? dict.en?.[key] ?? key;

  return createElement(
    I18nContext.Provider,
    { value: { lang, t, isRTL: lang === "ar", setLang } },
    children
  );
}

export function useI18n(): I18nCtx {
  return useContext(I18nContext);
}
