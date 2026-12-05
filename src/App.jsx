
import React, { useState, useEffect } from 'react';
import {
  Mic, Volume2, Copy, Download, Share2,
  History, Settings, ArrowLeft, Play, Square,
  Trash2, Sparkles
} from 'lucide-react';

export default function App() {
  const [page, setPage] = useState('home');
  const [mode, setMode] = useState('tts');
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [language, setLanguage] = useState('hi-IN');
  const [voice, setVoice] = useState(null);
  const [voices, setVoices] = useState([]);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('voxora_history') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis?.getVoices() || []);
    };
    loadVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
  }, []);

  useEffect(() => {
    localStorage.setItem('voxora_history', JSON.stringify(history));
  }, [history]);

  const saveHistory = (value, type) => {
    if (!value.trim()) return;
    setHistory(old => [
      { id: Date.now(), text: value, type, date: new Date().toLocaleString() },
      ...old
    ].slice(0, 50));
  };

  const speak = () => {
    if (!text.trim()) return alert('Please enter some text first.');
    if (!window.speechSynthesis) return alert('Speech is not supported in this browser.');

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    if (voice !== null && voices[voice]) utterance.voice = voices[voice];
    utterance.rate = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    saveHistory(text, 'Text to Voice');
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return alert('Voice recognition is not supported in this browser. Try Chrome.');
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = event => {
      let finalText = '';
      let interimText = '';
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript + ' ';
        else interimText += event.results[i][0].transcript;
      }
      setResult(old => (old.split('|LIVE|')[0] || '') + finalText + '|LIVE|' + interimText);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    window.voxoraRecognition = recognition;
    setResult('');
    setListening(true);
    recognition.start();
  };

  const stopListening = () => {
    window.voxoraRecognition?.stop();
    setListening(false);
    setResult(old => {
      const clean = old.replace('|LIVE|', '').trim();
      saveHistory(clean, 'Voice to Text');
      return clean;
    });
  };

  const copyText = async value => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      alert('Text copied!');
    } catch {
      alert('Copy is not available in this browser.');
    }
  };

  const downloadText = value => {
    if (!value) return;
    const file = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'voxora-text.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareText = async value => {
    if (!value) return;
    if (navigator.share) {
      try { await navigator.share({ text: value }); } catch {}
    } else {
      copyText(value);
    }
  };

  const cleanResult = result.replace('|LIVE|', '').trim();
  const liveText = result.includes('|LIVE|') ? result.split('|LIVE|')[1] : '';

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')}>
          <span className="brand-icon"><Volume2 size={22}/></span>
          VOXORA<span className="brand-dot">.</span>
        </button>
        <button className="icon-button" onClick={() => setPage('settings')}>
          <Settings size={21}/>
        </button>
      </header>

      {page === 'home' && (
        <main>
          <section className="ad-space">
            <Sparkles size={17}/>
            <span>YOUR PERSONAL AD SPACE</span>
          </section>
          <section className="welcome">
            <span className="eyebrow">YOUR VOICE. YOUR WORDS.</span>
            <h1>What would you<br/>like to <span>create?</span></h1>
            <p>Turn your words into voice, or voice into words.</p>
          </section>
          <section className="mode-grid">
            <button className="mode-card" onClick={() => {setMode('tts');setPage('editor');}}>
              <span className="mode-icon"><Volume2 size={28}/></span>
              <strong>Text to Voice</strong>
              <small>Write & listen</small>
              <span className="mode-arrow">→</span>
            </button>
            <button className="mode-card" onClick={() => {setMode('stt');setPage('editor');}}>
              <span className="mode-icon"><Mic size={28}/></span>
              <strong>Voice to Text</strong>
              <small>Speak & convert</small>
              <span className="mode-arrow">→</span>
            </button>
          </section>
          <button className="history-link" onClick={() => setPage('history')}>
            <History size={19}/> Recent activity <span>View all →</span>
          </button>
          <p className="tagline">MADE FOR YOUR VOICE</p>
        </main>
      )}

      {page === 'editor' && (
        <main>
          <button className="back-button" onClick={() => {stopSpeaking();setPage('home');}}>
            <ArrowLeft size={18}/> Back
          </button>
          <div className="page-heading">
            <span className="eyebrow">{mode === 'tts' ? 'SPEECH GENERATOR' : 'LIVE TRANSCRIPTION'}</span>
            <h1>{mode === 'tts' ? 'Text to Voice' : 'Voice to Text'}</h1>
            <p>{mode === 'tts' ? 'Type anything and listen to it.' : 'Speak naturally and get instant text.'}</p>
          </div>

          <label className="field-label">LANGUAGE</label>
          <select className="language-select" value={language} onChange={e => setLanguage(e.target.value)}>
            <option value="hi-IN">Hindi</option>
            <option value="en-IN">English (India)</option>
            <option value="en-US">English (US)</option>
          </select>

          {mode === 'tts' ? (
            <>
              <label className="field-label">YOUR TEXT</label>
              <textarea className="text-area" value={text} onChange={e => setText(e.target.value)} placeholder="Write something you want to hear..." />
              <label className="field-label">VOICE</label>
              <select className="language-select" value={voice ?? ''} onChange={e => setVoice(e.target.value === '' ? null : Number(e.target.value))}>
                <option value="">Default device voice</option>
                {voices.filter(v => v.lang.toLowerCase().startsWith(language.slice(0,2).toLowerCase())).map(v => (
                  <option key={v.name} value={voices.indexOf(v)}>{v.name}</option>
                ))}
              </select>
              <button className="primary-button" onClick={speaking ? stopSpeaking : speak}>
                {speaking ? <Square size={19}/> : <Play size={19}/>}
                {speaking ? 'Stop Voice' : 'Play Voice'}
              </button>
            </>
          ) : (
            <>
              <div className="mic-panel">
                <div className={`mic-orb ${listening ? 'active' : ''}`}>
                  <Mic size={36}/>
                </div>
                <strong>{listening ? 'Listening...' : 'Ready to listen'}</strong>
                <small>{listening ? 'Speak clearly into your microphone' : 'Tap the button below to start'}</small>
                <button className="primary-button" onClick={listening ? stopListening : startListening}>
                  {listening ? <Square size={19}/> : <Mic size={19}/>}
                  {listening ? 'Stop Listening' : 'Start Speaking'}
                </button>
              </div>
              <label className="field-label">CONVERTED TEXT</label>
              <div className="result-box">
                {cleanResult || <span className="placeholder">Your words will appear here...</span>}
                {liveText && <span className="live-text">{liveText}</span>}
              </div>
              <div className="action-row">
                <button onClick={() => copyText(cleanResult)}><Copy size={17}/> Copy</button>
                <button onClick={() => downloadText(cleanResult)}><Download size={17}/> Save</button>
                <button onClick={() => shareText(cleanResult)}><Share2 size={17}/> Share</button>
              </div>
            </>
          )}
        </main>
      )}

      {page === 'history' && (
        <main>
          <button className="back-button" onClick={() => setPage('home')}><ArrowLeft size={18}/> Back</button>
          <div className="page-heading"><h1>History</h1><p>Your recent conversions.</p></div>
          {history.length === 0 ? <div className="empty-state"><History size={35}/><p>No history yet.</p></div> :
            history.map(item => (
              <article className="history-item" key={item.id}>
                <small>{item.type} · {item.date}</small>
                <p>{item.text}</p>
                <button onClick={() => copyText(item.text)}><Copy size={16}/> Copy</button>
              </article>
            ))
          }
          {history.length > 0 && <button className="clear-button" onClick={() => {if(window.confirm('Clear all history?'))setHistory([]);}}><Trash2 size={17}/> Clear history</button>}
        </main>
      )}

      {page === 'settings' && (
        <main>
          <button className="back-button" onClick={() => setPage('home')}><ArrowLeft size={18}/> Back</button>
          <div className="page-heading"><h1>Settings</h1><p>VOXORA preferences</p></div>
          <div className="settings-card"><strong>VOXORA</strong><p>Version 1.0.0</p><small>Your Voice. Your Words.</small></div>
          <p className="settings-note">Voice features use the speech services available on your device and browser. Available voices and recognition support may vary.</p>
        </main>
      )}

      <footer>VOXORA <span>•</span> YOUR VOICE. YOUR WORDS.</footer>
    </div>
  );
          }
          
