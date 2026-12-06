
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
      setVoices(window.speechSynthesis?.getVoices() || []);
    };

    loadVoices();

    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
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
      alert("Speech is not supported on this device.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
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

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript + " ";
        } else {
          interimText += transcript;
        }
      }

      setResult((old) => {
        const previous = old.split("|LIVE|")[0];
        return previous + finalText + "|LIVE|" + interimText;
      });
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    window.voxoraRecognition = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const stopListening = () => {
    window.voxoraRecognition?.stop();
    setListening(false);

    const clean = result
      .replace("|LIVE|", " ")
      .trim();

    setResult(clean);
    saveHistory(clean, "stt");
  };

  const clearVoiceText = () => {
    window.voxoraRecognition?.stop();
    window.voxoraRecognition = null;
    setListening(false);
    setResult("");
  };

  const liveText = result
    .replace("|LIVE|", " ")
    .trim();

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
        await navigator.share({ text: liveText });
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
      <Header onSettings={() => setPage("settings")} />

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
