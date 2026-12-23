import { Fragment, useState } from 'react';
import { DUO, MODELS, PACKS, TABLE, WARRANTY } from './models';

const differs = ([, a, b, c]) => a !== b || b !== c;
const cell = (v) => (v === true ? <i className="is-yes" role="img" aria-label="Yes" /> : v === false ? <i className="is-no" role="img" aria-label="No" /> : v);

function Car({ name }) {
  const m = MODELS[name]; const [c, setC] = useState(0);
  return (
    <article>
      <img className="jt-duo-car" src={`${DUO}/${name.toLowerCase()}-${m.paint[c][0]}.webp`} alt={`Jetour ${name} in ${m.paint[c][1]}`} loading="lazy" />
      <div className="jt-duo-paint" role="group" aria-label={`${name} colour`}>{m.paint.map(([k, l, hex], i) => <button key={k} type="button" aria-pressed={i === c} aria-label={l} title={l} onClick={() => setC(i)}><i style={{ background: hex }} /></button>)}<span>{m.paint[c][1]}</span></div>
      <h3>{name}</h3>
      <p><b>{m.lead}.</b> {m.price}</p>
      <dl>{m.size.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="jt-duo-trim">{m.trim.map(([k, l]) => <figure key={k}><img src={`${DUO}/${k}.webp`} alt={`${name} cabin, ${l.toLowerCase()}`} loading="lazy" /><figcaption>{l}</figcaption></figure>)}</div>
    </article>
  );
}

export default function Compare() {
  const [cut, setCut] = useState(50); const [car, setCar] = useState('T1'); const [every, setEvery] = useState(false);
  const total = TABLE[car].reduce((n, [, rows]) => n + rows.length, 0);
  const groups = TABLE[car].map(([h, rows]) => [h, every ? rows : rows.filter(differs)]).filter(([, rows]) => rows.length);
  return (
    <section className="jt-duo" id="compare">
      <h2>T1 or T2?</h2>
      <div className="jt-duo-cars"><Car name="T1" /><Car name="T2" /></div>

      <div className="jt-wipe" style={{ '--cut': `${cut}%` }}>
        <div className="jt-wipe-view">
          <img src={`${DUO}/t2-side.webp`} alt="Jetour T2 from the side" loading="lazy" /><img src={`${DUO}/t1-side.webp`} alt="Jetour T1 from the side" loading="lazy" />
          <b>T1</b><b>T2</b>
          <input type="range" min="0" max="100" value={cut} onChange={(e) => setCut(+e.target.value)} aria-label="Slide between the T1 and the T2" />
        </div>
        <p>Slide to swap one car for the other. The photos are lined up on the wheels, which sit 2,800 mm apart on both.</p>
      </div>

      <div className="jt-packs">
        <div className="jt-packs-head">
          <h2>Three packages each</h2>
          <div className="jt-ast-tabs" role="group" aria-label="Choose a car">{['T1', 'T2'].map((k) => <button key={k} type="button" aria-pressed={car === k} onClick={() => setCar(k)}>{k}</button>)}</div>
        </div>
        <table>
          <caption>{every ? `Every detail of the ${car} packages` : `What changes between the ${car} packages`}</caption>
          <thead><tr><td />{PACKS.map((p) => <th key={p} scope="col">{p}</th>)}</tr></thead>
          {groups.map(([h, rows]) => <tbody key={h}><tr className="is-head"><th colSpan="4" scope="rowgroup">{h}</th></tr>{rows.map(([k, ...v]) => <tr key={k}><th scope="row">{k.trim()}</th>{v.map((x, i) => <Fragment key={PACKS[i]}><td>{cell(x)}</td></Fragment>)}</tr>)}</tbody>)}
        </table>
        <button type="button" className="jt-btn jt-btn--glass" aria-expanded={every} onClick={() => setEvery(!every)}>{every ? 'Show only what changes' : `Show all ${total} details`}</button>
        <p className="jt-packs-note"><b>Warranty.</b> {WARRANTY[car].join('. ')}. Whichever comes first; conditions apply.</p>
        <p className="jt-packs-note">Packages and figures come from the Euro Motors T1 and T2 brochures. The T2 figures higher up this page come from the Euro Motors website, which gives a longer electric range. Ask the dealer which applies to the car you order.</p>
      </div>
    </section>
  );
}
