import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Square, Loader2, WifiOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  selectedLanguage?: string;
}

const LANG_CODES: Record<string, string> = {
  Hindi: "hi-IN",
  Bengali: "bn-IN",
  Telugu: "te-IN",
  Marathi: "mr-IN",
  Tamil: "ta-IN",
  Gujarati: "gu-IN",
  Kannada: "kn-IN",
  Malayalam: "ml-IN",
  Odia: "or-IN",
  Punjabi: "pa-IN",
  Assamese: "as-IN",
  Bhojpuri: "hi-IN",
  English: "en-IN",
};

type RecordState = "idle" | "listening" | "processing" | "error" | "unsupported";

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export default function VoiceRecorder({ onTranscript, selectedLanguage = "Hindi" }: VoiceRecorderProps) {
  const [state, setState] = useState<RecordState>("idle");
  const [interimText, setInterimText] = useState("");
  const [finalText, setFinalText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isSupported = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const langCode = LANG_CODES[selectedLanguage] ?? "hi-IN";

  const startListening = useCallback(() => {
    if (!isSupported) {
      setState("unsupported");
      return;
    }

    const SpeechRecognitionAPI = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langCode;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setState("listening");
      setInterimText("");
      setFinalText("");
      setErrorMsg("");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = finalText;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + " ";
        } else {
          interim = transcript;
        }
      }
      setFinalText(final);
      setInterimText(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") {
        setErrorMsg("No speech detected. Please speak clearly.");
      } else if (event.error === "network") {
        setErrorMsg("Network error. Check your internet connection.");
      } else if (event.error === "not-allowed") {
        setErrorMsg("Microphone access denied. Please allow microphone in browser settings.");
      } else {
        setErrorMsg(`Recognition error: ${event.error}`);
      }
      setState("error");
    };

    recognition.onend = () => {
      if (state === "listening") {
        setState("idle");
      }
    };

    try {
      recognition.start();
    } catch {
      setState("error");
      setErrorMsg("Failed to start microphone.");
    }
  }, [langCode, finalText, state, isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      setState("processing");
      recognitionRef.current.stop();
      recognitionRef.current = null;

      setTimeout(() => {
        const combined = (finalText + " " + interimText).trim();
        if (combined) {
          onTranscript(combined);
        }
        setState("idle");
        setInterimText("");
        setFinalText("");
      }, 300);
    }
  }, [finalText, interimText, onTranscript]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  if (!isSupported) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
        <WifiOff className="w-4 h-4 shrink-0" />
        <span>Live voice input requires Chrome or Edge browser. Please type your complaint below.</span>
      </div>
    );
  }

  const liveText = (finalText + " " + interimText).trim();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <AnimatePresence mode="wait">
          {state === "listening" ? (
            <motion.div
              key="stop"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex items-center gap-2 flex-1"
            >
              <Button
                variant="destructive"
                size="sm"
                onClick={stopListening}
                className="gap-2 relative overflow-hidden"
              >
                <span className="absolute inset-0 bg-destructive/20 animate-ping rounded-md" />
                <Square className="w-3.5 h-3.5" />
                Stop Recording
              </Button>
              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] animate-pulse gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse inline-block" />
                LIVE
              </Badge>
            </motion.div>
          ) : state === "processing" ? (
            <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Button variant="outline" size="sm" disabled className="gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Processing...
              </Button>
            </motion.div>
          ) : (
            <motion.div key="mic" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={startListening}
                className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
              >
                <Mic className="w-3.5 h-3.5" />
                Record Voice
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {state === "listening" && (
          <div className="flex items-center gap-0.5 h-5">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full bg-destructive"
                animate={{ height: [4, 16, 4] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
              />
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {state === "listening" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 min-h-[60px] text-sm font-medium">
              {liveText ? (
                <span>
                  <span className="text-foreground">{finalText}</span>
                  <span className="text-muted-foreground italic">{interimText}</span>
                </span>
              ) : (
                <span className="text-muted-foreground text-xs italic">
                  Listening in {selectedLanguage}... speak your complaint
                </span>
              )}
            </div>
          </motion.div>
        )}

        {state === "error" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive"
          >
            <MicOff className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-[10px] text-muted-foreground">
        Uses your browser&apos;s built-in speech recognition (Chrome/Edge) · No audio is stored
      </p>
    </div>
  );
}
