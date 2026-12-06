
import {
  Mic,
  Square,
  Copy,
  Download,
  Share2,
  Trash2
} from "lucide-react";

export default function VoiceToText({
  listening,
  startListening,
  stopListening,
  liveText,
  copyText,
  downloadText,
  shareText,
  clearVoiceText
}) {
  return (
    <>
      <div className="mic-panel">
        <div className={`mic-orb ${listening ? "active" : ""}`}>
          <Mic size={34} />
        </div>

        <strong>
          {listening ? "Listening..." : "Ready to listen"}
        </strong>

        <small>
          {listening
            ? "Speak clearly into your microphone"
            : "Tap below and start speaking"}
        </small>

        <button
          className="primary-button"
          onClick={listening ? stopListening : startListening}
        >
          {listening ? <Square size={19} /> : <Mic size={19} />}
          {listening ? "Stop Recording" : "Start Recording"}
        </button>
      </div>

      <label className="field-label">
        CONVERTED TEXT
      </label>

      <textarea
        className="text-area voice-result"
        value={liveText}
        readOnly
        rows={8}
        placeholder="Your converted text will appear here..."
      />

      {liveText && (
        <>
          <button
            className="clear-button"
            onClick={clearVoiceText}
          >
            <Trash2 size={17} />
            Clear Converted Text
          </button>

          <div className="mode-grid">
            <button className="primary-button" onClick={copyText}>
              <Copy size={17} /> Copy
            </button>

            <button className="primary-button" onClick={downloadText}>
              <Download size={17} /> Save
            </button>

            <button className="primary-button" onClick={shareText}>
              <Share2 size={17} /> Share
            </button>
          </div>
        </>
      )}
    </>
  );
}
