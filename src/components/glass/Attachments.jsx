import React, { useEffect, useState } from 'react';
import { IoDocumentOutline, IoDownloadOutline, IoClose, IoImageOutline } from 'react-icons/io5';
import api from '../../screen/services/api';
import './Attachments.css';

// Private files are served only to signed-in team members, so they are fetched with the
// auth header and shown from a local blob URL (a plain <img src> can't send the token).
const cache = new Map();
const fetchBlob = async (url) => {
  if (cache.has(url)) return cache.get(url);
  const p = api.get(url, { responseType: 'blob' }).then((r) => URL.createObjectURL(r.data));
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
};

export const fmtSize = (n = 0) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

function Thumb({ url, name, onOpen }) {
  const [src, setSrc] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { let on = true; fetchBlob(`${url}?inline=1`).then((s) => on && setSrc(s)).catch(() => on && setErr(true)); return () => { on = false; }; }, [url]);
  return (
    <button type="button" className="att-thumb" onClick={() => src && onOpen(src, name)} title={name} aria-label={`Open ${name}`}>
      {src ? <img src={src} alt={name} /> : <span className="att-ph">{err ? <IoImageOutline /> : <i className="att-spin" />}</span>}
    </button>
  );
}

export async function downloadFile(url, name) {
  const src = await fetchBlob(url);
  const a = document.createElement('a');
  a.href = src; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}

/** attachments: [{ _id, name, size, kind }], urlFor(att) -> API path */
export default function Attachments({ attachments = [], urlFor, compact }) {
  const [view, setView] = useState(null);
  if (!attachments.length) return null;
  const images = attachments.filter((a) => a.kind === 'image');
  const files = attachments.filter((a) => a.kind !== 'image');
  return (
    <div className={`att ${compact ? 'att--compact' : ''}`}>
      {images.length > 0 && (
        <div className="att-grid">
          {images.map((a) => <Thumb key={a._id} url={urlFor(a)} name={a.name} onOpen={(src, name) => setView({ src, name })} />)}
        </div>
      )}
      {files.map((a) => (
        <button type="button" key={a._id} className="att-file" onClick={() => downloadFile(urlFor(a), a.name)}>
          <IoDocumentOutline /><span><b>{a.name}</b><small>{fmtSize(a.size)}</small></span><IoDownloadOutline />
        </button>
      ))}
      {view && (
        <div className="att-viewer" onClick={() => setView(null)} role="dialog" aria-label={view.name}>
          <img src={view.src} alt={view.name} onClick={(e) => e.stopPropagation()} />
          <div className="att-viewer-bar" onClick={(e) => e.stopPropagation()}>
            <span>{view.name}</span>
            <a href={view.src} download={view.name}><IoDownloadOutline /> Download</a>
            <button type="button" onClick={() => setView(null)} aria-label="Close"><IoClose /></button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Small picker row for choosing files before sending */
export function PendingFiles({ files, onRemove }) {
  if (!files.length) return null;
  return (
    <div className="att-pending">
      {files.map((f, i) => (
        <span key={`${f.name}-${i}`} className="att-chip">
          {f.type.startsWith('image/') ? <IoImageOutline /> : <IoDocumentOutline />}
          <b>{f.name}</b><small>{fmtSize(f.size)}</small>
          <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${f.name}`}><IoClose /></button>
        </span>
      ))}
    </div>
  );
}
