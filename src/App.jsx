
import { useState, useEffect } from "react";

import Header from "./components/Header";
import HomePage from "./components/HomePage";
import EditorPage from "./components/EditorPage.jsx";
import HistoryPage from "./components/HistoryPage";
import SettingsPage from "./components/SettingsPage";
import BottomNav from "./components/BottomNav";

export default function App() {
  const [page, setPage] = useState("home");
  const [mode, setMode] = useState("tts");

  const [text, setText] = useState("");
  const [result, setResult] = useState("");

  const [language, setLanguage] = useState("hi-IN");
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState(null);
  const [gender, setGender] = useState("all");

  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("voxora_history") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const loadVoices = () => {
      setVoices(
        window.speechSynthesis?.getVoices() || []
      );
    };

    loadVoices();

    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged =
        loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "voxora_history",
      JSON.stringify(history)
    );
  }, [history]);

  const saveHistory = (value, type) => {
    if (!value.trim()) return;

    setHistory((old) => [
      {
        id: Date.now(),
        text: value.trim(),
        type,
        date: new Date().toLocaleString()
      },
      ...old
    ]);
  };

  const speak = () => {
    if (!text.trim()) {
      alert("Please enter some text first.");
      return;
    }

    if (!window.speechSynthesis) {
      alert("Speech is not supported.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = language;
    utterance.rate = 1;

    const selectedVoice =
      voice !== null ? voices[voice] : null;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);

    saveHistory(text, "tts");
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const getRecognitionLanguage = () => {
    const supportedLanguages = [
      "hi-IN",
      "en-IN",
      "en-US",
      "en-GB"
    ];

    return supportedLanguages.includes(language)
      ? language
      : "hi-IN";
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported. Please use Chrome."
      );
      return;
    }

    if (window.voxoraRecognition) {
      try {
        window.voxoraRecognition.stop();
      } catch {}
    }

    const recognition = new SpeechRecognition();

    recognition.lang = getRecognitionLanguage();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const transcript =
          event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript + " ";
        } else {
          interimText += transcript;
        }
      }

      setResult((old) => {
        const previous = old.split("|LIVE|")[0];

        return (
          previous +
          finalText +
          "|LIVE|" +
          interimText
        );
      });
    };

    recognition.onerror = (event) => {
      console.error(
        "Speech recognition error:",
        event.error
      );

      setListening(false);

      if (event.error === "not-allowed") {
        alert("Please allow microphone permission.");
      }

      if (event.error === "language-not-supported") {
        alert(
          "Selected language is not supported by your browser."
        );
      }
    };

    recognition.onend = () => {
      setListening(false);

      setResult((old) =>
        old.replace("|LIVE|", " ")
      );
    };

    window.voxoraRecognition = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch (error) {
      console.error(error);
      setListening(false);
      alert("Unable to start microphone. Try again.");
    }
  };

  const stopListening = () => {
    if (window.voxoraRecognition) {
      try {
        window.voxoraRecognition.stop();
      } catch {}
    }

    setListening(false);

    setResult((old) => {
      const clean = old
        .replace("|LIVE|", " ")
        .trim();

      if (clean) {
        saveHistory(clean, "stt");
      }

      return clean;
    });
  };

  const liveText = result
    .replace("|LIVE|", " ")
    .trim();

  const clearVoiceText = () => {
    if (window.voxoraRecognition) {
      try {
        window.voxoraRecognition.stop();
      } catch {}
    }

    window.voxoraRecognition = null;

    setListening(false);
    setResult("");
  };

  const copyText = async () => {
    if (!liveText) return;

    try {
      await navigator.clipboard.writeText(liveText);
      alert("Text copied!");
    } catch {
      alert("Unable to copy text.");
    }
  };

  const downloadText = () => {
    if (!liveText) return;

    const file = new Blob([liveText], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "voxora-text.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  const shareText = async () => {
    if (!liveText) return;

    if (navigator.share) {
      try {
        await navigator.share({
          text: liveText
        });
      } catch {}
    } else {
      copyText();
    }
  };

  const copyHistory = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      alert("Copied!");
    } catch {
      alert("Unable to copy.");
    }
  };

  const clearHistory = () => {
    if (window.confirm("Clear all history?")) {
      setHistory([]);
    }
  };

  return (
    <div className="app-shell">
      <Header
        onSettings={() => setPage("settings")}
      />

      {page === "home" && (
        <HomePage
          setPage={setPage}
          setMode={setMode}
        />
      )}

      {page === "editor" && (
        <EditorPage
          mode={mode}
          setPage={setPage}
          text={text}
          setText={setText}
          language={language}
          setLanguage={setLanguage}
          voices={voices}
          gender={gender}
          setGender={setGender}
          voice={voice}
          setVoice={setVoice}
          speaking={speaking}
          speak={speak}
          stopSpeaking={stopSpeaking}
          listening={listening}
          startListening={startListening}
          stopListening={stopListening}
          liveText={liveText}
          copyText={copyText}
          downloadText={downloadText}
          shareText={shareText}
          clearVoiceText={clearVoiceText}
        />
      )}

      {page === "history" && (
        <HistoryPage
          history={history}
          setPage={setPage}
          copyHistory={copyHistory}
          clearHistory={clearHistory}
        />
      )}

      {page === "settings" && (
        <SettingsPage setPage={setPage} />
      )}

      <BottomNav
        page={page}
        setPage={setPage}
      />

      <footer>
        MADE WITH <span>♥</span> FOR YOUR VOICE
      </footer>
    </div>
  );
    }
        
