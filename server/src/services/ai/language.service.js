
const SUPPORTED_LANGUAGES = ["en", "hi", "hinglish", "ta"];

export function detectLanguage(text = "", preferredLanguage = null) {
  const input = String(text).trim();

  // Detect Tamil script.
  if (/[\u0B80-\u0BFF]/.test(input)) {
    return "ta";
  }

  // Detect Devanagari script.
  if (/[\u0900-\u097F]/.test(input)) {
    return "hi";
  }

  const normalized = input.toLowerCase();

  // Common Hinglish words written in Roman script.
  const hinglishWords = [
    "haan", "nahi", "nhi", "ji", "acha",
    "accha", "kal", "aaj", "bhai", "ghar",
    "pahunch", "bhej", "karna", "chahiye",
    "milega", "nahi", "kripya", "theek",
  ];

  const words = normalized.split(/\s+/);
  const hinglishMatches = words.filter((word) =>
    hinglishWords.includes(word.replace(/[.,!?]/g, ""))
  ).length;

  if (hinglishMatches >= 2) {
    return "hinglish";
  }

  if (
    preferredLanguage &&
    SUPPORTED_LANGUAGES.includes(preferredLanguage.toLowerCase())
  ) {
    return preferredLanguage.toLowerCase();
  }

  return "en";
}

export function normalizeLanguage(language) {
  const normalized = String(language || "").toLowerCase().trim();

  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized;
  }

  return "en";
}

export function getLanguageName(language) {
  const names = {
    en: "English",
    hi: "Hindi",
    hinglish: "Hinglish (Hindi written in Roman script)",
    ta: "Tamil",
  };

  return names[normalizeLanguage(language)];
}
