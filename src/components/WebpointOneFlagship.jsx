import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import SystemLogo from './SystemLogo';
import UsdHint from './UsdHint';
import { oneGroups, oneModules } from '../screen/Pages/webpointOneContent';
import './WebpointOneFlagship.css';

const PRICE = 10999;

/** Webpoint One, our main system, shown on its own above the four single-business systems. */
export default function WebpointOneFlagship() {
  // Phones start on one department, because all 27 apps would be a very long list there.
  const [group, setGroup] = useState(() => (window.matchMedia('(max-width: 640px)').matches ? oneGroups[0].name : null));
  const [appId, setAppId] = useState(null);

  const current = oneGroups.find((g) => g.name === group);
  const app = oneModules.find((m) => m.id === appId);
  const pickGroup = (name) => { setGroup(name); setAppId(null); };
  const isOn = (m) => !current || current.modules.includes(m);

  return (
    <section id="webpoint-one-flagship" className="wof" aria-labelledby="wof-title">
      <div className="wof-panel">
        <div className="wof-top">
          <div className="wof-copy">
            <p className="wof-brand"><SystemLogo id="webpoint-one" size={52} /><span>Webpoint <b>One</b></span></p>
            <h2 id="wof-title">One system runs the whole company.</h2>
            <p className="wof-lead">
              Our main business system. Sales, stock, factory, accounts and staff all work from the same records, in every branch.
            </p>
            <div className="wof-actions">
              <Link to="/webpoint-one" className="wof-btn wof-btn--main">Explore Webpoint One</Link>
              <Link to="/order?product=webpoint-one" className="wof-btn">Start 14-day free trial</Link>
            </div>
            <p className="wof-price">
              From <b>LKR {PRICE.toLocaleString('en-US')}</b> a month
              <UsdHint lkr={PRICE} per="month" style={{ margin: '4px 0 0', fontSize: 13, color: '#59628f' }} />
            </p>
          </div>
          <Link to="/webpoint-one" className="wof-shot" tabIndex={-1} aria-hidden="true">
            <img src="/images/webpoint-one/flagship.webp" alt="" width="1901" height="961" loading="lazy" />
          </Link>
        </div>

        <div className="wof-apps">
          <div className="wof-side">
            <h3>{oneModules.length} apps in one place</h3>
            <div className="wof-groups" role="group" aria-label="Show apps by department">
              <button type="button" aria-pressed={!group} onClick={() => pickGroup(null)}>All apps</button>
              {oneGroups.map((g) => (
                <button key={g.name} type="button" aria-pressed={group === g.name} onClick={() => pickGroup(g.name)}>{g.name}</button>
              ))}
            </div>
          </div>
          <div className="wof-main">
            <div className="wof-grid">
              {oneModules.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`wof-app ${isOn(m) ? '' : 'is-off'}`}
                    style={{ '--c': m.color }}
                    aria-pressed={appId === m.id}
                    onClick={() => { if (!isOn(m)) setGroup(null); setAppId(m.id); }}
                  >
                    <i><Icon /></i>
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="wof-info" aria-live="polite">
              {app
                ? <><b>{app.name}.</b> {app.description}</>
                : <><b>{current ? `${current.name}.` : 'Choose any app.'}</b> {current ? current.text : 'See what it does for your team.'}</>}
              <Link to="/webpoint-one#preview">Try the demo <FiArrowRight /></Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
