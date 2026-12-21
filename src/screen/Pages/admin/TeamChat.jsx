import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IoAdd, IoSend, IoAttach, IoSearchOutline, IoPeopleOutline, IoPersonOutline, IoClose, IoArrowBack,
  IoInformationCircleOutline, IoExitOutline, IoCreateOutline, IoChatbubblesOutline, IoCheckmark,
} from 'react-icons/io5';
import { teamChatAPI, assetUrl } from '../../services/api';
import Attachments, { PendingFiles } from '../../../components/glass/Attachments';
import './TeamChat.css';

const MAX_FILES = 5;
const ROLE_COLORS = { 'project-manager': '#0a84ff', supervisor: '#ff9f0a', developer: '#30d158', designer: '#bf5af2' };
const colorOf = (p) => (p?.type === 'admin' ? '#ff375f' : ROLE_COLORS[p?.role] || '#5e5ce6');
const initials = (name = '?') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const roleText = (p) => (p?.type === 'admin' ? 'Admin' : p?.jobTitle || (p?.role || 'Staff').replace(/-/g, ' '));
const timeShort = (d) => {
  if (!d) return '';
  const t = new Date(d); const now = new Date();
  return t.toDateString() === now.toDateString()
    ? t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : t.toLocaleDateString([], { day: 'numeric', month: 'short' });
};
const dayLabel = (d) => {
  const t = new Date(d); const now = new Date(); const y = new Date(now); y.setDate(now.getDate() - 1);
  if (t.toDateString() === now.toDateString()) return 'Today';
  if (t.toDateString() === y.toDateString()) return 'Yesterday';
  return t.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
};

function Avatar({ person, group, size = 36 }) {
  if (group) return <span className="tc-av tc-av--group" style={{ width: size, height: size }}><IoPeopleOutline /></span>;
  if (person?.avatar) return <span className="tc-av tc-av--img" style={{ width: size, height: size }}><img src={assetUrl(person.avatar)} alt="" /></span>;
  return <span className="tc-av" style={{ width: size, height: size, '--ac': colorOf(person) }}>{initials(person?.name)}</span>;
}

/** Internal chat for admins and staff: direct messages and groups, with images and files. */
export default function TeamChat({ me, onUnread }) {
  const myId = String(me?._id || me?.id || '');
  const [convs, setConvs] = useState(null);
  const [people, setPeople] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [picker, setPicker] = useState(null);       // null | 'direct' | 'group'
  const [info, setInfo] = useState(false);
  const listRef = useRef(null);
  const fileRef = useRef(null);
  const lastAt = useRef(null);

  const active = convs?.find((c) => String(c._id) === String(activeId));
  const others = (c) => (c?.members || []).filter((m) => String(m._id) !== myId);
  const titleOf = (c) => (c?.type === 'group' ? c.name : others(c)[0]?.name || 'Conversation');

  const loadConvs = useCallback(() => teamChatAPI.conversations().then((r) => {
    setConvs(r.data.conversations);
    onUnread?.(r.data.conversations.filter((c) => c.unread > 0 && String(c._id) !== String(activeId)).length);
  }).catch(() => setConvs((c) => c || [])), [activeId, onUnread]);

  useEffect(() => { loadConvs(); teamChatAPI.people().then((r) => setPeople(r.data.people)).catch(() => {}); }, []); // eslint-disable-line
  useEffect(() => { const t = setInterval(loadConvs, 15000); return () => clearInterval(t); }, [loadConvs]);

  const scrollDown = () => requestAnimationFrame(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; });

  // Open a conversation
  useEffect(() => {
    if (!activeId) return undefined;
    let on = true;
    setMsgs([]); setInfo(false); lastAt.current = null;
    teamChatAPI.messages(activeId).then((r) => {
      if (!on) return;
      setMsgs(r.data.messages); setHasMore(r.data.hasMore);
      lastAt.current = r.data.messages.at(-1)?.createdAt || null;
      scrollDown();
      teamChatAPI.read(activeId).then(loadConvs).catch(() => {});
    });
    // Poll for new messages
    const t = setInterval(() => {
      teamChatAPI.messages(activeId, lastAt.current ? { after: lastAt.current } : undefined).then((r) => {
        if (!on || !r.data.messages.length) return;
        const box = listRef.current;
        const atBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
        setMsgs((m) => {
          const seen = new Set(m.map((x) => x._id));
          return lastAt.current ? [...m, ...r.data.messages.filter((x) => !seen.has(x._id))] : r.data.messages;
        });
        lastAt.current = r.data.messages.at(-1).createdAt;
        if (atBottom) scrollDown();
        teamChatAPI.read(activeId).catch(() => {});
      }).catch(() => {});
    }, 4000);
    return () => { on = false; clearInterval(t); };
  }, [activeId]); // eslint-disable-line

  const loadOlder = async () => {
    const box = listRef.current; const h = box?.scrollHeight || 0;
    const r = await teamChatAPI.messages(activeId, { before: msgs[0]?.createdAt });
    setMsgs((m) => [...r.data.messages, ...m]); setHasMore(r.data.hasMore);
    requestAnimationFrame(() => { if (box) box.scrollTop = box.scrollHeight - h; });
  };

  const addFiles = (list) => {
    if (!list.length) return;
    setErr('');
    setFiles((f) => {
      if (f.length + list.length > MAX_FILES) setErr(`You can attach up to ${MAX_FILES} files per message.`);
      return [...f, ...list].slice(0, MAX_FILES);
    });
  };

  const send = async (e) => {
    e?.preventDefault();
    if (sending || (!text.trim() && !files.length)) return;
    setSending(true); setErr('');
    const fd = new FormData();
    fd.append('text', text.trim());
    files.forEach((f) => fd.append('files', f));
    try {
      const r = await teamChatAPI.send(activeId, fd);
      setMsgs((m) => [...m, r.data.message]);
      lastAt.current = r.data.message.createdAt;
      setText(''); setFiles([]); scrollDown(); loadConvs();
    } catch (ex) { setErr(ex.response?.data?.message || 'Message not sent.'); }
    setSending(false);
  };

  const start = async (payload) => {
    try {
      const r = await teamChatAPI.start(payload);
      setPicker(null);
      await loadConvs();
      setActiveId(r.data.conversation._id);
    } catch (ex) { setErr(ex.response?.data?.message || 'Could not start the chat.'); }
  };

  const filtered = useMemo(() => (convs || []).filter((c) => !q || titleOf(c).toLowerCase().includes(q.toLowerCase())), [convs, q]); // eslint-disable-line

  // Group messages by day
  const rows = [];
  msgs.forEach((m, i) => {
    const prev = msgs[i - 1];
    if (!prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString()) rows.push({ day: dayLabel(m.createdAt), key: `d${m._id}` });
    rows.push({ m, cont: prev && !prev.system && !m.system && String(prev.sender?._id) === String(m.sender?._id) && new Date(m.createdAt) - new Date(prev.createdAt) < 5 * 60000 });
  });

  return (
    <div className={`tc ${activeId ? 'has-active' : ''}`}>
      {/* Conversation list */}
      <aside className="tc-side">
        <div className="tc-side-head">
          <h2>Team chat</h2>
          <button type="button" className="tc-new" onClick={() => setPicker('direct')}><IoAdd /> New chat</button>
        </div>
        <label className="tc-search"><IoSearchOutline /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" /></label>
        <ul className="tc-convs">
          {convs === null && <li className="tc-empty">Loading…</li>}
          {convs && filtered.length === 0 && (
            <li className="tc-empty">{q ? 'No chats match.' : <>No chats yet.<br /><button type="button" className="tc-link" onClick={() => setPicker('direct')}>Start one</button></>}</li>
          )}
          {filtered.map((c) => (
            <li key={c._id}>
              <button type="button" className={`tc-conv ${String(c._id) === String(activeId) ? 'is-on' : ''}`} onClick={() => setActiveId(c._id)}>
                <Avatar person={others(c)[0]} group={c.type === 'group'} />
                <span className="tc-conv-main">
                  <b>{titleOf(c)}</b>
                  <small>{c.lastMessage?.text ? `${String(c.lastMessage.sender) === myId ? 'You: ' : ''}${c.lastMessage.text}` : c.type === 'group' ? `${c.members.length} members` : roleText(others(c)[0])}</small>
                </span>
                <span className="tc-conv-meta">
                  <small>{timeShort(c.lastMessage?.at)}</small>
                  {c.unread > 0 && String(c._id) !== String(activeId) && <i>{c.unread}</i>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Thread */}
      <section className="tc-main">
        {!active ? (
          <div className="tc-placeholder">
            <IoChatbubblesOutline />
            <h3>Talk with your team</h3>
            <p>Only admins and staff can see these chats. Customers never see them.<br />Send messages, images and files to one person or a group.</p>
            <button type="button" className="tc-new" onClick={() => setPicker('direct')}><IoAdd /> New chat</button>
          </div>
        ) : (
          <>
            <header className="tc-thread-head">
              <button type="button" className="tc-icon tc-back" onClick={() => setActiveId(null)} aria-label="Back to chats"><IoArrowBack /></button>
              <Avatar person={others(active)[0]} group={active.type === 'group'} size={38} />
              <div className="tc-thread-title">
                <b>{titleOf(active)}</b>
                <small>{active.type === 'group' ? others(active).map((p) => p.name.split(' ')[0]).join(', ') + ', you' : roleText(others(active)[0])}</small>
              </div>
              {active.type === 'group' && <button type="button" className="tc-icon" onClick={() => setInfo((v) => !v)} aria-label="Group info"><IoInformationCircleOutline /></button>}
            </header>

            <div className="tc-body">
              <div
                className="tc-msgs" ref={listRef}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); addFiles([...e.dataTransfer.files]); }}
              >
                {hasMore && <button type="button" className="tc-older" onClick={loadOlder}>Load earlier messages</button>}
                {msgs.length === 0 && <p className="tc-empty">No messages yet. Say hello 👋</p>}
                {rows.map((r) => (r.day ? <div key={r.key} className="tc-day"><span>{r.day}</span></div> : (() => {
                  const m = r.m;
                  const mine = String(m.sender?._id) === myId;
                  if (m.system) return <div key={m._id} className="tc-system">{mine ? 'You' : m.sender?.name} {m.text}</div>;
                  return (
                    <div key={m._id} className={`tc-msg ${mine ? 'is-mine' : ''} ${r.cont ? 'is-cont' : ''}`}>
                      {!mine && <span className="tc-msg-av">{!r.cont && <Avatar person={m.sender} size={30} />}</span>}
                      <div className="tc-bubble-wrap">
                        {!mine && !r.cont && active.type === 'group' && <span className="tc-sender" style={{ color: colorOf(m.sender) }}>{m.sender?.name}</span>}
                        <div className="tc-bubble">
                          {m.text && <p>{m.text}</p>}
                          <Attachments compact attachments={m.attachments} urlFor={(a) => teamChatAPI.filePath(m._id, a._id)} />
                          <time>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                        </div>
                      </div>
                    </div>
                  );
                })()))}
              </div>
              {info && active.type === 'group' && <GroupInfo conv={active} people={people} myId={myId} onClose={() => setInfo(false)}
                onChanged={loadConvs} onLeft={() => { setActiveId(null); loadConvs(); }} />}
            </div>

            <form className="tc-composer" onSubmit={send}>
              {err && <div className="tc-err">{err}</div>}
              <PendingFiles files={files} onRemove={(i) => setFiles((f) => f.filter((_, j) => j !== i))} />
              <div className="tc-compose-row">
                <button type="button" className="tc-icon" onClick={() => fileRef.current?.click()} aria-label="Attach images or files" title="Attach images or files (up to 5, 15 MB each)"><IoAttach /></button>
                <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles([...e.target.files]); e.target.value = ''; }} />
                <textarea
                  rows={1} value={text} placeholder={`Message ${titleOf(active)}`}
                  onChange={(e) => setText(e.target.value)}
                  onPaste={(e) => { const imgs = [...e.clipboardData.files]; if (imgs.length) { e.preventDefault(); addFiles(imgs); } }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                />
                <button type="submit" className="tc-send" disabled={sending || (!text.trim() && !files.length)} aria-label="Send"><IoSend /></button>
              </div>
            </form>
          </>
        )}
      </section>

      {picker && <NewChat mode={picker} setMode={setPicker} people={people} onStart={start} onClose={() => setPicker(null)} />}
    </div>
  );
}

function NewChat({ mode, setMode, people, onStart, onClose }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState([]);
  const [name, setName] = useState('');
  const list = people.filter((p) => !q || `${p.name} ${p.email} ${roleText(p)}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <div className="tc-modal-bg" onClick={onClose}>
      <div className="tc-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="New chat">
        <header>
          <h3>New chat</h3>
          <button type="button" className="tc-icon" onClick={onClose} aria-label="Close"><IoClose /></button>
        </header>
        <div className="tc-seg">
          <button type="button" className={mode === 'direct' ? 'is-on' : ''} onClick={() => setMode('direct')}><IoPersonOutline /> Direct message</button>
          <button type="button" className={mode === 'group' ? 'is-on' : ''} onClick={() => setMode('group')}><IoPeopleOutline /> New group</button>
        </div>
        {mode === 'group' && <input className="tc-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Group name, e.g. Glass Café build team" maxLength={60} />}
        <label className="tc-search"><IoSearchOutline /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search team members" autoFocus /></label>
        <ul className="tc-people">
          {list.length === 0 && <li className="tc-empty">{people.length ? 'No one matches.' : 'No other team members yet.'}</li>}
          {list.map((p) => (
            <li key={p._id}>
              <button type="button" className={`tc-person ${sel.includes(p._id) ? 'is-on' : ''}`}
                onClick={() => (mode === 'direct' ? onStart({ type: 'direct', user: p._id }) : toggle(p._id))}>
                <Avatar person={p} size={32} />
                <span><b>{p.name}</b><small>{roleText(p)}</small></span>
                {mode === 'group' && <i className="tc-check">{sel.includes(p._id) && <IoCheckmark />}</i>}
              </button>
            </li>
          ))}
        </ul>
        {mode === 'group' && (
          <footer>
            <span>{sel.length} selected</span>
            <button type="button" className="tc-new" disabled={!name.trim() || !sel.length} onClick={() => onStart({ type: 'group', name, members: sel })}>Create group</button>
          </footer>
        )}
      </div>
    </div>
  );
}

function GroupInfo({ conv, people, myId, onClose, onChanged, onLeft }) {
  const [name, setName] = useState(conv.name);
  const [adding, setAdding] = useState(false);
  const memberIds = conv.members.map((m) => String(m._id));
  const candidates = people.filter((p) => !memberIds.includes(String(p._id)));
  const save = (data) => teamChatAPI.updateGroup(conv._id, data).then(onChanged);
  return (
    <aside className="tc-info">
      <header><b>Group info</b><button type="button" className="tc-icon" onClick={onClose} aria-label="Close"><IoClose /></button></header>
      <label className="tc-info-name">
        <IoCreateOutline />
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && name !== conv.name && save({ name })} maxLength={60} aria-label="Group name" />
      </label>
      <h4>{conv.members.length} members</h4>
      <ul className="tc-people tc-people--plain">
        {conv.members.map((p) => (
          <li key={p._id}><div className="tc-person"><Avatar person={p} size={28} /><span><b>{String(p._id) === myId ? `${p.name} (you)` : p.name}</b><small>{roleText(p)}</small></span></div></li>
        ))}
      </ul>
      {candidates.length > 0 && (adding ? (
        <select className="tc-input" defaultValue="" onChange={(e) => { if (e.target.value) save({ add: [e.target.value] }).then(() => setAdding(false)); }}>
          <option value="">Choose someone to add…</option>
          {candidates.map((p) => <option key={p._id} value={p._id}>{p.name} · {roleText(p)}</option>)}
        </select>
      ) : <button type="button" className="tc-link" onClick={() => setAdding(true)}><IoAdd /> Add people</button>)}
      <button type="button" className="tc-leave" onClick={() => { if (window.confirm('Leave this group? You will stop getting its messages.')) teamChatAPI.leave(conv._id).then(onLeft); }}>
        <IoExitOutline /> Leave group
      </button>
    </aside>
  );
}
