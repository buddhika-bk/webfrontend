import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IoAdd, IoTrashOutline, IoAttach, IoChevronBack, IoChevronForward, IoBookOutline, IoPeopleOutline,
  IoTimeOutline, IoAlertCircleOutline, IoCheckmarkCircle, IoArrowBack, IoCreateOutline, IoCalendarOutline, IoClose,
} from 'react-icons/io5';
import { diaryAPI, assetUrl } from '../../services/api';
import Attachments, { PendingFiles } from '../../../components/glass/Attachments';
import './DailyDiary.css';

const MAX_FILES = 5;
const STATUS = { done: 'Done', 'in-progress': 'In progress', blocked: 'Blocked' };
const MOODS = [['great', '🚀', 'Great'], ['good', '🙂', 'Good'], ['okay', '😐', 'Okay'], ['tough', '😓', 'Tough']];
const blankTask = () => ({ text: '', project: '', hours: '', status: 'done' });
const initials = (name = '?') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const addDays = (day, n) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nice = (day, today) => {
  if (day === today) return 'Today';
  if (today && day === addDays(today, -1)) return 'Yesterday';
  return new Date(`${day}T00:00:00Z`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
const time = (d) => (d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
const errText = (e) => e?.response?.data?.message || 'Something went wrong. Please try again.';

function Avatar({ p, size = 38 }) {
  if (p?.avatar) return <span className="dd-av dd-av--img" style={{ width: size, height: size }}><img src={assetUrl(p.avatar)} alt="" /></span>;
  return <span className="dd-av" style={{ width: size, height: size, '--ac': p?.roleColor || '#5e5ce6' }}>{initials(p?.name)}</span>;
}

/** One diary entry, read-only */
function EntryCard({ e, today, showPerson, onPerson, onEdit }) {
  return (
    <article className={`dd-card${e.blockers || e.tasks.some((t) => t.status === 'blocked') ? ' has-block' : ''}`}>
      <header className="dd-card-head">
        {showPerson ? (
          <button type="button" className="dd-person" onClick={() => onPerson?.(e.user)}>
            <Avatar p={e.user} />
            <span><b>{e.user?.name}</b><small><i style={{ background: e.user?.roleColor }} />{e.user?.jobTitle || e.user?.role}</small></span>
          </button>
        ) : (
          <span className="dd-day"><IoCalendarOutline /> <b>{nice(e.date, today)}</b></span>
        )}
        <span className="dd-card-meta">
          {e.mood && <em title={e.mood}>{MOODS.find((m) => m[0] === e.mood)?.[1]}</em>}
          <span className="dd-hours"><IoTimeOutline /> {e.totalHours}h</span>
          <small>{showPerson ? `Updated ${time(e.updatedAt)}` : ''}</small>
          {onEdit && e.editable && <button type="button" className="dd-mini" onClick={() => onEdit(e)}><IoCreateOutline /> Edit</button>}
        </span>
      </header>
      <ul className="dd-tasks">
        {e.tasks.map((t) => (
          <li key={t._id || t.text} className={`is-${t.status}`}>
            <i aria-hidden="true" />
            <span>{t.text}{t.project && <small className="dd-proj">{t.project}</small>}</span>
            <small className="dd-tstat">{STATUS[t.status]}{t.hours ? ` · ${t.hours}h` : ''}</small>
          </li>
        ))}
      </ul>
      {e.summary && <p className="dd-note"><b>Notes</b>{e.summary}</p>}
      {e.blockers && <p className="dd-note dd-note--block"><b><IoAlertCircleOutline /> Blockers</b>{e.blockers}</p>}
      {e.tomorrow && <p className="dd-note"><b>Plan for tomorrow</b>{e.tomorrow}</p>}
      {e.attachments?.length > 0 && <Attachments compact attachments={e.attachments} urlFor={(a) => diaryAPI.filePath(e._id, a._id)} />}
    </article>
  );
}

/** Write or edit my entry for a day */
function DiaryForm({ today, editDays, entries, onSaved, startDate }) {
  const days = useMemo(() => Array.from({ length: editDays + 1 }, (_, i) => addDays(today, -i)), [today, editDays]);
  const [date, setDate] = useState(startDate || today);
  const existing = entries.find((x) => x.date === date);
  const [tasks, setTasks] = useState([blankTask()]);
  const [summary, setSummary] = useState('');
  const [blockers, setBlockers] = useState('');
  const [tomorrow, setTomorrow] = useState('');
  const [mood, setMood] = useState('');
  const [files, setFiles] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => { if (startDate) setDate(startDate); }, [startDate]);
  // Load the entry for the chosen day into the form
  useEffect(() => {
    const e = entries.find((x) => x.date === date);
    setTasks(e ? e.tasks.map((t) => ({ text: t.text, project: t.project || '', hours: t.hours || '', status: t.status })) : [blankTask()]);
    setSummary(e?.summary || ''); setBlockers(e?.blockers || ''); setTomorrow(e?.tomorrow || ''); setMood(e?.mood || '');
    setFiles([]); setRemoveIds([]);
  }, [date, entries]);
  useEffect(() => { setMsg(null); }, [date]);

  const total = tasks.reduce((s, t) => s + (Number(t.hours) || 0), 0);
  const kept = (existing?.attachments || []).filter((a) => !removeIds.includes(a._id));
  const setTask = (i, k, v) => setTasks((list) => list.map((t, j) => (j === i ? { ...t, [k]: v } : t)));

  const submit = async (ev) => {
    ev.preventDefault();
    const clean = tasks.filter((t) => t.text.trim());
    if (!clean.length) { setMsg({ bad: true, text: 'Add at least one task you worked on.' }); return; }
    setBusy(true); setMsg(null);
    const fd = new FormData();
    fd.append('date', date);
    fd.append('tasks', JSON.stringify(clean.map((t) => ({ ...t, hours: Number(t.hours) || 0 }))));
    fd.append('summary', summary); fd.append('blockers', blockers); fd.append('tomorrow', tomorrow); fd.append('mood', mood);
    fd.append('removeFiles', JSON.stringify(removeIds));
    files.forEach((f) => fd.append('files', f));
    try {
      await diaryAPI.save(fd);
      setMsg({ text: existing ? 'Diary updated ✓' : 'Diary saved ✓' });
      onSaved?.();
    } catch (e) { setMsg({ bad: true, text: errText(e) }); }
    setBusy(false);
  };

  const remove = async () => {
    if (!existing || !window.confirm(`Delete your diary for ${nice(date, today)}? This cannot be undone.`)) return;
    setBusy(true);
    try { await diaryAPI.remove(existing._id); onSaved?.(); } catch (e) { setMsg({ bad: true, text: errText(e) }); }
    setBusy(false);
  };

  return (
    <form className="dd-form" onSubmit={submit}>
      <div className="dd-form-head">
        <div>
          <h3>{existing ? 'Edit your diary' : 'What did you work on?'}</h3>
          <p>Write down today's work so the team can see progress. You can fill in the last {editDays} days too.</p>
        </div>
        <div className="dd-days" role="tablist" aria-label="Day">
          {days.map((d) => (
            <button type="button" key={d} role="tab" aria-selected={d === date} className={d === date ? 'is-on' : ''} onClick={() => setDate(d)}>
              {nice(d, today)}{entries.some((x) => x.date === d) && <IoCheckmarkCircle aria-label="written" />}
            </button>
          ))}
        </div>
      </div>

      <div className="dd-rows">
        <div className="dd-row dd-row--head" aria-hidden="true"><span>Task</span><span>Project / client</span><span>Hours</span><span>Status</span><span /></div>
        {tasks.map((t, i) => (
          <div className="dd-row" key={i}>
            <input value={t.text} maxLength={300} onChange={(e) => setTask(i, 'text', e.target.value)} placeholder={i === 0 ? 'e.g. Built the checkout page for Mint POS' : 'Another task…'} aria-label={`Task ${i + 1}`} />
            <input value={t.project} maxLength={80} onChange={(e) => setTask(i, 'project', e.target.value)} placeholder="Optional" aria-label={`Project for task ${i + 1}`} />
            <input type="number" min="0" max="24" step="0.25" value={t.hours} onChange={(e) => setTask(i, 'hours', e.target.value)} placeholder="0" aria-label={`Hours for task ${i + 1}`} />
            <select value={t.status} onChange={(e) => setTask(i, 'status', e.target.value)} aria-label={`Status of task ${i + 1}`}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button type="button" className="dd-icon" onClick={() => setTasks((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [blankTask()]))} aria-label={`Remove task ${i + 1}`}><IoTrashOutline /></button>
          </div>
        ))}
        <div className="dd-rows-foot">
          <button type="button" className="dd-add" disabled={tasks.length >= 20} onClick={() => setTasks((l) => [...l, blankTask()])}><IoAdd /> Add task</button>
          <span className={total > 24 ? 'is-bad' : ''}><IoTimeOutline /> {Math.round(total * 100) / 100} hours</span>
        </div>
      </div>

      <div className="dd-grid">
        <label><span>Notes / summary</span><textarea rows={3} maxLength={2000} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Anything the team should know about today" /></label>
        <label><span>Blockers or help needed</span><textarea rows={3} maxLength={1000} value={blockers} onChange={(e) => setBlockers(e.target.value)} placeholder="Waiting for client content, server access…" /></label>
        <label><span>Plan for tomorrow</span><textarea rows={3} maxLength={1000} value={tomorrow} onChange={(e) => setTomorrow(e.target.value)} placeholder="What you'll work on next" /></label>
      </div>

      <div className="dd-form-foot">
        <div className="dd-mood" role="radiogroup" aria-label="How was your day?">
          <span>How was your day?</span>
          {MOODS.map(([k, e, l]) => (
            <button type="button" key={k} role="radio" aria-checked={mood === k} className={mood === k ? 'is-on' : ''} onClick={() => setMood(mood === k ? '' : k)} title={l}>{e}</button>
          ))}
        </div>
        <div className="dd-files">
          {kept.length > 0 && (
            <div className="dd-kept">
              {kept.map((a) => <span key={a._id}>{a.name}<button type="button" onClick={() => setRemoveIds((r) => [...r, a._id])} aria-label={`Remove ${a.name}`}><IoClose /></button></span>)}
            </div>
          )}
          <PendingFiles files={files} onRemove={(i) => setFiles((f) => f.filter((_, j) => j !== i))} />
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => { const add = [...e.target.files]; setFiles((f) => [...f, ...add].slice(0, MAX_FILES - kept.length)); e.target.value = ''; }} />
          <button type="button" className="dd-ghost" disabled={kept.length + files.length >= MAX_FILES} onClick={() => fileRef.current?.click()}><IoAttach /> Attach files</button>
        </div>
      </div>

      <div className="dd-actions">
        {msg && <span className={`dd-msg${msg.bad ? ' is-bad' : ''}`} role="status">{msg.text}</span>}
        {existing && <button type="button" className="dd-ghost dd-danger" disabled={busy} onClick={remove}><IoTrashOutline /> Delete</button>}
        <button type="submit" className="dd-primary" disabled={busy}>{busy ? 'Saving…' : existing ? 'Update diary' : 'Save diary'}</button>
      </div>
    </form>
  );
}

function MyDiary({ data, reload }) {
  const [editDate, setEditDate] = useState(null);
  const formRef = useRef(null);
  return (
    <div className="dd-my">
      <div ref={formRef}><DiaryForm today={data.today} editDays={data.editDays} entries={data.entries} onSaved={reload} startDate={editDate} /></div>
      <section className="dd-history">
        <h3>My recent diary</h3>
        {data.entries.length === 0 && <p className="dd-empty">No entries yet. Your first one will show up here.</p>}
        {data.entries.map((e) => (
          <EntryCard key={e._id} e={e} today={data.today} onEdit={(x) => { setEditDate(x.date); formRef.current?.scrollIntoView({ behavior: 'smooth' }); }} />
        ))}
      </section>
    </div>
  );
}

function TeamDiary({ today }) {
  const [date, setDate] = useState(today);
  const [data, setData] = useState(null);
  const [personView, setPersonView] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setErr('');
    try {
      const r = personView ? await diaryAPI.team({ user: personView._id }) : await diaryAPI.team({ date });
      setData(r.data);
    } catch (e) { setErr(errText(e)); }
  }, [date, personView]);
  useEffect(() => { setData(null); load(); }, [load]);

  if (personView) {
    return (
      <div className="dd-team">
        <div className="dd-bar">
          <button type="button" className="dd-ghost" onClick={() => setPersonView(null)}><IoArrowBack /> All team</button>
          {data?.person && <span className="dd-person is-static"><Avatar p={data.person} /><span><b>{data.person.name}</b><small>{data.person.jobTitle || data.person.role} · last 30 days</small></span></span>}
        </div>
        {err && <p className="dd-msg is-bad">{err}</p>}
        {!data && !err && <p className="dd-empty">Loading…</p>}
        {data?.entries?.length === 0 && <p className="dd-empty">No diary entries in the last 30 days.</p>}
        <div className="dd-list">{data?.entries?.map((e) => <EntryCard key={e._id} e={e} today={data.today} />)}</div>
      </div>
    );
  }

  const s = data?.stats;
  return (
    <div className="dd-team">
      <div className="dd-bar">
        <div className="dd-datepick">
          <button type="button" className="dd-icon" onClick={() => setDate((d) => addDays(d, -1))} aria-label="Previous day"><IoChevronBack /></button>
          <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Day" />
          <button type="button" className="dd-icon" disabled={date >= today} onClick={() => setDate((d) => addDays(d, 1))} aria-label="Next day"><IoChevronForward /></button>
          <b>{nice(date, today)}</b>
        </div>
        {date !== today && <button type="button" className="dd-ghost" onClick={() => setDate(today)}>Today</button>}
      </div>

      {s && (
        <div className="dd-stats">
          <div><b>{s.submitted}<small>/{s.team}</small></b><span>Diaries written</span><i style={{ width: `${s.team ? (s.submitted / s.team) * 100 : 0}%` }} /></div>
          <div><b>{s.hours}h</b><span>Hours logged</span></div>
          <div className={s.blocked ? 'is-warn' : ''}><b>{s.blocked}</b><span>Need help / blocked</span></div>
          <div><b>{data.missing.length}</b><span>Not written yet</span></div>
        </div>
      )}
      {err && <p className="dd-msg is-bad">{err}</p>}
      {!data && !err && <p className="dd-empty">Loading…</p>}

      {data && (
        <div className="dd-team-grid">
          <div className="dd-list">
            {data.entries.length === 0 && <p className="dd-empty">Nobody has written a diary for this day yet.</p>}
            {data.entries.map((e) => <EntryCard key={e._id} e={e} today={data.today} showPerson onPerson={setPersonView} />)}
          </div>
          <aside className="dd-missing">
            <h4>Not written yet</h4>
            {data.missing.length === 0 ? <p className="dd-empty">Everyone has written their diary 🎉</p> : (
              <ul>{data.missing.map((p) => (
                <li key={p._id}><button type="button" className="dd-person" onClick={() => setPersonView(p)}><Avatar p={p} size={32} /><span><b>{p.name}</b><small>{p.jobTitle || p.role}</small></span></button></li>
              ))}</ul>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

/** Daily work diary: everyone writes their own; admins and General Managers see the whole team. */
export default function DailyDiary() {
  const [data, setData] = useState(null);
  const [view, setView] = useState('mine');
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    try { const r = await diaryAPI.mine(); setData(r.data); setErr(''); } catch (e) { setErr(errText(e)); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (err && !data) return <div className="dd"><p className="dd-msg is-bad">{err}</p></div>;
  if (!data) return <div className="dd"><p className="dd-empty">Loading…</p></div>;
  return (
    <div className="dd">
      {data.canViewAll && (
        <div className="dd-switch" role="tablist">
          <button type="button" role="tab" aria-selected={view === 'mine'} className={view === 'mine' ? 'is-on' : ''} onClick={() => setView('mine')}><IoBookOutline /> My diary</button>
          <button type="button" role="tab" aria-selected={view === 'team'} className={view === 'team' ? 'is-on' : ''} onClick={() => setView('team')}><IoPeopleOutline /> Team diary</button>
        </div>
      )}
      {view === 'team' && data.canViewAll ? <TeamDiary today={data.today} /> : <MyDiary data={data} reload={load} />}
    </div>
  );
}
