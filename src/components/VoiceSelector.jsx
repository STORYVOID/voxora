
export default function VoiceSelector({
  voices,
  language,
  gender,
  setGender,
  voice,
  setVoice
}) {
  const filteredVoices = voices.filter((item) => {
    const matchesLanguage = item.lang
      .toLowerCase()
      .startsWith(language.slice(0, 2).toLowerCase());

    const name = item.name.toLowerCase();

    const matchesGender =
      gender === "all" ||
      (gender === "female" &&
        /female|woman|girl/i.test(name)) ||
      (gender === "male" &&
        /male|man|boy/i.test(name));

    return matchesLanguage && matchesGender;
  });

  return (
    <section>
      <label className="field-label">
        VOICE GENDER
      </label>

      <div className="voice-gender">
        {["all", "male", "female"].map((item) => (
          <button
            key={item}
            type="button"
            className={gender === item ? "active" : ""}
            onClick={() => {
              setGender(item);
              setVoice(null);
            }}
          >
            {item === "all"
              ? "All"
              : item === "male"
              ? "Male"
              : "Female"}
          </button>
        ))}
      </div>

      <label className="field-label">
        SELECT VOICE
      </label>

      <select
        className="language-select"
        value={voice ?? ""}
        onChange={(e) =>
          setVoice(
            e.target.value === ""
              ? null
              : Number(e.target.value)
          )
        }
      >
        <option value="">Default device voice</option>

        {filteredVoices.map((item) => (
          <option
            key={item.name}
            value={voices.indexOf(item)}
          >
            {item.name}
          </option>
        ))}
      </select>

      {filteredVoices.length === 0 && (
        <p className="settings-note">
          No matching voices found on this device.
        </p>
      )}
    </section>
  );
}
