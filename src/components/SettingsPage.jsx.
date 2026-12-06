
import { ArrowLeft, Volume2, ShieldCheck, Info } from "lucide-react";

export default function SettingsPage({ setPage }) {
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
        <span className="eyebrow">PREFERENCES</span>
        <h1>App <span>Settings</span></h1>
        <p>Manage your VOXORA app information.</p>
      </section>

      <div className="settings-card">
        <Volume2 size={23} />
        <h3>VOXORA</h3>
        <small>Version 1.0.0</small>
      </div>

      <div className="settings-card">
        <ShieldCheck size={23} />
        <h3>Privacy</h3>
        <p className="settings-note">
          Your text and voice activity is stored locally
          on this device.
        </p>
      </div>

      <div className="settings-card">
        <Info size={23} />
        <h3>About</h3>
        <p className="settings-note">
          VOXORA helps you convert text into voice
          and speech into text.
        </p>
      </div>
    </main>
  );
}
