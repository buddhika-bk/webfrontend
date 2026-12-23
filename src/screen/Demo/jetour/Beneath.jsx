import { useState } from 'react';
import { DUO, PARTS } from './models';

/* The T2 with its body turned to glass, then each part on its own. */
export default function Beneath() {
  const [at, setAt] = useState(0); const part = PARTS[at];
  return (
    <section className="jt-under" id="underneath">
      <div className="jt-under-top">
        <div>
          <h2>See through the T2</h2>
          <p>Short ends and big wheels let it climb onto, over and off things that stop a normal car.</p>
          <dl>{[['39°', 'slope it can drive up to'], ['25°', 'crest it can pass over'], ['33°', 'slope it can leave behind']].map(([v, k]) => <div key={v}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
        </div>
        <img src={`${DUO}/xray.webp`} alt="The T2 climbing, drawn see-through so the axles and driveshaft show" loading="lazy" width="2000" height="1074" />
      </div>
      <div className="jt-parts">
        <div className="jt-parts-list" role="group" aria-label="Choose a part">{PARTS.map((p, i) => <button key={p.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{p.h}</button>)}</div>
        <figure>
          <img key={part.id} className={`is-${part.id}`} src={`${DUO}/${part.id}.webp`} alt={part.h} loading="lazy" />
          <figcaption aria-live="polite"><b>{part.h}</b>{part.p}</figcaption>
        </figure>
      </div>
    </section>
  );
}
