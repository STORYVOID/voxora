
import { ArrowLeft } from "lucide-react";
import LanguageSelect from "./LanguageSelect";
import TextToVoice from "./TextToVoice";
import VoiceToText from "./VoiceToText";

export default function EditorPage({
  mode,
  setPage,
  text,
  setText,
  language,
  setLanguage,
  voices,
  gender,
  setGender,
  voice,
  setVoice,
  speaking,
  speak,
  stopSpeaking,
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
    <main>
      <button
        className="back-button"
        onClick={() => setPage("home")}
      >
        <ArrowLeft size={18} />
        Back to Home
      </button>

      <section className="page-heading">
        <span className="eyebrow">VOXORA STUDIO</span>

        <h1>
          {mode === "tts" ? (
            <>Text to <span>Voice</span></>
          ) : (
            <>Voice to <span>Text</span></>
          )}
        </h1>

        <p>
          {mode === "tts"
            ? "Turn your written words into speech."
            : "Turn your spoken words into text."}
        </p>
      </section>

      <LanguageSelect
        language={language}
        setLanguage={setLanguage}
      />

      {mode === "tts" ? (
        <TextToVoice
          text={text}
          setText={setText}
          voices={voices}
          language={language}
          gender={gender}
          setGender={setGender}
          voice={voice}
          setVoice={setVoice}
          speaking={speaking}
          speak={speak}
          stopSpeaking={stopSpeaking}
        />
      ) : (
        <VoiceToText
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
    </main>
  );
}
