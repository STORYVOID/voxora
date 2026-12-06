
import {
  Sparkles,
  Volume2,
  Mic,
  History
} from "lucide-react";

export default function HomePage({ setPage, setMode }) {
  return (
    <main>
      <section className="ad-space">
        <Sparkles size={17} />
        <span>YOUR PERSONAL AD SPACE</span>
      </section>

      <section className="welcome">
        <span className="eyebrow">
          YOUR VOICE. YOUR WORDS.
        </span>

        <h1>
          What would you<br />
          like to <span>create?</span>
        </h1>

        <p>
          Turn your words into voice, or voice into words.
        </p>
      </section>

      <section className="mode-grid">
        <button
          className="mode-card"
          onClick={() => {
            setMode("tts");
            setPage("editor");
          }}
        >
          <span className="mode-icon">
            <Volume2 size={28} />
          </span>
          <strong>Text to Voice</strong>
          <small>Write & listen</small>
          <span className="mode-arrow">→</span>
        </button>

        <button
          className="mode-card"
          onClick={() => {
            setMode("stt");
            setPage("editor");
          }}
        >
          <span className="mode-icon">
            <Mic size={28} />
          </span>
          <strong>Voice to Text</strong>
          <small>Speak & convert</small>
          <span className="mode-arrow">→</span>
        </button>
      </section>

      <button
        className="history-link"
        onClick={() => setPage("history")}
      >
        <History size={19} />
        Recent activity
        <span>View all →</span>
      </button>

      <p className="tagline">MADE FOR YOUR VOICE</p>
    </main>
  );
}
