import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IoAttach, IoSend, IoImageOutline, IoDocumentOutline, IoClose, IoCheckmark, IoCheckmarkDone, IoTimeOutline,
  IoCloudUploadOutline, IoAlertCircleOutline, IoChatbubblesOutline, IoLayersOutline, IoReceiptOutline, IoBugOutline, IoSparklesOutline,
} from 'react-icons/io5';
import { chatAPI } from '../../services/api';
import { useAuth } from '../../../context/AuthContext';
import Attachments, { fmtSize } from '../../../components/glass/Attachments';
import UserAvatar from '../../../components/glass/UserAvatar';
import './SupportChat.css';

const POLL_MS = 3000;
const MAX_FILES = 5;
const MAX_SIZE = 15 * 1024 * 1024;
const OK_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip', 'rar', 'fig', 'psd', 'ai', 'sketch'];
const ext = (n) => n.split('.').pop().toLowerCase();

const STARTERS = [
  { icon: <IoLayersOutline />, text: 'I have a question about my project' },
  { icon: <IoReceiptOutline />, text: 'I need help with an invoice or payment' },
  { icon: <IoSparklesOutline />, text: 'I’d like to request a new feature' },
  { icon: <IoBugOutline />, text: 'I want to report a problem' },
];

const fmtTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const fmtDay = (d) => {
  const t = new Date(d); const now = new Date(); const y = new Date(now); y.setDate(now.getDate() - 1);
  if (t.toDateString() === now.toDateString()) return 'Today';
  if (t.toDateString() === y.toDateString()) return 'Yesterday';
  return t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
};

/** Customer ↔ WebPoint support chat with images and files. */
export default function SupportChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState([]);           // [{ file, url }]
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const since = useRef(new Date().toISOString());
  const listRef = useRef(null);
  const taRef = useRef(null);
  const fileRef = useRef(null);
  const dragDepth = useRef(0);

  const scrollDown = (smooth = true) => requestAnimationFrame(() => {
    const el = listRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  });

  useEffect(() => {
    chatAPI.getMessages()
      .then((r) => { setMessages(r.data.messages || []); since.current = r.data.serverTime || since.current; scrollDown(false); })
      .catch(() => setError('Could not load your messages. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  const poll = useCallback(async () => {
    try {
      const r = await chatAPI.poll(since.current);
      since.current = r.data.serverTime || since.current;
      if (r.data.messages?.length) {
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => m._id));
          const fresh = r.data.messages.filter((m) => !ids.has(m._id));
          if (fresh.length) scrollDown();
          return fresh.length ? [...prev, ...fresh] : prev;
        });
      }
    } catch { /* keep polling */ }
  }, []);
  useEffect(() => {
    if (loading) return undefined;
    const t = setInterval(() => { if (!document.hidden) poll(); }, POLL_MS);
    return () => clearInterval(t);
  }, [loading, poll]);

  // Grow the text box with its content
  useEffect(() => {
    const ta = taRef.current; if (!ta) return;
    ta.style.height = 'auto'; ta.style.height = `${Math.min(ta.scrollHeight + 2, 140)}px`;
    ta.style.overflowY = ta.scrollHeight > 140 ? 'auto' : 'hidden';
  }, [input]);

  // Free preview URLs
  useEffect(() => () => files.forEach((f) => f.url && URL.revokeObjectURL(f.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = (list) => {
    setError('');
    const incoming = [...list];
    const bad = incoming.find((f) => !OK_EXT.includes(ext(f.name)));
    if (bad) { setError(`“${bad.name}” can’t be sent. Use images, PDF, Office, text or zip files.`); return; }
    const big = incoming.find((f) => f.size > MAX_SIZE);
    if (big) { setError(`“${big.name}” is larger than 15 MB.`); return; }
    setFiles((cur) => {
      const room = MAX_FILES - cur.length;
      if (incoming.length > room) setError(`You can send up to ${MAX_FILES} files at once.`);
      return [...cur, ...incoming.slice(0, Math.max(0, room)).map((file) => ({ file, url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null }))];
    });
    taRef.current?.focus();
  };
  const removeFile = (i) => setFiles((cur) => { if (cur[i]?.url) URL.revokeObjectURL(cur[i].url); return cur.filter((_, j) => j !== i); });

  const send = async (preset) => {
    const text = (preset ?? input).trim();
    if ((!text && !files.length) || sending) return;
    const outgoing = files;
    const temp = {
      _id: `tmp-${Date.now()}`, content: text, senderType: 'user', createdAt: new Date().toISOString(), _temp: true,
      _local: outgoing.map((f) => ({ name: f.file.name, size: f.file.size, url: f.url })),
    };
    setMessages((m) => [...m, temp]); setInput(''); setFiles([]); setError(''); setSending(true); scrollDown();
    try {
      const r = await chatAPI.sendMessage(text, outgoing.map((f) => f.file));
      setMessages((m) => m.map((x) => (x._id === temp._id ? r.data.message : x)));
      outgoing.forEach((f) => f.url && URL.revokeObjectURL(f.url));
    } catch (e) {
      setMessages((m) => m.filter((x) => x._id !== temp._id));
      setInput(text); setFiles(outgoing);
      setError(e.response?.data?.message || 'Your message could not be sent. Please try again.');
    } finally {
      setSending(false); taRef.current?.focus();
    }
  };

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  // Group by day, then mark runs of messages from the same side
  const days = useMemo(() => {
    const out = [];
    messages.forEach((m, i) => {
      const day = new Date(m.createdAt).toDateString();
      if (!out.length || out[out.length - 1].day !== day) out.push({ day, at: m.createdAt, list: [] });
      const prev = messages[i - 1]; const next = messages[i + 1];
      const near = (a, b) => a && b && a.senderType === b.senderType && Math.abs(new Date(a.createdAt) - new Date(b.createdAt)) < 5 * 60000 && new Date(a.createdAt).toDateString() === new Date(b.createdAt).toDateString();
      out[out.length - 1].list.push({ ...m, _first: !near(prev, m), _last: !near(m, next) });
    });
    return out;
  }, [messages]);

  const canSend = (input.trim() || files.length) && !sending && !loading;

  return (
    <div className={`sc ${drag ? 'is-drag' : ''}`}
      onDragEnter={(e) => { if (e.dataTransfer.types.includes('Files')) { dragDepth.current += 1; setDrag(true); } }}
      onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDrag(false); }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); dragDepth.current = 0; setDrag(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}>

      <header className="sc-head">
        <span className="sc-brand">W<i /></span>
        <div className="sc-head-txt">
          <h2>WebPoint Support</h2>
          <p><span className="sc-dot" /> Online · we usually reply within a few hours</p>
        </div>
      </header>

      <div className="sc-list" ref={listRef} aria-live="polite">
        {loading ? (
          <div className="sc-center"><span className="sc-spin" /> Loading your conversation…</div>
        ) : messages.length === 0 ? (
          <div className="sc-welcome">
            <span className="sc-welcome-ic"><IoChatbubblesOutline /></span>
            <h3>How can we help?</h3>
            <p>Ask us anything about your projects, systems or payments. You can also send screenshots and documents.</p>
            <div className="sc-starters">
              {STARTERS.map((s) => (
                <button key={s.text} type="button" onClick={() => { setInput(s.text); taRef.current?.focus(); }}>{s.icon}<span>{s.text}</span></button>
              ))}
            </div>
          </div>
        ) : days.map((d) => (
          <section key={d.day} className="sc-day">
            <div className="sc-day-label"><span>{fmtDay(d.at)}</span></div>
            {d.list.map((m) => {
              const me = m.senderType === 'user';
              return (
                <div key={m._id} className={`sc-row ${me ? 'is-me' : 'is-them'} ${m._first ? 'is-first' : ''} ${m._last ? 'is-last' : ''}`}>
                  {!me && <span className="sc-av">{m._last ? 'W' : ''}</span>}
                  <div className={`sc-bubble ${m._temp ? 'is-temp' : ''} ${!m.content ? 'is-media' : ''}`}>
                    {m._local?.length > 0 && (
                      <div className="sc-local">
                        {m._local.map((f, k) => (f.url
                          ? <img key={k} src={f.url} alt={f.name} />
                          : <span key={k} className="sc-local-file"><IoDocumentOutline />{f.name}</span>))}
                      </div>
                    )}
                    {m.attachments?.length > 0 && <Attachments compact attachments={m.attachments} urlFor={(a) => chatAPI.filePath(m._id, a._id)} />}
                    {m.content && <p>{m.content}</p>}
                    <span className="sc-meta">
                      {fmtTime(m.createdAt)}
                      {me && (m._temp ? <IoTimeOutline aria-label="Sending" /> : m.isRead ? <IoCheckmarkDone className="is-read" aria-label="Seen" /> : <IoCheckmark aria-label="Sent" />)}
                    </span>
                  </div>
                  {me && <UserAvatar user={user} className={`sc-av sc-av--me ${m._last ? '' : 'is-hidden'}`} />}
                </div>
              );
            })}
          </section>
        ))}
      </div>

      <footer className="sc-compose">
        {error && <div className="sc-error" role="alert"><IoAlertCircleOutline /><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Dismiss"><IoClose /></button></div>}
        {files.length > 0 && (
          <div className="sc-pending">
            {files.map((f, i) => (
              <div key={`${f.file.name}-${i}`} className={`sc-pend ${f.url ? 'is-img' : ''}`}>
                {f.url ? <img src={f.url} alt="" /> : <span className="sc-pend-ic">{['pdf'].includes(ext(f.file.name)) ? 'PDF' : ext(f.file.name).toUpperCase().slice(0, 4)}</span>}
                <span className="sc-pend-txt"><b>{f.file.name}</b><small>{fmtSize(f.file.size)}</small></span>
                <button type="button" onClick={() => removeFile(i)} aria-label={`Remove ${f.file.name}`}><IoClose /></button>
              </div>
            ))}
          </div>
        )}
        <div className="sc-bar">
          <button type="button" className="sc-tool" onClick={() => fileRef.current?.click()} disabled={loading || files.length >= MAX_FILES} title="Attach images or files" aria-label="Attach images or files"><IoAttach /></button>
          <button type="button" className="sc-tool sc-tool--img" onClick={() => { fileRef.current.accept = 'image/*'; fileRef.current.click(); fileRef.current.accept = ''; }} disabled={loading || files.length >= MAX_FILES} title="Send a photo" aria-label="Send a photo"><IoImageOutline /></button>
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          <textarea ref={taRef} className="sc-input" rows={1} value={input} maxLength={2000} disabled={loading}
            onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
            onPaste={(e) => { const pasted = [...e.clipboardData.files]; if (pasted.length) { e.preventDefault(); addFiles(pasted); } }}
            placeholder={files.length ? 'Add a message (optional)…' : 'Write a message…'} aria-label="Message" />
          <button type="button" className={`sc-send ${canSend ? 'is-ready' : ''}`} onClick={() => send()} disabled={!canSend} aria-label="Send">
            {sending ? <span className="sc-spin sc-spin--sm" /> : <IoSend />}
          </button>
        </div>
        <p className="sc-hint"><span>Enter to send · Shift+Enter for a new line</span><span>Drop or paste files · up to {MAX_FILES}, 15 MB each</span></p>
      </footer>

      {drag && (
        <div className="sc-drop"><IoCloudUploadOutline /><b>Drop files to attach</b><span>Images, PDF, Office, text or zip · up to 15 MB each</span></div>
      )}
    </div>
  );
}
