
import { Volume2, Settings } from "lucide-react";

export default function Header({ onSettings }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-icon">
          <Volume2 size={23} />
        </span>

        <span>
          VOXORA<span className="brand-dot">.</span>
        </span>
      </div>

      <button
        className="icon-button"
        onClick={onSettings}
        aria-label="Open Settings"
      >
        <Settings size={21} />
      </button>
    </header>
  );
}
