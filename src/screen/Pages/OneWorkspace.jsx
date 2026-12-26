import { useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiBarChart2, FiCheck, FiDownload, FiGrid, FiMoon, FiPlus, FiRefreshCw, FiSearch, FiStar, FiSun, FiX } from 'react-icons/fi';
import { oneModules, oneRoles, oneBranches, oneSample } from './webpointOneContent';
import s from './OneWorkspace.module.css';

export default function OneWorkspace() {
  const [dark,setDark]=useState(false);
  const [role,setRole]=useState('Administrator');
  const [branch,setBranch]=useState('All branches');
  const [moduleId,setModuleId]=useState(null);
  const [workspace,setWorkspace]=useState(null);
  const [search,setSearch]=useState('');
  const [tab,setTab]=useState('All applications');
  const [pinned,setPinned]=useState(['inventory','reports']);
  const [recent,setRecent]=useState([]);
  const [view,setView]=useState('interactive');
  const [referenceImage,setReferenceImage]=useState('');
  const [records,setRecords]=useState({});
  const [form,setForm]=useState(null);
  const [message,setMessage]=useState('');
  const content=useRef(null);
  const modules=oneModules.filter(m=>oneRoles[role].includes(m.id));
  const selected=modules.find(m=>m.id===moduleId);
  const key=`${moduleId}/${workspace}`;
  const sample=selected&&workspace?oneSample(moduleId,workspace):null;
  const rows=sample?(records[key]||sample.rows).filter(row=>(branch==='All branches'||row.branch===branch)&&[...row.values,row.branch].join(' ').toLowerCase().includes(search.toLowerCase())):[];
  const visible=modules.filter(m=>(tab==='All applications'||(tab==='Pinned'?pinned:recent).includes(m.id))&&`${m.name} ${m.items.join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  function navigate(id=null,item=null) {
    setModuleId(id);setWorkspace(item);setSearch('');setForm(null);setMessage('');setReferenceImage('');
    if(id)setRecent(list=>[id,...list.filter(x=>x!==id)].slice(0,12));
    if(content.current)content.current.scrollTop=0;
  }
  function switchRole(next) {setRole(next);navigate();setTab('All applications');setMessage('Sample role preview changed. This is a demonstration, not a live sign-in.');}
  function togglePin(id){setPinned(list=>list.includes(id)?list.filter(x=>x!==id):[...list,id]);}
  function save(event) {
    event.preventDefault();
    const values=form.values.map(v=>v.trim());
    if(values.some(v=>!v)){setMessage('Complete each field before saving the sample.');return;}
    const row={id:`sample-${Date.now()}`,branch:form.branch,values};
    setRecords(previous=>({...previous,[key]:[row,...(previous[key]||sample.rows)]}));setForm(null);
    setMessage('Sample record added in this preview only. No live business record was created.');
  }
  function exportRows(){
    const csv=[['Branch',...sample.columns],...rows.map(row=>[row.branch,...row.values])].map(row=>row.map(value=>`"${String(value).replaceAll('"','""').replace(/^[=+@-]/,"'$&")}"`).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const a=document.createElement('a');a.href=url;a.download='webpoint-one-sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage('Visible sample records exported.');
  }
  function reset(){setRecords({});setPinned(['inventory','reports']);setRecent([]);setBranch('All branches');setRole('Administrator');setDark(false);setView('interactive');setTab('All applications');navigate();setMessage('Demo reset.');}
  const reference=selected&&({finance:'finance',inventory:'inventory',crm:'crm',hr:'hr',purchasing:'purchasing',delivery:'delivery',admin:'administration'})[selected.id];
  const roleImage=({'HR Manager':'hr-role','Cashier':'cashier-role','Accountant':'accountant-role','Branch Manager':'manager-role'})[role];
  const screenshot=referenceImage||reference||(!dark?'applications-light':roleImage||'applications-dark');
  const referenceOptions=['applications-light','applications-dark','applications-light-full','applications-dark-full','finance','inventory','crm','hr','purchasing','delivery','administration','manager-role','cashier-role','accountant-role','hr-role','hr-administration'];
  const heading=workspace||selected?.name||'Applications';
  return <section id="preview" className={s.showcase} aria-labelledby="one-demo-heading">
    <div className={s.previewHeading}><div><span>EXPLORE WEBPOINT ONE</span><h2 id="one-demo-heading">One workspace. Every part of your business.</h2></div><div className={s.viewSwitch} role="group" aria-label="ERP preview mode"><button aria-pressed={view==='interactive'} onClick={()=>setView('interactive')}>Try the demo</button><button aria-pressed={view==='screenshots'} onClick={()=>setView('screenshots')}>Reference screens</button></div></div>
    <div className={s.frame} data-theme={dark?'dark':'light'}>
      <aside className={s.sidebar}><div className={s.logo}><b>W</b><span>Webpoint <em>One</em></span></div><div className={s.workspaceBadge}><i/>Business workspace <small>ERP</small></div>
        <nav className={s.navigation} aria-label="Webpoint One demo navigation"><button aria-current={!selected?'page':undefined} onClick={()=>navigate()}><FiGrid/>Applications</button><button aria-current={workspace==='Dashboard'&&selected?.id==='reports'?'page':undefined} onClick={()=>navigate('reports','Dashboard')} disabled={!oneRoles[role].includes('reports')}><FiBarChart2/>Overview</button><span>YOUR WORKSPACE</span>{modules.map(m=><button aria-current={selected?.id===m.id?'page':undefined} key={m.id} onClick={()=>navigate(m.id)}><m.icon/>{m.name}</button>)}</nav>
        <label className={s.role}>Preview role<select value={role} onChange={e=>switchRole(e.target.value)} aria-label="Preview role">{Object.keys(oneRoles).map(name=><option key={name}>{name}</option>)}</select><small>Sample access view</small></label>
      </aside>
      <div className={s.surface}><div className={s.topbar}><span><FiGrid/>{heading}</span><div><button className={s.iconButton} onClick={()=>setDark(!dark)} aria-label={dark?'Switch demo to light mode':'Switch demo to dark mode'}>{dark?<FiSun/>:<FiMoon/>}</button><select aria-label="Demo branch" value={branch} onChange={e=>setBranch(e.target.value)}>{oneBranches.map(name=><option key={name}>{name}</option>)}</select></div></div>
        <div className={s.content} ref={content} tabIndex={0} aria-label="ERP demo content">
          {view==='screenshots'?<div className={s.reference}><p>Supplied product reference · screenshots retain their original theme.</p><select aria-label="Reference image" value={screenshot} onChange={e=>setReferenceImage(e.target.value)}>{referenceOptions.map(name=><option key={name} value={name}>{name.replaceAll('-',' ')}</option>)}</select><img src={`/images/webpoint-one/${screenshot}.png`} alt={`Webpoint One ${screenshot.replaceAll('-',' ')} reference screen`}/><a href={`/images/webpoint-one/${screenshot}.png`} target="_blank" rel="noreferrer">Open full-size reference<FiArrowRight/></a></div>:<>
          <div className={s.breadcrumb}><button onClick={()=>navigate()}>Workspace</button>{selected&&<><span>/</span><button onClick={()=>navigate(selected.id)}>{selected.name}</button></>}{workspace&&<><span>/</span>{workspace}</>}</div>
          {!selected?<><div className={s.intro}><span>YOUR BUSINESS, CONNECTED</span><h3>Everything you need.<br/>One workspace<span>.</span></h3><p>Explore {modules.length} business apps as {role.toLowerCase()}.</p></div>
            <div className={s.toolbar}><div className={s.tabs} role="group" aria-label="Application list">{['All applications','Pinned','Recent'].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>setTab(name)}>{name}{name==='All applications'&&<b>{modules.length}</b>}</button>)}</div><Search value={search} setValue={setSearch} label="Find an application"/></div>
            <div className={s.appGrid}>{visible.map(m=><article className={s.appCard} key={m.id}><button className={s.pin} aria-label={`${pinned.includes(m.id)?'Unpin':'Pin'} ${m.name}`} aria-pressed={pinned.includes(m.id)} onClick={()=>togglePin(m.id)}><FiStar/></button><button className={s.appOpen} onClick={()=>navigate(m.id)}><span className={s.appIcon} style={{backgroundColor:m.color}}><m.icon/></span><h4>{m.name}</h4><p>{m.description}</p><span className={s.appMeta}>{m.items.length} {m.items.length===1?'screen':'screens'}<FiArrowRight/></span></button></article>)}</div>{!visible.length&&<p className={s.empty}>No applications here yet. Try a different search or open an app from All applications.</p>}
            <div className={s.workflow}><FiGrid/><div><strong>A connected workflow</strong><p>Purchases → Manufacturing → Inventory → Sales → Finance</p></div></div>
          </>:!workspace?<><div className={s.moduleIntro}><span className={s.appIcon} style={{backgroundColor:selected.color}}><selected.icon/></span><div><small>YOUR APPLICATION</small><h3>{selected.name}</h3><p>{selected.description}</p></div></div><div className={s.moduleGrid}>{selected.items.map(item=><button key={item} onClick={()=>navigate(selected.id,item)}><selected.icon/><span><strong>{item}</strong><small>Open {item.toLowerCase()}</small></span><FiArrowRight/></button>)}</div></>:<>
            <div className={s.recordHeading}><div><button className={s.back} onClick={()=>navigate(selected.id)}><FiArrowLeft/>All {selected.name} workspaces</button><h3>{workspace}</h3><p>Illustrative {selected.name.toLowerCase()} records · {branch.toLowerCase()}</p></div><button className={s.primary} onClick={()=>setForm({values:sample.columns.map(()=>''),branch:branch==='All branches'?'Head Office':branch})}><FiPlus/>Add sample</button></div>
            {form&&<form className={s.form} onSubmit={save}><div className={s.recordHeading}><h4>New sample record</h4><button type="button" className={s.iconButton} aria-label="Close sample form" onClick={()=>setForm(null)}><FiX/></button></div><div className={s.fields}>{sample.columns.map((label,index)=><label key={label}>{label}<input required maxLength="100" type={/LKR|Quantity|On hand|Points/.test(label)?'number':'text'} min="0" step="any" value={form.values[index]} onChange={e=>setForm({...form,values:form.values.map((v,i)=>i===index?e.target.value:v)})}/></label>)}<label>Branch<select value={form.branch} onChange={e=>setForm({...form,branch:e.target.value})}>{oneBranches.slice(1).map(name=><option key={name}>{name}</option>)}</select></label></div><button className={s.primary}><FiCheck/>Save sample</button><p>No live records, payments or messages are created.</p></form>}
            <div className={s.toolbar}><Search value={search} setValue={setSearch} label="Search sample records"/><button className={s.secondary} onClick={exportRows}><FiDownload/>Export sample CSV</button></div><div className={s.tableWrap}><table><caption className={s.tableCaption}>{workspace} · illustrative module data</caption><thead><tr>{sample.columns.map(name=><th key={name}>{name}</th>)}<th>Branch</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}>{row.values.map((value,index)=><td key={index}>{index===0?<strong>{value}</strong>:value}</td>)}<td>{row.branch}</td></tr>)}</tbody></table>{!rows.length&&<p className={s.empty}>No sample records match this branch and search.</p>}</div>
          </>}
          </>}
          <p className={s.message} role="status">{message||'Interactive preview with illustrative data. Changes reset on reload.'}</p>
        </div><div className={s.insideFooter}><span>Webpoint One</span><span>One workspace. Every part of your business.</span></div>
      </div>
    </div><div className={s.caption}><span>Sample workspace · no live business records or payments</span><button onClick={reset}><FiRefreshCw/>Reset demo</button></div>
  </section>;
}
function Search({value,setValue,label}){return <label className={s.search}><FiSearch/><input aria-label={label} placeholder={label+'…'} value={value} onChange={e=>setValue(e.target.value)}/></label>;}
