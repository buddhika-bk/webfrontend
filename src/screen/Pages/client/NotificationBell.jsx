import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IoNotificationsOutline, IoTrendingUpOutline, IoReceiptOutline, IoCheckmarkCircle, IoDocumentTextOutline, IoAlertCircleOutline,
  IoRocketOutline, IoChatbubblesOutline, IoLayersOutline, IoCheckmarkDone, IoClose, IoArrowForward, IoPeopleOutline, IoPersonAddOutline, IoChatboxEllipsesOutline, IoCheckmarkDoneCircleOutline,
} from 'react-icons/io5';
import { notificationsAPI } from '../../services/api';
import './client.css';

export const TYPE_ICON = {
  progress: <IoTrendingUpOutline />, invoice: <IoReceiptOutline />, payment: <IoCheckmarkCircle />, agreement: <IoDocumentTextOutline />,
  alert: <IoAlertCircleOutline />, order: <IoRocketOutline />, message: <IoChatbubblesOutline />, project: <IoLayersOutline />,
  team: <IoPeopleOutline />, user: <IoPersonAddOutline />, chat: <IoChatboxEllipsesOutline />, success: <IoCheckmarkDoneCircleOutline />,
};
export const CLIENT_FILTERS = [
  { key: 'all', label: 'All' }, { key: 'unread', label: 'Unread' },
  { key: 'project', label: 'Projects', types: ['project', 'progress', 'agreement'] },
  { key: 'money', label: 'Payments', types: ['invoice', 'payment'] },
  { key: 'order', label: 'Systems', types: ['order'] },
];
export const TEAM_FILTERS = [
  { key: 'all', label: 'All' }, { key: 'unread', label: 'Unread' }, { key: 'todo', label: 'To do', action: true },
  { key: 'project', label: 'Projects', types: ['project', 'progress', 'team', 'success', 'alert', 'agreement', 'invoice', 'payment'] },
  { key: 'chat', label: 'Messages', types: ['message', 'chat'] },
  { key: 'sales', label: 'Sales', types: ['order', 'user'] },
];

export const timeAgo = (d) => {
  const s = Math.max(0, (Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const dayGroup = (d) => {
  const t = new Date(d); const now = new Date(); const y = new Date(now); y.setDate(now.getDate() - 1);
  if (t.toDateString() === now.toDateString()) return 'Today';
  if (t.toDateString() === y.toDateString()) return 'Yesterday';
  if ((now - t) / 864e5 < 7) return 'This week';
  return 'Earlier';
};

/** Bell with unread badge; opens a panel listing every notification on the account. */
export default function NotificationBell({ allowedTabs, onOpen, filters = CLIENT_FILTERS, poll = 60000 }) {
  const [data, setData] = useState({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [pos, setPos] = useState({ top: 70, right: 16 });
  const btn = useRef(null);

  const load = useCallback(() => notificationsAPI.list().then((r) => setData(r.data)).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, poll); return () => clearInterval(t); }, [load, poll]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const toggle = () => {
    if (!open && btn.current) {
      const r = btn.current.getBoundingClientRect();
      setPos({ top: r.bottom + 10, right: Math.max(12, window.innerWidth - r.right - 8) });
      load();
    }
    setOpen((o) => !o);
  };
  const readAll = async () => {
    await notificationsAPI.readAll().catch(() => {});
    setData((d) => ({ ...d, unread: 0, items: d.items.map((i) => ({ ...i, unread: false })) }));
  };
  const openItem = (n) => {
    setOpen(false);
    if (onOpen) { onOpen(n); return; }
    const tab = !allowedTabs || allowedTabs.includes(n.tab) ? n.tab : 'overview';
    window.dispatchEvent(new CustomEvent('wp:tab', { detail: tab }));
  };

  const f = filters.find((x) => x.key === filter);
  const items = data.items.filter((i) => (filter === 'unread' ? i.unread : f?.action ? i.action : f?.types ? f.types.includes(i.type) : true));
  const groups = [];
  items.forEach((n) => { const g = dayGroup(n.at); const last = groups[groups.length - 1]; if (last?.g === g) last.list.push(n); else groups.push({ g, list: [n] }); });

  return (
    <>
      <button ref={btn} type="button" className={`nb-bell ${data.unread ? 'has-unread' : ''}`} onClick={toggle}
        aria-label={`Notifications${data.unread ? `, ${data.unread} unread` : ''}`} aria-expanded={open}>
        <IoNotificationsOutline />
        {data.unread > 0 && <span className="nb-count">{data.unread > 99 ? '99+' : data.unread}</span>}
      </button>
      {open && createPortal(
        <div className="nb-layer" onClick={() => setOpen(false)}>
          <div className="nb-panel" style={{ top: pos.top, right: pos.right }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Notifications">
            <header className="nb-head">
              <div><h3>Notifications</h3><p>{data.unread ? `${data.unread} unread` : 'You’re all caught up'}</p></div>
              {data.unread > 0 && <button type="button" className="nb-mark" onClick={readAll}><IoCheckmarkDone /> Mark all read</button>}
              <button type="button" className="nb-x" onClick={() => setOpen(false)} aria-label="Close"><IoClose /></button>
            </header>
            <div className="nb-filters">
              {filters.filter((x) => !x.types || x.key === filter || data.items.some((i) => x.types.includes(i.type))).map((x) => (
                <button key={x.key} type="button" className={filter === x.key ? 'is-on' : ''} onClick={() => setFilter(x.key)}>
                  {x.label}{x.key === 'unread' && data.unread > 0 && <em>{data.unread}</em>}{x.action && data.items.some((i) => i.action) && <em>{data.items.filter((i) => i.action).length}</em>}
                </button>
              ))}
            </div>
            <div className="nb-list">
              {items.length === 0 && (
                <div className="nb-empty"><IoNotificationsOutline /><p>{filter === 'unread' ? 'No unread notifications.' : 'Nothing here yet. Updates about your projects, payments and systems will appear here.'}</p></div>
              )}
              {groups.map((g) => (
                <section key={g.g}>
                  <h4>{g.g}</h4>
                  {g.list.map((n) => (
                    <button key={n.id} type="button" className={`nb-item ${n.unread ? 'is-unread' : ''}`} onClick={() => openItem(n)}>
                      <span className={`nb-ic nb-ic--${n.type}`}>{TYPE_ICON[n.type] || <IoNotificationsOutline />}</span>
                      <span className="nb-txt">
                        <b>{n.title}</b>
                        {n.body && <small>{n.body}</small>}
                        <time>{timeAgo(n.at)}{n.action && <em className="nb-tag">Action needed</em>}</time>
                      </span>
                      <IoArrowForward className="nb-go" />
                    </button>
                  ))}
                </section>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
