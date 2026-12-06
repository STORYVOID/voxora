
import { Home, History, Settings } from "lucide-react";

export default function BottomNav({ page, setPage }) {
  const items = [
    { id: "home", label: "Home", Icon: Home },
    { id: "history", label: "History", Icon: History },
    { id: "settings", label: "Settings", Icon: Settings }
  ];

  return (
    <nav className="bottom-nav">
      {items.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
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
