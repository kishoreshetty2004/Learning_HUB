"use client";

/**
 * Resolves the best Web Speech language code with Devanagari fallback for Sanskrit.
 */
export function resolveSpeechLang(langCode: string): string {
  if (langCode === "sa-IN") {
    return "sa-IN";
  }
  return langCode || "hi-IN";
}

/**
 * Speaks a native script text using the browser's Web Speech Synthesis API.
 * For Sanskrit (`sa-IN`), falls back to `hi-IN` if no Sanskrit voice is installed.
 */
export function speakText(
  text: string,
  langCode: string,
  rate = 0.82
): { supported: boolean } {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { supported: false };
  }

  const wasBusy =
    window.speechSynthesis.speaking || window.speechSynthesis.pending;
  if (wasBusy) {
    window.speechSynthesis.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();

  let targetLang = resolveSpeechLang(langCode);
  let matchingVoice = voices.find((v) =>
    v.lang.toLowerCase().startsWith(targetLang.toLowerCase())
  );

  if (!matchingVoice && langCode === "sa-IN") {
    targetLang = "hi-IN";
    matchingVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith("hi")
    );
  }

  if (!matchingVoice) {
    const prefix = targetLang.split("-")[0];
    matchingVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(prefix.toLowerCase())
    );
  }

  utterance.lang = targetLang;
  if (matchingVoice) {
    utterance.voice = matchingVoice;
  }
  utterance.rate = rate;
  utterance.pitch = 1.05;

  if (wasBusy) {
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 40);
  } else {
    window.speechSynthesis.speak(utterance);
  }

  return { supported: true };
}

export interface SpeechPracticeResult {
  transcript: string;
  stars: 1 | 2 | 3;
  feedback: string;
}

/**
 * Evaluates a child's spoken transcript against expected native script or transliteration.
 */
export function scorePronunciation(
  transcript: string,
  expectedNative: string,
  expectedTranslit: string
): SpeechPracticeResult {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[।.,!?;:'"()\-–—]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const spoken = clean(transcript);
  const targetNative = clean(expectedNative);
  const targetTranslit = clean(expectedTranslit.split("(")[0] ?? expectedTranslit);

  if (!spoken) {
    return {
      transcript: "",
      stars: 1,
      feedback: "I heard a quiet whisper! Try speaking a little louder near the mic.",
    };
  }

  if (
    spoken === targetNative ||
    spoken === targetTranslit ||
    spoken.includes(targetNative) ||
    targetNative.includes(spoken) ||
    spoken.includes(targetTranslit) ||
    targetTranslit.includes(spoken)
  ) {
    return {
      transcript,
      stars: 3,
      feedback: "Superstar pronunciation! Robot Buddy gives you 3 shiny stars!",
    };
  }

  // Partial overlap check
  const spokenChars = new Set(spoken.replace(/\s/g, "").split(""));
  const targetChars = targetNative.replace(/\s/g, "").split("");
  const overlap = targetChars.filter((c) => spokenChars.has(c)).length;

  if (overlap >= Math.max(1, Math.floor(targetChars.length * 0.4))) {
    return {
      transcript,
      stars: 2,
      feedback: "Great effort! Listen once more and try again for 3 stars!",
    };
  }

  return {
    transcript,
    stars: 2,
    feedback: "Nice try! Tap 'Listen' to hear it again, then give it another go!",
  };
}
