import { useState } from 'react';
import { PACKS, TABLE, WARRANTY } from './models';

const differs = ([, a, b, c]) => a !== b || b !== c;
const cell = (v) => (v === true ? <i className="is-yes" role="img" aria-label="Yes" /> : v === false ? <i className="is-no" role="img" aria-label="No" /> : v);
const total = TABLE.reduce((n, [, rows]) => n + rows.length, 0);

/* The three T2 packages side by side: differences first, everything on request. */
export default function Packages() {
  const [every, setEvery] = useState(false);
  const groups = TABLE.map(([h, rows]) => [h, every ? rows : rows.filter(differs)]).filter(([, rows]) => rows.length);
  return (
    <section className="jt-packs" id="packages">
      <h2>Three T2 packages</h2>
      <table>
        <caption>{every ? 'Every detail of the T2 packages' : 'What changes between the T2 packages'}</caption>
        <thead><tr><td />{PACKS.map((p) => <th key={p} scope="col">{p}</th>)}</tr></thead>
        {groups.map(([h, rows]) => <tbody key={h}><tr className="is-head"><th colSpan="4" scope="rowgroup">{h}</th></tr>{rows.map(([k, ...v]) => <tr key={k}><th scope="row">{k.trim()}</th>{v.map((x, i) => <td key={PACKS[i]}>{cell(x)}</td>)}</tr>)}</tbody>)}
      </table>
      <button type="button" className="jt-btn jt-btn--glass" aria-expanded={every} onClick={() => setEvery(!every)}>{every ? 'Show only what changes' : `Show all ${total} details`}</button>
      <p className="jt-packs-note"><b>Warranty.</b> {WARRANTY.join('. ')}. Whichever comes first; conditions apply.</p>
      <p className="jt-packs-note">Packages and figures come from the Euro Motors T2 brochure. The T2 figures higher up this page come from the Euro Motors website, which gives a longer electric range. Ask the dealer which applies to the car you order.</p>
    </section>
  );
}
