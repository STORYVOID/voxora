import { Volume2, Settings } from "lucide-react";

export default function Header({ onSettings }) {
  return (
    <header className="topbar">
      <div className="brand">
        <Volume2 size={25} />
        <span>VOXORA</span>
      </div>

      <button onClick={onSettings}>
        <Settings size={25} />
      </button>
    </header>
  );
}
