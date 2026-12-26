import { useRef, useState } from 'react';
import { FiCheck, FiMaximize2, FiMinus } from 'react-icons/fi';
import './SystemGuide.css';

// Sections built from the client guide PDFs. `part` picks the half that sits before or after the prices.
export default function SystemGuide({ guide, part }) {
  return <div className="wsg" data-theme={guide.theme}>
    {part === 'work' ? <><HowItWorks {...guide.flow} />{guide.screens && <Screens {...guide.screens} />}</> : <><Roles {...guide.roles} /><Setup {...guide.setup} /></>}
  </div>;
}

function Head({ id, title, text }) {
  return <div className="wsg-head"><h2 id={id}>{title}</h2><p>{text}</p></div>;
}

// Roving focus for a row of tabs: arrows, Home and End.
function useTabs(count) {
  const [active, setActive] = useState(0);
  const list = useRef(null);
  const onKeyDown = (event) => {
    const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: count - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + count) % count;
    setActive(index);
    list.current.children[index].focus();
  };
  return { active, setActive, list, onKeyDown };
}

function Tabs({ id, label, items, tabs }) {
  return <div className="wsg-tabs" role="tablist" aria-label={label} ref={tabs.list} onKeyDown={tabs.onKeyDown}>
    {items.map((item, i) => <button type="button" key={item.name} role="tab" id={`${id}-tab-${i}`} aria-selected={tabs.active === i} aria-controls={`${id}-panel`} tabIndex={tabs.active === i ? 0 : -1} onClick={() => tabs.setActive(i)}>{item.name}</button>)}
  </div>;
}

function Steps({ steps }) {
  return <ol className="wsg-flow">{steps.map((step) => <li key={step.title} data-you={step.you || undefined}><h3>{step.title}</h3><p>{step.text}</p>{step.you && <small>You do this</small>}</li>)}</ol>;
}

function HowItWorks({ title, text, steps, lines, workflows, note }) {
  const tabs = useTabs(workflows?.length || 1);
  const flow = workflows?.[tabs.active];
  return <section id="how-it-works" aria-labelledby="how-it-works-title">
    <Head id="how-it-works-title" title={title} text={text} />
    {steps && <Steps steps={steps} />}
    {lines && <div className="wsg-lines">{lines.map((line) => <div className="wsg-line" key={line.name} style={{ '--rail': line.color }}>
      <div><h3>{line.name}</h3><p>{line.text}</p></div>
      <ol>{line.stops.map((stop) => <li key={stop} data-join={stop === 'Checkout' || undefined}>{stop}</li>)}</ol>
    </div>)}</div>}
    {workflows && <><Tabs id="wsg-work" label="Workflows" items={workflows} tabs={tabs} />
      <div role="tabpanel" id="wsg-work-panel" aria-labelledby={`wsg-work-tab-${tabs.active}`} key={flow.name}><p className="wsg-lead">{flow.text}</p><Steps steps={flow.steps} /></div></>}
    {note && <p className="wsg-note">{note}</p>}
  </section>;
}

function Screens({ title, text, items }) {
  const tabs = useTabs(items.length);
  const item = items[tabs.active];
  return <section id="screens" aria-labelledby="screens-title">
    <Head id="screens-title" title={title} text={text} />
    <Tabs id="wsg-screen" label="Screens" items={items} tabs={tabs} />
    <div className="wsg-screen" role="tabpanel" id="wsg-screen-panel" aria-labelledby={`wsg-screen-tab-${tabs.active}`} key={item.name} data-tall={item.size[1] > item.size[0] || undefined}>
      <a href={item.image} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${item.name.toLowerCase()} screen full size`}>
        <img src={item.image} width={item.size[0]} height={item.size[1]} alt={item.alt} loading="lazy" /><span><FiMaximize2 />Full size</span>
      </a>
      <div><h3>{item.title}</h3><ul>{item.points.map((point) => <li key={point}><FiCheck />{point}</li>)}</ul></div>
    </div>
  </section>;
}

function Cell({ value }) {
  if (value === 'Y') return <td><FiCheck role="img" aria-label="Yes" /></td>;
  if (!value) return <td className="wsg-no"><FiMinus role="img" aria-label="No" /></td>;
  return <td><em>{value}</em></td>;
}

function Roles({ title, text, columns, rows, list, note }) {
  return <section id="team" aria-labelledby="team-title">
    <Head id="team-title" title={title} text={text} />
    {rows && <div className="wsg-table" tabIndex={0} role="region" aria-labelledby="team-title"><table>
      <thead><tr><td />{columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{rows.map(([name, ...values]) => <tr key={name}><th scope="row">{name}</th>{values.map((value, i) => <Cell key={columns[i]} value={value} />)}</tr>)}</tbody>
    </table></div>}
    {list && <dl className="wsg-roles">{list.map(([name, job]) => <div key={name}><dt>{name}</dt><dd>{job}</dd></div>)}</dl>}
    {note && <p className="wsg-note">{note}</p>}
  </section>;
}

function Setup({ title, text, steps, note }) {
  return <section id="setup" aria-labelledby="setup-title">
    <Head id="setup-title" title={title} text={text} />
    <ol className="wsg-setup">{steps.map(([name, what]) => <li key={name}><h3>{name}</h3><p>{what}</p></li>)}</ol>
    {note && <p className="wsg-note">{note}</p>}
  </section>;
}
