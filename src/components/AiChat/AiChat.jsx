// "WebPoint AI" — floating chat assistant shown on the public pages.
// Answers come from the backend (/api/assistant/chat), streamed in as plain text.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiSend, FiX, FiRotateCcw, FiMessageCircle } from 'react-icons/fi';
import { API_BASE_URL } from '../../screen/services/api';
import Robot from './Robot';
import './AiChat.css';

const STORE = 'wp-ai-chat';
const MAX_CHARS = 1000;
const WHATSAPP = 'https://wa.me/94707312180';
const WELCOME = {
  role: 'assistant',
  content: "Hi! I'm **WebPoint AI** 👋 Ask me about our websites, POS systems, prices or free trials.\n\nTell me about your business and I'll suggest the best package for you.",
  welcome: true,
};
const CHIPS = [
  'What services do you offer?',
  'I need a POS for my shop',
  'How much does a website cost?',
  'Do you have a free trial?',
];

// ---- tiny, safe markdown: **bold**, [text](link), "- " lists, line breaks ----
function inline(text, onLink, keyBase) {
  const out = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s)]+)/g;
  let last = 0; let m; let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[1]) out.push(<strong key={k}>{m[1]}</strong>);
    else {
      const href = m[3] || m[4];
      const label = m[2] || m[4];
      const internal = href.startsWith('/') && !href.startsWith('//');
      const safe = internal || /^https?:\/\//.test(href) || /^mailto:|^tel:/.test(href);
      if (!safe) out.push(label);
      else if (internal) out.push(<a key={k} href={href} onClick={(e) => { e.preventDefault(); onLink(href); }}>{label}</a>);
      else out.push(<a key={k} href={href} target="_blank" rel="noopener noreferrer">{label}</a>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function Markdown({ text, onLink }) {
  const blocks = [];
  let list = null;
  text.split('\n').forEach((line, n) => {
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (item) {
      if (!list) { list = []; blocks.push(<ul key={`u${n}`}>{list}</ul>); }
      list.push(<li key={n}>{inline(item[1], onLink, n)}</li>);
      return;
    }
    list = null;
    if (!line.trim()) { blocks.push(<span key={n} className="aic-gap" />); return; }
    blocks.push(<p key={n}>{inline(line.replace(/^#+\s*/, ''), onLink, n)}</p>);
  });
  return blocks;
}

function Orb({ small, thinking }) {
  return (
    <span className={`aic-orb${small ? ' aic-orb--sm' : ''}${thinking ? ' is-thinking' : ''}`} aria-hidden="true">
      <Robot head={small} />
    </span>
  );
}

// "Hello!" with each letter popping in, then gently waving
function HelloWord() {
  return (
    <b className="aic-hw" aria-label="Hello!">
      {'Hello!'.split('').map((c, i) => <i key={i} style={{ '--i': i }} aria-hidden="true">{c}</i>)}
    </b>
  );
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function AiChat() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // Game-style entrance: on the home page, once per visit
  const [intro, setIntro] = useState(() => {
    try { return (pathname === '/' || pathname === '/home') && !sessionStorage.getItem(`${STORE}-intro`) && !reducedMotion(); } catch { return false; }
  });
  const [hello, setHello] = useState(false);
  const rootRef = useRef(null);
  const [msgs, setMsgs] = useState(() => {
    try { const s = JSON.parse(sessionStorage.getItem(STORE)); if (Array.isArray(s) && s.length) return s; } catch { /* ignore */ }
    return [WELCOME];
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const abortRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ } }, [msgs]);

  // Entrance: fly in, land, power on, wave and say hello
  useEffect(() => {
    if (!intro) return undefined;
    sessionStorage.setItem(`${STORE}-intro`, '1');
    sessionStorage.setItem(`${STORE}-teased`, '1');
    const t1 = setTimeout(() => setHello(true), 2300);
    const t2 = setTimeout(() => setIntro(false), 4200);
    const t3 = setTimeout(() => setHello(false), 11000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [intro]);

  // Other pages: a small greeting bubble once per visit
  useEffect(() => {
    if (intro || sessionStorage.getItem(`${STORE}-teased`)) return undefined;
    const t = setTimeout(() => { setHello(true); sessionStorage.setItem(`${STORE}-teased`, '1'); }, 3500);
    const h = setTimeout(() => setHello(false), 12000);
    return () => { clearTimeout(t); clearTimeout(h); };
  }, [intro]);

  // The robot's eyes follow the mouse
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const root = rootRef.current;
        const btn = root?.querySelector('.aic-launch');
        if (!btn) return;
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.max(1, Math.hypot(dx, dy));
        const k = Math.min(1, d / 260);
        root.style.setProperty('--ex', ((dx / d) * 3.2 * k).toFixed(2));
        root.style.setProperty('--ey', ((dy / d) * 2.4 * k).toFixed(2));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = msgs.length === 1 && msgs[0].welcome ? 0 : el.scrollHeight;
  }, [msgs, open]);

  useEffect(() => {
    if (!open) return undefined;
    setHello(false);
    const f = setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(f); window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const onLink = useCallback((href) => {
    navigate(href);
    if (window.innerWidth < 640) setOpen(false);
  }, [navigate]);

  const send = useCallback(async (raw) => {
    const text = (raw ?? input).trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    setInput('');
    const history = [...msgs.filter((m) => !m.welcome && !m.error), { role: 'user', content: text }];
    setMsgs((m) => [...m, { role: 'user', content: text }, { role: 'assistant', content: '', pending: true }]);
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const update = (fn) => setMsgs((m) => { const c = [...m]; c[c.length - 1] = fn(c[c.length - 1]); return c; });
    try {
      const res = await fetch(`${API_BASE_URL}/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.message || 'Something went wrong. Please try again.');
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const now = acc;
        update((last) => ({ ...last, content: now }));
      }
      acc += dec.decode();
      update((last) => ({ role: 'assistant', content: acc.trim() || 'Sorry, I have no answer for that. Please WhatsApp 070 731 2180.' }));
    } catch (e) {
      if (e.name === 'AbortError') { update((last) => ({ role: 'assistant', content: last.content || '…', stopped: true })); return; }
      const msg = /Failed to fetch|NetworkError/i.test(e.message) ? "I can't reach the server right now. Please check your connection, or WhatsApp us on 070 731 2180." : e.message;
      update(() => ({ role: 'assistant', content: msg, error: true }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }, [busy, input, msgs]);

  const reset = () => { abortRef.current?.abort(); setMsgs([WELCOME]); setInput(''); inputRef.current?.focus(); };
  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } };
  const onlyWelcome = msgs.length === 1 && msgs[0].welcome;

  return (
    <div ref={rootRef} className={`aic${open ? ' is-open' : ''}${intro ? ' is-intro' : ''}${busy ? ' is-busy' : ''}`}>
      {open && (
        <section className="aic-panel" role="dialog" aria-label="WebPoint AI chat">
          <header className="aic-head">
            <Orb small thinking={busy} />
            <div className="aic-title">
              <strong>WebPoint AI</strong>
              <span><i className="aic-live" /> Online · Here to help 24/7</span>
            </div>
            <button type="button" className="aic-icon" onClick={reset} aria-label="New chat" title="New chat"><FiRotateCcw /></button>
            <button type="button" className="aic-icon" onClick={() => setOpen(false)} aria-label="Close chat" title="Close"><FiX /></button>
          </header>

          <div className="aic-list" ref={listRef} aria-live="polite">
            {onlyWelcome && (
              <div className="aic-greet" aria-hidden="true">
                <div className="aic-greet-bubble"><HelloWord /></div>
                <span className="aic-orb aic-greet-bot"><Robot /></span>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`aic-msg aic-msg--${m.role}${m.error ? ' is-error' : ''}`}>
                {m.role === 'assistant' && <Orb small />}
                <div className="aic-bubble">
                  {m.pending && !m.content
                    ? <span className="aic-dots" aria-label="Typing"><i /><i /><i /></span>
                    : m.role === 'assistant' ? <Markdown text={m.content} onLink={onLink} /> : m.content}
                  {m.pending && m.content && <span className="aic-caret" />}
                </div>
              </div>
            ))}
            {onlyWelcome && (
              <div className="aic-chips">
                {CHIPS.map((c) => <button key={c} type="button" onClick={() => send(c)}>{c}</button>)}
              </div>
            )}
          </div>

          <form className="aic-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_CHARS}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask me anything about WebPoint…"
              aria-label="Your message"
            />
            <button type="submit" className="aic-send" disabled={busy || !input.trim()} aria-label="Send"><FiSend /></button>
          </form>
          <p className="aic-foot">
            AI answers can make mistakes. Need a person? <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </p>
        </section>
      )}

      {hello && !open && (
        <div className="aic-hello">
          <button type="button" className="aic-hello-open" onClick={() => setOpen(true)}>
            <HelloWord />
            <span>I'm WebPoint AI. Ask me about prices, systems or anything WebPoint.</span>
            <small>Prices · Systems · Free trials</small>
          </button>
          <button type="button" className="aic-teaser-x" onClick={() => setHello(false)} aria-label="Dismiss"><FiX /></button>
        </div>
      )}

      <button
        type="button"
        className="aic-launch"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close WebPoint AI chat' : 'Chat with WebPoint AI'}
        aria-expanded={open}
      >
        <span className="aic-pulse" /><span className="aic-pulse aic-pulse--2" />
        {intro && (
          <span className="aic-fx" aria-hidden="true">
            <span className="aic-trail" />
            <span className="aic-shock" /><span className="aic-shock aic-shock--2" />
            {Array.from({ length: 10 }, (_, i) => <i key={i} className="aic-spark" style={{ '--a': `${i * 36}deg`, '--d': `${(i % 3) * 0.04}s` }} />)}
          </span>
        )}
        {open ? <span className="aic-launch-x"><FiX /></span> : <Orb />}
        {!open && <span className="aic-badge"><FiMessageCircle /> AI</span>}
      </button>
    </div>
  );
}
