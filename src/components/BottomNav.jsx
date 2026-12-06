import { Home, History, Settings } from "lucide-react";

export default function BottomNav({ page, setPage }) {
  const items = [
    ["home", Home, "Home"],
    ["history", History, "History"],
    ["settings", Settings, "Settings"]
  ];

  return (
    <nav className="bottom-nav">
      {items.map(([id, Icon, label]) => (
        <button
          key={id}
          className={page === id ? "active" : ""}
          onClick={() => setPage(id)}
        >
          <Icon size={22} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
