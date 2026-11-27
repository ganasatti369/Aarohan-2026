import { speechLocales, type Language } from "@/lib/agri-shared";

type RecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionInstance;
  webkitSpeechRecognition?: new () => RecognitionInstance;
};

export function createVoiceRecognizer(
  language: Language,
  handlers: {
    onTranscript: (text: string) => void;
    onError: (msg: string) => void;
    onEnd: () => void;
  },
): { start: () => boolean; stop: () => void } | null {
  if (typeof window === "undefined") return null;
  const w = window as SpeechWindow;
  const Constructor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Constructor) return null;

  const instance = new Constructor();
  instance.lang = speechLocales[language];
  instance.continuous = false;
  instance.interimResults = false;

  instance.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript?.trim();
    if (transcript) handlers.onTranscript(transcript);
  };
  instance.onerror = (event) => {
    handlers.onError(
      event.error === "not-allowed"
        ? "Microphone permission was denied. Please allow microphone access."
        : "Could not hear clearly. Please try again or type your question.",
    );
  };
  instance.onend = handlers.onEnd;

  return {
    start: () => {
      try {
        instance.start();
        return true;
      } catch {
        handlers.onError("Could not start microphone.");
        return false;
      }
    },
    stop: () => {
      try {
        instance.stop();
      } catch {
        /* ignore */
      }
    },
  };
}

export function speakAdviceText(
  text: string,
  language: Language,
  handlers: {
    onStart: () => void;
    onEnd: () => void;
    onError: (msg: string) => void;
  },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    handlers.onError("Audio playback is not supported in this browser.");
    return;
  }

  const speech = window.speechSynthesis;
  const locale = speechLocales[language];
  if (!locale) {
    handlers.onError("Language settings are not available.");
    return;
  }

  // Stop any previously playing speech
  speech.cancel();

  // Clean the AI response before speaking
  const cleanText = text
    .replace(/[#*`_]/g, "")
    .replace(/\[.*?\]\(.*?\)/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) {
    handlers.onError("There is no text available to speak.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang = locale;

  // Slightly slower speech for better clarity
  const isTelugu = locale.toLowerCase().startsWith("te");

  utterance.rate = isTelugu ? 0.88 : 0.85;
  utterance.pitch = 1;
  utterance.volume = 1;

  let finished = false;
  let voiceSelectionStarted = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    handlers.onEnd();
  };

  utterance.onstart = () => {
    handlers.onStart();
  };

  utterance.onend = () => {
    finish();
  };

  utterance.onerror = (event) => {
    finish();

    if (event.error !== "canceled" && event.error !== "interrupted") {
      handlers.onError(
        `Audio playback failed. Please check your ${language} speech voice settings.`,
      );
    }
  };

  // Wait for available voices before selecting one
  const selectVoiceAndSpeak = () => {
    if (finished || voiceSelectionStarted) return;

    voiceSelectionStarted = true;

    const voices = speech.getVoices();
    console.log(
      "Available Telugu voices:",
      voices
        .filter((voice) => voice.lang.toLowerCase().startsWith("te"))
        .map((voice) => ({
          name: voice.name,
          language: voice.lang,
          local: voice.localService,
        })),
    );

    const languageCode = locale.substring(0, 2).toLowerCase();
    // Get voices matching the selected language
    const matchingVoices = voices.filter((voice) => {
      return voice.lang.toLowerCase().startsWith(languageCode);
    });

    let selectedVoice: SpeechSynthesisVoice | undefined;

    // Prefer exact language/region match (and Shruti / Indian Telugu voice when available)
    selectedVoice =
      matchingVoices.find(
        (voice) => languageCode === "te" && voice.name.toLowerCase().includes("shruti"),
      ) ??
      matchingVoices.find((voice) => {
        return voice.lang.toLowerCase() === locale.toLowerCase();
      });

    // For Telugu, prefer an Indian Telugu voice
    if (!selectedVoice && languageCode === "te") {
      selectedVoice = matchingVoices.find((voice) => {
        return voice.lang.toLowerCase().includes("in");
      });
    }

    // Use another voice from the same language if exact match is unavailable
    if (!selectedVoice) {
      selectedVoice = matchingVoices[0];
    }

    // Assign the selected voice
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = locale;
    }

    speech.speak(utterance);
  };

  if (speech.getVoices().length > 0) {
    selectVoiceAndSpeak();
  } else {
    speech.addEventListener("voiceschanged", selectVoiceAndSpeak, { once: true });

    // Fallback in case the event does not fire
    setTimeout(() => {
      selectVoiceAndSpeak();
    }, 1000);
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export async function compressCropImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type)) {
    throw new Error("Please select a JPEG, PNG, or WebP crop photo.");
  }
  if (file.size > 12000000) {
    throw new Error("Please choose a photo smaller than 12 MB.");
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process this image.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    image.close();
  }
}
