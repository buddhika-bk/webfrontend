import { useRef, useState } from 'react';
import {
  FiBarChart2, FiBell, FiBookOpen, FiCalendar, FiCheck, FiCheckSquare, FiChevronLeft, FiClipboard,
  FiEdit3, FiGrid, FiMessageSquare, FiMoon, FiRefreshCw, FiSend, FiSun, FiTrendingUp, FiUsers,
} from 'react-icons/fi';
import { areas, attendanceSoFar, calendar, classList, firstMessages, lessonNotes, modules, news, quiz } from './lmsContent';
import './LmsWorkspace.css';

const MENU = {
  student: [['Dashboard', FiGrid], ['Courses', FiBookOpen], ['Tests', FiCheckSquare], ['Assignments', FiEdit3], ['Progress', FiTrendingUp], ['Calendar', FiCalendar], ['Messages', FiMessageSquare], ['News', FiBell]],
  teacher: [['Marking', FiEdit3], ['Attendance', FiClipboard], ['Messages', FiMessageSquare]],
  parent: [['Dashboard', FiGrid], ['News', FiBell]],
  office: [['People', FiUsers], ['Reports', FiBarChart2]],
};
const PEOPLE = {
  student: ['Student', 'Amaya Silva'], teacher: ['Teacher', 'Kasun Fernando'],
  parent: ['Parent', 'Malini Silva'], office: ['School office', 'Nadeesha Perera'],
};
const START = {
  finished: modules.flatMap(([, list]) => list).slice(0, 4).map(([name]) => name),
  answers: {}, quizIn: false, quizOut: false,
  talk: '', talkIn: false, talkOut: null,
  register: {}, saved: null, messages: firstMessages, joined: null,
};
const STATUS = ['Present', 'Late', 'Absent', 'Excused'];
const total = modules.flatMap(([, list]) => list).length;

const attendanceRate = (name, saved) => {
  const n = [...(attendanceSoFar[name] || [0, 0, 0, 0])];
  if (saved?.[name]) n[STATUS.indexOf(saved[name])] += 1;
  const counted = n[0] + n[1] + n[2]; // excused days are left out
  return counted ? Math.round(((n[0] + n[1]) / counted) * 1000) / 10 : null;
};
const level = (v) => (v >= 75 ? ['Strong', 'ok'] : v >= 55 ? ['Good', 'ok'] : v >= 35 ? ['Developing', 'warn'] : ['Needs practice', 'bad']);

export default function LmsWorkspace() {
  const [role, setRole] = useState('student');
  const [page, setPage] = useState('Dashboard');
  const [dark, setDark] = useState(false);
  const [d, setD] = useState(START);
  const [lesson, setLesson] = useState('');
  const [taking, setTaking] = useState(false);
  const [draft, setDraft] = useState('');
  const [mark, setMark] = useState({ score: '', note: '' });
  const [group, setGroup] = useState('10-A');
  const [note, setNote] = useState('');
  const body = useRef(null);

  const put = (patch, text = '') => { setD((x) => ({ ...x, ...patch })); setNote(text); };
  const go = (name) => { setPage(name); setLesson(''); setTaking(false); setNote(''); if (body.current) body.current.scrollTop = 0; };
  const become = (key) => { setRole(key); go(MENU[key][0][0]); setDraft(''); };
  const reset = () => { setD(START); become('student'); setMark({ score: '', note: '' }); setGroup('10-A'); };

  const right = quiz.filter((x, i) => d.answers[i] === x.answer).length;
  const lessonsPct = Math.round((d.finished.length / total) * 100);
  const handed = 3 + (d.quizIn ? 1 : 0) + (d.talkIn ? 1 : 0);
  const handedPct = Math.round((handed / 8) * 100);
  const rate = attendanceRate('Amaya Silva', d.saved);
  const knowledge = areas.map(([name, pct, n]) => {
    if (name === 'Grammar' && d.quizOut) return [name, Math.round(((pct * n) / 100 + right) / (n + quiz.length) * 1000) / 10, n + quiz.length];
    if (name === 'Speaking' && d.talkOut) return [name, Math.round((pct * n + d.talkOut.score * 5) / (n + 1) * 10) / 10, n + 1];
    return [name, pct, n];
  });
  const students = d.joined === '10-A' ? [...classList, 'Sithumi Perera'] : classList;
  const results = [
    d.talkOut && ['One-minute talk', `${d.talkOut.score} / 20`, d.talkOut.note],
    d.quizOut && ['Ten-minute check', `${right} / ${quiz.length}`],
    ['Describe someone who serves your community', '15 / 20'], ['Term 1 test', '23 / 27'],
  ].filter(Boolean);
  const waiting = (d.quizIn && !d.quizOut ? 1 : 0) + (d.talkIn && !d.talkOut ? 1 : 0);

  const send = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    put({ messages: [...d.messages, [role, draft.trim()]] }, `Sent. Switch to ${role === 'student' ? 'Teacher' : 'Student'} to read it.`);
    setDraft('');
  };

  const rings = () => (
    <div className="lw-hero">
      <div>
        <h4>{role === 'parent' ? 'Amaya has' : 'You have'} finished {d.finished.length} of {total} lessons and handed in {handed} pieces of work.</h4>
        <ul>
          <li><i className="g" />Lessons finished<b>{lessonsPct}%</b></li>
          <li><i className="y" />Work handed in<b>{handedPct}%</b></li>
          <li><i className="r" />Attendance<b>{rate}%</b></li>
        </ul>
      </div>
      <svg viewBox="0 0 160 160" role="img" aria-label={`Lessons ${lessonsPct}%, work ${handedPct}%, attendance ${rate}%`}>
        {[[66, lessonsPct, 'g'], [50, handedPct, 'y'], [34, rate, 'r']].map(([r, v, c]) => (
          <g key={c} className={c}><circle cx="80" cy="80" r={r} /><circle className="on" cx="80" cy="80" r={r} pathLength="100" strokeDasharray={`${v} 100`} /></g>
        ))}
      </svg>
    </div>
  );
  const latest = () => (
    <div className="lw-card"><h4>Latest results</h4>
      {results.map(([name, value, text]) => <div className="lw-row" key={name}><span>{name}{text && <small>“{text}”</small>}</span><b>{value}</b></div>)}
    </div>
  );

  const views = {
    student: {
      Dashboard: () => <>
        {rings()}
        <div className="lw-two">
          <div className="lw-card"><h4>Coming up</h4>
            {!d.talkIn && <button className="lw-row" onClick={() => go('Assignments')}><span>One-minute talk<small>Assignment</small></span><em className="warn">Due in 4 days</em></button>}
            {!d.quizIn && <button className="lw-row" onClick={() => go('Tests')}><span>Ten-minute check<small>Quiz</small></span><em className="ok">Open</em></button>}
            <div className="lw-row"><span>Term 2 opening test<small>Exam</small></span><em>Opens in 6 days</em></div>
          </div>
          {latest()}
        </div>
      </>,
      Courses: () => (lesson ? <div className="lw-card lw-read">
        <button className="lw-back" onClick={() => setLesson('')}><FiChevronLeft />English Grade 10</button>
        <h4>{lesson}</h4><p>{lessonNotes[lesson]}</p>
        {d.finished.includes(lesson) ? <em className="ok"><FiCheck />You completed this lesson</em>
          : <button className="lw-go" onClick={() => put({ finished: [...d.finished, lesson] }, 'Lesson complete. Your progress ring has moved.')}>Mark as complete</button>}
      </div> : modules.map(([name, list], i) => <div className="lw-card" key={name}><h4>{i + 1}. {name}</h4>
        {list.map(([title, min]) => <button className="lw-row" key={title} onClick={() => { setLesson(title); setNote(''); }}>
          <span className="lw-lesson"><i className={d.finished.includes(title) ? 'done' : ''}><FiCheck /></i><span>{title}<small>{min} min</small></span></span><em>Open</em></button>)}
      </div>)),
      Tests: () => (taking ? <form className="lw-card" onSubmit={(e) => { e.preventDefault(); setTaking(false); put({ quizIn: true }, 'Handed in and marked by the system. Your teacher releases the result.'); }}>
        <h4>Ten-minute check</h4>
        {quiz.map((x, i) => <fieldset key={x.q}><legend>{i + 1}. {x.q}</legend>
          {x.options.map((o, k) => <label key={o}><input type="radio" name={`q${i}`} checked={d.answers[i] === k} onChange={() => put({ answers: { ...d.answers, [i]: k } }, 'Answer saved.')} />{o}</label>)}
        </fieldset>)}
        <button className="lw-go" disabled={Object.keys(d.answers).length < quiz.length}>Hand in</button>
      </form> : <div className="lw-card">
        <div className="lw-row"><span>Ten-minute check<small>Quiz, 3 questions</small></span>
          {d.quizOut ? <b>{right} / {quiz.length}</b> : d.quizIn ? <em className="warn">Waiting for release</em> : <button className="lw-go" onClick={() => { setTaking(true); setNote(''); }}>Start</button>}</div>
        <div className="lw-row"><span>Term 1 test<small>Test</small></span><b>23 / 27</b></div>
        <div className="lw-row"><span>Term 2 opening test<small>Exam, 60 min</small></span><em>Scheduled</em></div>
      </div>),
      Assignments: () => <>
        <div className="lw-card"><h4>One-minute talk</h4><p>Write what you would say in a one-minute talk about a place in your town.</p>
          {d.talkIn ? <><blockquote>{d.talk}</blockquote>{d.talkOut ? <div className="lw-row"><span>Your mark{d.talkOut.note && <small>“{d.talkOut.note}”</small>}</span><b>{d.talkOut.score} / 20</b></div> : <em className="warn">Handed in. Waiting for your teacher.</em>}</>
            : <form onSubmit={(e) => { e.preventDefault(); if (d.talk.trim()) put({ talkIn: true }, 'Handed in. Switch to Teacher to mark it.'); }}>
              <textarea aria-label="Your answer" maxLength="600" rows="4" placeholder="Type your answer" value={d.talk} onChange={(e) => put({ talk: e.target.value })} />
              <button className="lw-go" disabled={!d.talk.trim()}>Hand in</button></form>}
        </div>
        <div className="lw-card"><div className="lw-row"><span>Word diary, week 6<small>Due 22 Dec</small></span><em className="bad">Overdue</em></div><div className="lw-row"><span>Describe someone who serves your community</span><b>15 / 20</b></div></div>
      </>,
      Progress: () => <>{rings()}
        <div className="lw-card"><h4>My knowledge level</h4>
          {knowledge.map(([name, pct, n]) => { const [word, tone] = level(pct); return <div className="lw-bar" key={name}><div><span>{name} <small>{n} marked answers</small></span><b>{pct}%</b><em className={tone}>{word}</em></div><i><u style={{ width: `${pct}%` }} className={tone} /></i></div>; })}
          <p className="lw-small">Worked out only from marks the teacher has released.</p>
        </div></>,
      Calendar: () => <div className="lw-card"><h4>December 2026</h4>
        <div className="lw-month">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => <b key={x}>{x}</b>)}<span className="off" />
          {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => <span key={n} className={n === 26 ? 'today' : ''}>{n}{calendar[n] && <i className={calendar[n][1]} title={calendar[n][0]}>{calendar[n][0]}</i>}</span>)}</div>
        <p className="lw-key"><i className="lesson" />Lesson<i className="due" />Assignment due<i className="test" />Test</p></div>,
      Messages: () => chat(), News: () => newsList(),
    },
    teacher: {
      Marking: () => (!d.quizIn && !d.talkIn ? <div className="lw-card lw-empty"><h4>Nothing handed in yet</h4><p>Be the student first: take the ten-minute check or hand in the one-minute talk. It will appear here to mark.</p><button className="lw-go" onClick={() => become('student')}>Switch to Student</button></div> : <>
        {d.quizIn && <div className="lw-card"><h4>Ten-minute check</h4><div className="lw-row"><span>Amaya Silva<small>Marked by the system: {right} / {quiz.length}</small></span>
          {d.quizOut ? <em className="ok">Released</em> : <button className="lw-go" onClick={() => put({ quizOut: true }, 'Released. Amaya and her parent can see the mark now.')}>Release</button>}</div></div>}
        {d.talkIn && <div className="lw-card"><h4>One-minute talk, Amaya Silva</h4><blockquote>{d.talk}</blockquote>
          {d.talkOut ? <em className="ok">Released: {d.talkOut.score} / 20</em> : <form className="lw-mark" onSubmit={(e) => { e.preventDefault(); put({ talkOut: { score: Number(mark.score), note: mark.note.trim() } }, 'Saved and released. Amaya and her parent can see it now.'); }}>
            <label>Mark out of 20<input type="number" min="0" max="20" required value={mark.score} onChange={(e) => setMark({ ...mark, score: e.target.value })} /></label>
            <label>Feedback<input maxLength="120" value={mark.note} onChange={(e) => setMark({ ...mark, note: e.target.value })} /></label>
            <button className="lw-go">Save and release</button></form>}</div>}
      </>),
      Attendance: () => <div className="lw-card"><h4>Grade 10, class 10-A</h4>
        {students.map((name) => <div className="lw-row lw-reg" key={name}><span>{name}</span><div role="group" aria-label={`Attendance for ${name}`}>{STATUS.map((x) => <button key={x} data-s={x} aria-pressed={d.register[name] === x} onClick={() => put({ register: { ...d.register, [name]: x } })}>{x}</button>)}</div></div>)}
        <div className="lw-actions"><button className="lw-plain" onClick={() => put({ register: Object.fromEntries(students.map((x) => [x, d.register[x] || 'Present'])) })}>Mark the rest present</button>
          <button className="lw-go" disabled={students.some((x) => !d.register[x])} onClick={() => put({ saved: d.register }, 'Register saved. Attendance is updated everywhere.')}>Save register</button></div></div>,
      Messages: () => chat(),
    },
    parent: {
      Dashboard: () => <>{rings()}{latest()}{waiting > 0 && <p className="lw-small">Work that is handed in but not released does not appear here yet.</p>}</>,
      News: () => newsList(),
    },
    office: {
      People: () => <div className="lw-card"><h4>Waiting for approval</h4>
        {d.joined ? <em className="ok">Sithumi Perera is active in {d.joined}</em> : <div className="lw-row lw-reg"><span>Sithumi Perera<small>Grade 10, email confirmed</small></span>
          <div><select aria-label="Class for Sithumi Perera" value={group} onChange={(e) => setGroup(e.target.value)}><option>10-A</option><option>10-B</option></select>
            <button className="lw-go" onClick={() => put({ joined: group }, group === '10-A' ? 'Approved. Sithumi is now on the 10-A register.' : 'Approved into 10-B.')}>Approve and activate</button></div></div>}
        <h4 className="lw-gap">Active students, 10-A</h4>{students.map((x) => <div className="lw-row" key={x}><span>{x}</span><em className="ok">Active</em></div>)}</div>,
      Reports: () => <div className="lw-card"><h4>Attendance, class 10-A</h4>
        {students.map((x) => { const v = attendanceRate(x, d.saved); return <div className="lw-bar" key={x}><div><span>{x}</span><b>{v === null ? 'No days yet' : `${v}%`}</b></div><i><u className="ok" style={{ width: `${v || 0}%` }} /></i></div>; })}
        <p className="lw-small">The real system downloads this as PDF, Excel or CSV.</p></div>,
    },
  };
  function chat() {
    return <div className="lw-card"><h4>{role === 'student' ? 'Kasun Fernando' : 'Amaya Silva'}</h4>
      <div className="lw-chat" aria-live="polite">{d.messages.map(([who, text], i) => <p key={i} className={who === role ? 'me' : ''}>{text}</p>)}</div>
      <form className="lw-send" onSubmit={send}><input aria-label="Write a message" placeholder="Write a message" maxLength="300" value={draft} onChange={(e) => setDraft(e.target.value)} /><button className="lw-go" disabled={!draft.trim()}><FiSend />Send</button></form></div>;
  }
  function newsList() {
    return news.map(([title, who, text]) => <div className="lw-card" key={title}><div className="lw-title"><h4>{title}</h4><em>{who}</em></div><p>{text}</p></div>);
  }

  return (
    <div className="lw" data-theme={dark ? 'dark' : 'light'}>
      <div className="lw-roles" role="group" aria-label="Use the demo as">
        {Object.keys(PEOPLE).map((key) => <button key={key} aria-pressed={role === key} data-role={key} onClick={() => become(key)}>{PEOPLE[key][0]}{key === 'teacher' && waiting > 0 && <b aria-label={`${waiting} to mark`}>{waiting}</b>}</button>)}
        <button className="lw-reset" onClick={reset}><FiRefreshCw />Reset</button>
      </div>
      <div className="lw-frame">
        <nav className="lw-side" aria-label="Demo menu">{MENU[role].map(([name, Icon], i) => <button key={name} data-c={i % 3} aria-current={page === name ? 'page' : undefined} onClick={() => go(name)}><i><Icon /></i>{name}</button>)}</nav>
        <div className="lw-main">
          <div className="lw-top"><img src="/images/lms-system/mark.webp" alt="" width="34" height="31" /><span><b>LMS SYSTEM</b><small>Sample data</small></span>
            <button aria-label={dark ? 'Use light colours' : 'Use dark colours'} onClick={() => setDark(!dark)}>{dark ? <FiSun /> : <FiMoon />}</button>
            <span className="lw-me"><b>{PEOPLE[role][1]}</b><small>{PEOPLE[role][0]}</small></span></div>
          <h3>{page}</h3>
          <div className="lw-body" ref={body} tabIndex={0} role="region" aria-label={`${PEOPLE[role][0]}: ${page}`}>{views[role][page]()}</div>
          <p className="lw-note" role="status">{note}</p>
        </div>
      </div>
    </div>
  );
}
