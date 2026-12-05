import React, { useState, useEffect, useRef } from "react";
import {
  Home, Mic, Volume2, History, Settings,
  Copy, Download, Share2, Play, Pause,
  Square, ArrowLeft, Trash2, Languages,
  User, ChevronDown, RotateCcw
} from "lucide-react";

import "./style.css";

export default function App() {
  const [page, setPage] = useState("home");
  const [mode, setMode] = useState("tts");
  const [text, setText] = useState("");
  const [voices, setVoices] = useState([]);
  const [gender, setGender] = useState("female");
  const [language, setLanguage] = useState("hi-IN");
  const [selectedVoice, setSelectedVoice] = useState("");
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("voxora_history")) || [];
    } catch {
      return [];
    }
  });

  const [result, setResult] = useState("");
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");

  const languages = [
    { name: "Hindi", code: "hi-IN" },
    { name: "English (India)", code: "en-IN" },
    { name: "English (US)", code: "en-US" }
  ];

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("voxora_history", JSON.stringify(history));
  }, [history]);
    const getGender = (voice) => {
    const name = voice.name.toLowerCase();

    const femaleNames = [
      "female", "woman", "zira", "samantha",
      "swara", "veena", "heera", "karen",
      "susan", "google hindi female"
    ];

    const maleNames = [
      "male", "man", "david", "mark",
      "madhur", "ravi", "daniel",
      "google hindi male"
    ];

    if (femaleNames.some((n) => name.includes(n))) {
      return "female";
    }

    if (maleNames.some((n) => name.includes(n))) {
      return "male";
    }

    return "unknown";
  };

  const availableVoices = voices.filter((voice) => {
    return voice.lang.toLowerCase().startsWith(
      language.slice(0, 2).toLowerCase()
    );
  });

  const genderVoices = availableVoices.filter(
    (voice) => getGender(voice) === gender
  );

  const displayedVoices =
    genderVoices.length > 0 ? genderVoices : availableVoices;

  useEffect(() => {
    if (displayedVoices.length > 0) {
      const exists = displayedVoices.some(
        (voice) => voice.name === selectedVoice
      );

      if (!exists) {
        setSelectedVoice(displayedVoices[0].name);
      }
    } else {
      setSelectedVoice("");
    }
  }, [language, gender, voices]);

  const speakText = () => {
    if (!text.trim()) {
      alert("Please enter some text first.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(
      (item) => item.name === selectedVoice
    );

    if (voice) utterance.voice = voice;

    utterance.lang = language;
    utterance.rate = speed;
    utterance.pitch = pitch;

    utterance.onstart = () => {
      setPlaying(true);
      setPaused(false);
    };

    utterance.onend = () => {
      setPlaying(false);
      setPaused(false);
    };

    utterance.onerror = () => {
      setPlaying(false);
      setPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeech = () => {
    window.speechSynthesis.pause();
    setPaused(true);
  };

  const resumeSpeech = () => {
    window.speechSynthesis.resume();
    setPaused(false);
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
  };
    const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript + " ";
        } else {
          interimText += transcript;
        }
      }

      transcriptRef.current = finalText;
      setResult(finalText + interimText);
    };

    recognition.onerror = () => {
      setMode("tts");
    };

    recognition.onend = () => {
      setMode("tts");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setMode("listening");
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setMode("tts");
  };

  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      alert("Copied successfully!");
    } catch {
      alert("Copy failed. Please try again.");
    }
  };

  const saveHistory = () => {
    if (!text.trim()) return;

    const item = {
      id: Date.now(),
      text,
      date: new Date().toLocaleString(),
      language
    };

    setHistory((old) => [item, ...old]);
    alert("Saved to history!");
  };

  const shareText = async () => {
    if (!text.trim()) return;

    if (navigator.share) {
      await navigator.share({ text });
    } else {
      copyText(text);
    }
  };

  const deleteHistory = (id) => {
    setHistory((old) => old.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    if (window.confirm("Clear all history?")) {
      setHistory([]);
    }
  };

  const goHome = () => {
    stopSpeech();
    setPage("home");
  };
    return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <Volume2 size={25} />
          <span>VOXORA</span>
        </div>
        <button onClick={() => setPage("settings")}>
          <Settings />
        </button>
      </header>

      {page === "home" && (
        <main className="main-content">
          <h1>Your Voice Studio</h1>
          <p>Turn your words into voice.</p>

          <div className="mode-cards">
            <button onClick={() => {
              setPage("editor");
              setMode("tts");
            }}>
              <Volume2 size={30} />
              <h2>Text to Voice</h2>
              <p>Convert text into speech</p>
            </button>

            <button onClick={() => {
              setPage("editor");
              setMode("stt");
            }}>
              <Mic size={30} />
              <h2>Voice to Text</h2>
              <p>Convert speech into text</p>
            </button>
          </div>

          <button className="secondary-btn"
            onClick={() => setPage("history")}>
            <History size={19} /> My History
          </button>
        </main>
      )}

      {page === "editor" && (
        <main className="main-content">
          <button className="back-btn" onClick={goHome}>
            <ArrowLeft /> Back
          </button>

          <div className="tab-switch">
            <button onClick={() => setMode("tts")}>
              Text to Voice
            </button>
            <button onClick={() => setMode("stt")}>
              Voice to Text
            </button>
          </div>

          {mode === "tts" && (
            <>
              <h2>Create Your Voice</h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write something here..."
              />

              <label>Language</label>
              <select value={language}
                onChange={(e) => setLanguage(e.target.value)}>
                {languages.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>

              <label>Voice Gender</label>
              <div className="gender-buttons">
                <button
                  className={gender === "male" ? "active" : ""}
                  onClick={() => setGender("male")}>
                  Male
                </button>
                <button
                  className={gender === "female" ? "active" : ""}
                  onClick={() => setGender("female")}>
                  Female
                </button>
              </div>

              <label>Select Voice</label>
              <select value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}>
                {displayedVoices.map((voice) => (
                  <option key={voice.name} value={voice.name}>
                    {voice.name}
                  </option>
                ))}
              </select>

              <label>Speed: {speed.toFixed(1)}x</label>
              <input type="range" min="0.5" max="2"
                step="0.1" value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))} />

              <label>Pitch: {pitch.toFixed(1)}</label>
              <input type="range" min="0.5" max="2"
                step="0.1" value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))} />

              <div className="action-buttons">
                <button onClick={speakText}>
                  <Play /> Play
                </button>
                <button onClick={paused ? resumeSpeech : pauseSpeech}
                  disabled={!playing}>
                  {paused ? <Play /> : <Pause />}
                  {paused ? "Resume" : "Pause"}
                </button>
                <button onClick={stopSpeech}>
                  <Square /> Stop
                </button>
              </div>

              <div className="utility-buttons">
                <button onClick={saveHistory}>Save</button>
                <button onClick={() => copyText(text)}>Copy</button>
                <button onClick={shareText}>Share</button>
              </div>
            </>
          )}

          {(mode === "stt" || mode === "listening") && (
            <>
              <h2>Voice to Text</h2>

              <select value={language}
                onChange={(e) => setLanguage(e.target.value)}>
                {languages.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>

              <div className="result-box">
                {result || "Your speech will appear here..."}
              </div>

              <div className="action-buttons">
                <button onClick={startListening}>
                  <Mic /> Start Recording
                </button>
                <button onClick={stopListening}>
                  <Square /> Stop
                </button>
              </div>

              <div className="utility-buttons">
                <button onClick={() => copyText(result)}>Copy</button>
                <button onClick={() => setText(result)}>Use Text</button>
              </div>
            </>
          )}
        </main>
      )}

      {page === "history" && (
        <main className="main-content">
          <button className="back-btn" onClick={goHome}>
            <ArrowLeft /> Back
          </button>

          <h2>My History</h2>

          <button className="secondary-btn"
            onClick={clearHistory}>
            <Trash2 /> Clear History
          </button>

          {history.length === 0 && <p>No history yet.</p>}

          {history.map((item) => (
            <div className="history-item" key={item.id}>
              <p>{item.text}</p>
              <small>{item.date}</small>
              <button onClick={() => copyText(item.text)}>
                <Copy size={17} />
              </button>
              <button onClick={() => deleteHistory(item.id)}>
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </main>
      )}

      {page === "settings" && (
        <main className="main-content">
          <button className="back-btn" onClick={goHome}>
            <ArrowLeft /> Back
          </button>

          <h2>Settings</h2>
          <p>VOXORA Voice Studio</p>
          <p>Version 2.0</p>
        </main>
      )}

      <footer className="bottom-nav">
        <button onClick={goHome}>
          <Home />
          <span>Home</span>
        </button>
        <button onClick={() => setPage("history")}>
          <History />
          <span>History</span>
        </button>
        <button onClick={() => setPage("settings")}>
          <Settings />
          <span>Settings</span>
        </button>
      </footer>
    </div>
  );
                                           }
