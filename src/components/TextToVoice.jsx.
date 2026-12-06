
import { Play, Square } from "lucide-react";
import VoiceSelector from "./VoiceSelector";

export default function TextToVoice({
  text,
  setText,
  voices,
  language,
  gender,
  setGender,
  voice,
  setVoice,
  speaking,
  speak,
  stopSpeaking
}) {
  return (
    <>
      <label className="field-label">
        YOUR TEXT
      </label>

      <textarea
        className="text-area"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write something you want to hear..."
      />

      <VoiceSelector
        voices={voices}
        language={language}
        gender={gender}
        setGender={setGender}
        voice={voice}
        setVoice={setVoice}
      />

      <button
        className="primary-button"
        onClick={speaking ? stopSpeaking : speak}
      >
        {speaking ? (
          <Square size={19} />
        ) : (
          <Play size={19} />
        )}

        {speaking ? "Stop Voice" : "Play Voice"}
      </button>
    </>
  );
}
