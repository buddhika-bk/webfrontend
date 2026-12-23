import { useEffect, useRef, useState } from 'react';
import { DIR, PHOTOS, SETS } from './content';

/* Every photo of the car: filter, view all, open any one full screen. */
export default function Photos() {
  const [set, setSet] = useState('all'); const [open, setOpen] = useState(false); const [at, setAt] = useState(-1); const dlg = useRef(null); const x0 = useRef(null);
  const list = set === 'all' ? PHOTOS : PHOTOS.filter((p) => p.set === set); const shown = set === 'all' && !open ? list.slice(0, 6) : list; const pic = list[at];
  const move = (n) => setAt((i) => (i + n + list.length) % list.length);
  useEffect(() => { const d = dlg.current; if (at >= 0 && !d.open) d.showModal(); if (at < 0 && d.open) d.close(); }, [at]);
  useEffect(() => { if (at < 0) return undefined; const o = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = o; }; }, [at]);
  useEffect(() => { if (at < 0) return; [1, -1].forEach((n) => { new Image().src = `${DIR}/view/${list[(at + n + list.length) % list.length].id}.webp`; }); }, [at, list]);
  return (
    <section className="jt-pics" id="photos">
      <div className="jt-pics-head">
        <h2>See the whole car</h2>
        <div className="jt-pics-sets" role="group" aria-label="Choose photos">
          {SETS.map(([k, l]) => <button key={k} type="button" aria-pressed={set === k} onClick={() => setSet(k)}>{l} <span>{k === 'all' ? PHOTOS.length : PHOTOS.filter((p) => p.set === k).length}</span></button>)}
        </div>
      </div>
      <ul className="jt-pics-grid">
        {shown.map((p, i) => (
          <li key={p.id}><button type="button" onClick={() => setAt(i)} aria-label={`Open photo: ${p.h}`}><img src={`${DIR}/view/${p.id}${i ? '-s' : ''}.webp`} alt="" loading="lazy" /><b>{p.h}</b></button></li>
        ))}
      </ul>
      {set === 'all' && <button type="button" className="jt-btn jt-btn--glass jt-pics-all" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer photos' : `View all ${PHOTOS.length} photos`}</button>}
      <dialog
        ref={dlg} className="jt-view" aria-label="Photo viewer" onClose={() => setAt(-1)} onClick={(e) => { if (e.target === e.currentTarget) setAt(-1); }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}
        onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 60) move(d < 0 ? 1 : -1); }}
      >
        {pic && (
          <div className="jt-view-in">
            <img key={pic.id} src={`${DIR}/view/${pic.id}.webp`} alt={`Jetour T2, ${pic.h.toLowerCase()}`} draggable="false" />
            <div className="jt-view-bar">
              <p><b>{pic.h}</b>{pic.p}</p><span>{at + 1} of {list.length}</span>
              <button type="button" className="jt-btn jt-btn--glass" onClick={() => move(-1)}>Previous</button><button type="button" className="jt-btn jt-btn--glass" onClick={() => move(1)}>Next</button><button type="button" className="jt-btn" onClick={() => setAt(-1)}>Close</button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
