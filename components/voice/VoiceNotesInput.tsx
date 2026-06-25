"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
};

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function MicIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

export function VoiceNotesInput({ value, onChange, compact }: Props) {
  const [listening, setListening] = useState(false);
  const supported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const ensureRecognition = useCallback(() => {
    if (recognitionRef.current) return recognitionRef.current;
    const SR = getSpeechRecognitionCtor();
    if (!SR) return null;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      onChangeRef.current(transcript.trim());
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    return rec;
  }, []);

  const toggleListen = useCallback(() => {
    const rec = ensureRecognition();
    if (!rec) return;
    if (listening) {
      rec.stop();
      setListening(false);
    } else {
      rec.start();
      setListening(true);
    }
  }, [listening, ensureRecognition]);

  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="what did you talk about?"
        rows={compact ? 3 : 4}
        className="input-field resize-none pr-9"
      />
      {supported && (
        <button
          type="button"
          onClick={toggleListen}
          aria-label={listening ? "Stop voice input" : "Start voice input"}
          className={`absolute bottom-2 right-2 flex h-6 w-6 items-center justify-center rounded-md transition-colors ${
            listening
              ? "bg-red-50 text-red-500"
              : "text-[var(--muted)] hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          <MicIcon className={`h-3.5 w-3.5 ${listening ? "animate-pulse" : ""}`} />
        </button>
      )}
    </div>
  );
}
