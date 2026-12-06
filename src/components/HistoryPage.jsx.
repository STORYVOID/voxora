
import { ArrowLeft, Copy, Trash2 } from "lucide-react";

export default function HistoryPage({
  history,
  setPage,
  copyHistory,
  clearHistory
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
        <span className="eyebrow">YOUR ACTIVITY</span>
        <h1>Recent <span>History</span></h1>
        <p>Your saved voice and text activity.</p>
      </section>

      {history.length === 0 ? (
        <div className="empty-state">
          <p>No activity yet.</p>
          <small>Your activity will appear here.</small>
        </div>
      ) : (
        <>
          {history.map((item) => (
            <article className="history-item" key={item.id}>
              <small>
                {item.type === "tts" ? "TEXT TO VOICE" : "VOICE TO TEXT"}
              </small>

              <p>{item.text}</p>

              <button
                className="primary-button"
                onClick={() => copyHistory(item.text)}
              >
                <Copy size={16} />
                Copy
              </button>
            </article>
          ))}

          <button
            className="clear-button"
            onClick={clearHistory}
          >
            <Trash2 size={17} />
            Clear History
          </button>
        </>
      )}
    </main>
  );
}
