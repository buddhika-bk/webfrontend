import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { userAPI, chatAPI, packagesAPI, staffAPI, teamChatAPI } from '../../services/api';
import './AdminDashboard.css';
import AdminOrders from '../orders/AdminOrders';
import AdminInsights from './AdminInsights';
import AdminUsersPanel from './AdminUsersPanel';
import StaffPanel from './StaffPanel';
import ProjectInvoices from './ProjectInvoices';
import ProjectTeam from './ProjectTeam';
import ProgressReview from './ProgressReview';
import TeamChat from './TeamChat';
import DailyDiary from './DailyDiary';
import StaffProfile from './StaffProfile';
import UserAvatar from '../../../components/glass/UserAvatar';
import NotificationBell, { TEAM_FILTERS } from '../client/NotificationBell';
import Attachments, { PendingFiles } from '../../../components/glass/Attachments';
import { IoAttach, IoBookOutline, IoPersonCircleOutline } from 'react-icons/io5';
import { IoShieldCheckmarkOutline as FiShield } from 'react-icons/io5';
import {
  IoGridOutline as FiGrid, IoCartOutline as FiShoppingCart, IoCubeOutline as FiPackage, IoChatbubbleEllipsesOutline as FiMessageSquare, IoPeopleOutline as FiUsers, IoSearchOutline as FiSearch, IoLogOutOutline as FiLogOut, IoChatbubblesOutline as FiMessageCircle,
} from 'react-icons/io5';
import Ico from '../../../components/glass/AppIcon';
import AdminServiceOrders from './AdminServiceOrders';

const POLL_MS = 3000;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats,  setStats]  = useState(null);
  const [recent, setRecent] = useState([]);
  const [convs,  setConvs]  = useState([]);
  const [pkgs,   setPkgs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(() => { const t = new URLSearchParams(window.location.search).get('tab'); return t === 'projects' ? 'packages' : t || 'overview'; });
  const [orderQuery, setOrderQuery] = useState({ q: '', n: 0 });
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);
  const openOrders = (q = '') => { setOrderQuery((o) => ({ q, n: o.n + 1 })); setTab('orders'); };
  const [userQuery, setUserQuery] = useState(() => { const p = new URLSearchParams(window.location.search); return { type: p.get('userType') || '', id: p.get('user') || '', n: 0 }; });
  // Open whatever a notification points at (the feed only contains things this person may see)
  const [focusPkg, setFocusPkg] = useState({ id: null, n: 0 });
  const [focusChat, setFocusChat] = useState({ id: null, n: 0 });
  const openNotification = (n) => {
    if (n.tab === 'orders') return openOrders(n.orderNo || '');
    if (n.tab === 'users') return openUsers('', n.userId || '');
    if (n.tab === 'packages' && n.projectId) setFocusPkg((f) => ({ id: n.projectId, n: f.n + 1 }));
    if (n.tab === 'messages' && n.userId) setFocusChat((f) => ({ id: n.userId, n: f.n + 1 }));
    setTab(n.tab);
  };
  const openUsers = (type = '', id = '') => { setUserQuery((u) => ({ type, id, n: u.n + 1 })); setTab('users'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Role-based access: admins get everything, staff get their role's permissions
  const [access, setAccess] = useState(null);
  const can = (p) => !!access && (access.isAdmin || access.permissions.includes(p));
  useEffect(() => {
    // An admin can change a role at any time, so signed-in staff re-check theirs while they work
    const check = (first) => staffAPI.me()
      .then((r) => setAccess((cur) => (cur && JSON.stringify(cur) === JSON.stringify(r.data) ? cur : r.data)))
      .catch(() => { if (first) setAccess({ isAdmin: user?.userType === 'admin', permissions: [], role: null }); });
    check(true);
    if (user?.userType === 'admin') return undefined;
    const t = setInterval(check, 30000, false);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (access) fetchAll(); }, [access]);

  // Team chat unread badge (polls while the chat tab is closed; the chat screen reports its own count)
  const [chatUnread, setChatUnread] = useState(0);
  useEffect(() => {
    if (!access || tab === 'team-chat') return undefined;
    const tick = () => teamChatAPI.unread().then((r) => setChatUnread(r.data.unread || 0)).catch(() => {});
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, [access, tab]);

  const fetchAll = async () => {
    try {
      const none = (d) => Promise.resolve({ data: d });
      const [sR, uR, cR] = await Promise.all([
        can('users.view') ? userAPI.getUserStats() : none({ stats: null }),
        can('users.view') ? userAPI.getAllUsers({ limit: 8 }) : none({ users: [] }),
        can('messages.view') ? chatAPI.adminGetConversations().catch(() => ({ data: { conversations: [] } })) : none({ conversations: [] })
      ]);
      setStats(sR.data.stats);
      setRecent([...(uR.data.users || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8));
      setConvs(cR.data.conversations);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchPackages = async () => {
    try {
      const res = await packagesAPI.adminGetAll();
      setPkgs(res.data.packages);
    } catch {}
  };

  useEffect(() => { if (tab === 'packages') fetchPackages(); }, [tab]);

  const statCards = stats ? [
    { label:'Total Users',   val:stats.totalUsers,         color:'#0ea5e9', bg:'#f0f9ff', icon:<Ico g="👥" /> },
    { label:'Personal',      val:stats.personalUsers,      color:'#8b5cf6', bg:'#f5f3ff', icon:<Ico g="👤" /> },
    { label:'Business',      val:stats.businessUsers,      color:'#f59e0b', bg:'#fffbeb', icon:<Ico g="🏢" /> },
    { label:'Active',        val:stats.activeUsers,        color:'#10b981', bg:'#ecfdf5', icon:<Ico g="✓" />  },
    { label:'Verified',      val:stats.verifiedUsers,      color:'#0369a1', bg:'#e0f2fe', icon:<Ico g="✉" />  },
    { label:'New (30d)',     val:stats.newUsersLast30Days, color:'#ef4444', bg:'#fef2f2', icon:<Ico g="📅" /> },
  ] : [];

  const allNav = [
    { id:'overview',  icon:<FiGrid/>,          label:'Overview',        perm:'overview.view' },
    { id:'orders',    icon:<FiShoppingCart/>,  label:'Orders & Trials', group:'Sales',      perm:'orders.view' },
    { id:'packages',  icon:<FiPackage/>,       label:'Projects',        group:'Sales',      perm:'packages.view' },
    { id:'users',     icon:<FiUsers/>,         label:'Users',           group:'Engagement', perm:'users.view' },
    { id:'messages',  icon:<FiMessageSquare/>, label:'Messages',        group:'Engagement', perm:'messages.view' },
    { id:'team-chat', icon:<FiMessageCircle/>, label:'Team Chat',       group:'Team',       team:true },
    { id:'diary',     icon:<IoBookOutline/>,   label:'Daily Diary',     group:'Team',       team:true },
    { id:'staff',     icon:<FiShield/>,        label:'Staff & Roles',   group:'Team',       admin:true },
    { id:'profile',   icon:<IoPersonCircleOutline/>, label:'My Profile', group:'Account',    team:true },
  ];
  const navItems = allNav.filter((n) => (n.team ? true : n.admin ? access?.isAdmin : can(n.perm)));
  useEffect(() => {
    if (access && navItems.length && !navItems.some((n) => n.id === tab)) setTab(navItems[0].id);
  }, [access, tab]);

  if (loading || !access) return (
    <div className="adm-loading"><div className="adm-spinner"/><p>Loading…</p></div>
  );

  return (
    <div className="adm-shell">
      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="adm-brand-icon"><Ico g="⚡" /></span>
          <div><span className="adm-brand-name">WebPoint</span><span className="adm-brand-tag">{access.isAdmin ? 'Admin' : 'Team'}</span></div>
        </div>
        <nav className="adm-nav">
          {navItems.map((n, i) => (
            <React.Fragment key={n.id}>
              {n.group && n.group !== navItems[i-1]?.group && <span className="adm-nav-group">{n.group}</span>}
              <button
                className={`adm-nav-btn ${tab===n.id?'active':''}`}
                onClick={() => (n.id==='users' ? openUsers() : setTab(n.id))}>
                <span className="adm-nav-icon">{n.icon}</span>
                <span>{n.label}</span>
                {n.id==='team-chat' && chatUnread>0 && tab!=='team-chat' && <span className="adm-nav-badge">{chatUnread}</span>}
                {tab===n.id && <span className="adm-nav-dot"/>}
              </button>
            </React.Fragment>
          ))}
        </nav>
        <div className="adm-sidebar-foot">
          <button type="button" className="adm-user-chip" onClick={() => setTab('profile')} title="Edit my profile">
            <UserAvatar user={user} className="adm-user-av" style={access.role ? { background: access.role.color } : undefined} />
            <div>
              <span className="adm-user-email">{user?.staffDetails?.fullName || user?.email}</span>
              <span className="adm-user-role">{access.isAdmin ? 'Administrator' : access.role?.name || 'Staff'}</span>
            </div>
          </button>
          <button className="adm-logout" onClick={()=>{const staff=user?.userType==='staff';logout();navigate(staff?'/staff/login':'/admin/login');}}><FiLogOut/> Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main className="adm-main">
        <div className="adm-topbar">
          {can('orders.view') ? <form className="adm-search" onSubmit={(e)=>{e.preventDefault(); openOrders(search.trim());}}>
            <FiSearch/>
            <input ref={searchRef} value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search orders, businesses, phone…" aria-label="Search orders"/>
            <kbd>Ctrl K</kbd>
          </form> : <span />}
          <div className="adm-topbar-right">
            <h1>{navItems.find(n=>n.id===tab)?.label || 'Overview'}</h1>
            <span className="adm-topbar-date">{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</span>
            <NotificationBell filters={TEAM_FILTERS} poll={30000} onOpen={openNotification} />
          </div>
        </div>

        <div className="adm-content">
          {(tab==='messages' || tab==='packages') && (
            <div className="adm-stats-grid">
              {statCards.map((s,i) => (
                <div className="adm-stat-card" key={i} style={{'--acc':s.color,'--sbg':s.bg,animationDelay:`${i*.06}s`}}>
                  <div className="adm-stat-icon-box">{s.icon}</div>
                  <div><p className="adm-stat-label">{s.label}</p><p className="adm-stat-val">{s.val ?? 0}</p></div>
                </div>
              ))}
            </div>
          )}

          {!access.isAdmin && tab==='overview' && (
            <div className="adm-role-banner" style={{ '--rc': access.role?.color || '#5e5ce6' }}>
              <span>Signed in as <b>{access.role?.name || 'Staff'}</b></span>
              <span>You can access: {navItems.map((n) => n.label).join(' · ')}</span>
            </div>
          )}
          {tab==='overview' && can('orders.view') && <AdminInsights userStats={stats} onOpenOrder={openOrders}/>}
          {tab==='overview' && can('users.view') && <AdminOverview recent={recent} openUsers={openUsers} onRefresh={fetchAll}/>}
          {tab==='messages' && <div className={can('messages.reply') ? '' : 'adm-readonly'}><AdminMessages convs={convs} onRefresh={fetchAll} focus={focusChat}/></div>}
          {tab==='packages' && <div><AdminPackages pkgs={pkgs} onRefresh={fetchPackages} focus={focusPkg} canManage={can('packages.manage') && can('users.view')} can={can} isAdmin={access.isAdmin}/></div>}
          {tab==='orders'   && <><AdminServiceOrders key={`so-${orderQuery.n}`} search={orderQuery.q} readOnly={!can('orders.manage')}/><AdminOrders key={orderQuery.n} initialSearch={/^SO-/.test(orderQuery.q) ? '' : orderQuery.q} readOnly={!can('orders.manage')}/></>}
          {tab==='users'    && <AdminUsersPanel key={userQuery.n} initialType={userQuery.type} initialUserId={userQuery.id} onOpenOrders={can('orders.view') ? openOrders : undefined} canManage={can('users.manage')} isAdmin={access.isAdmin}/>}
          {tab==='staff'    && access.isAdmin && <StaffPanel/>}
          {tab==='team-chat' && <TeamChat me={user} onUnread={setChatUnread}/>}
          {tab==='diary'    && <DailyDiary/>}
          {tab==='profile'  && <StaffProfile access={access}/>}
          {navItems.length === 0 && <div className="ord-empty">Your role has no access yet. Ask an admin to give your role permissions.</div>}
        </div>
      </main>
    </div>
  );
}

/* ── Overview ─────────────────────────────────────── */
function AdminOverview({ recent, openUsers, onRefresh }) {
  return (
    <div className="adm-overview">
      <div className="adm-section-card">
        <div className="adm-section-head">
          <h2>Recent Users</h2>
          <button className="adm-link-btn" onClick={()=>openUsers()}>View All <Ico g="→" /></button>
        </div>
        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead>
              <tr>{['Email','Type','Name / Company','Status','Joined',''].map(h=><th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {recent.map(u => (
                <tr key={u._id}>
                  <td className="adm-td-em">{u.email}</td>
                  <td><span className={`adm-type-badge adm-type-${u.userType}`}>{u.userType}</span></td>
                  <td>{u.userType==='personal'?`${u.personalDetails?.firstName||''} ${u.personalDetails?.lastName||''}`.trim()||'—':u.businessDetails?.companyName||'—'}</td>
                  <td><span className={`adm-status-badge ${u.isActive?'adm-s-active':'adm-s-inactive'}`}>{u.isActive?'Active':'Inactive'}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td><button className="adm-view-btn" onClick={()=>openUsers('', u._id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-section-card">
        <div className="adm-section-head"><h2>Quick Actions</h2></div>
        <div className="adm-quick-grid">
          {[
            {icon:<Ico g="👥" />,label:'All Users',       fn:()=>openUsers()},
            {icon:<Ico g="👤" />,label:'Personal Users',  fn:()=>openUsers('personal')},
            {icon:<Ico g="🏢" />,label:'Business Users',  fn:()=>openUsers('business')},
            {icon:<Ico g="🔄" />,label:'Refresh Data',    fn:onRefresh},
          ].map((a,i)=>(
            <button key={i} className="adm-quick-btn" onClick={a.fn}>
              <span className="adm-quick-icon">{a.icon}</span><span>{a.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Messages ─────────────────────────────────────── */
function AdminMessages({ convs, onRefresh, focus }) {
  const [sel, setSel]         = useState(null);
  const [msgs, setMsgs]       = useState([]);
  const [input, setInput]     = useState('');
  const [sending, setSending] = useState(false);
  const [files, setFiles]     = useState([]);
  const [chatErr, setChatErr] = useState('');
  const [lastTime, setLastTime] = useState(new Date().toISOString());
  const bottomRef             = useRef(null);
  const fileRef               = useRef(null);
  const addFiles = (list) => { setChatErr(''); setFiles((f) => [...f, ...list].slice(0, 5)); };
  const pollRef               = useRef(null);
  // Opened from a notification: select that customer's conversation
  useEffect(() => {
    if (!focus?.id) return;
    const c = convs.find((x) => String(x.userId?._id) === String(focus.id));
    if (c) setSel(c);
  }, [focus?.n, convs.length]);

  const loadMsgs = async (conv) => {
    try {
      const res = await chatAPI.adminGetMessages(conv.userId._id);
      setMsgs(res.data.messages || []);
      setLastTime(res.data.serverTime || new Date().toISOString());
    } catch {}
  };

  useEffect(() => {
    if (!sel) return;
    loadMsgs(sel);
    pollRef.current = setInterval(async () => {
      try {
        const res = await chatAPI.adminPoll(sel.userId._id, lastTime);
        if (res.data.messages?.length > 0) {
          setMsgs(prev => {
            const ids = new Set(prev.map(m=>m._id));
            const fresh = res.data.messages.filter(m=>!ids.has(m._id));
            return fresh.length>0 ? [...prev,...fresh] : prev;
          });
          setLastTime(res.data.serverTime);
        }
      } catch {}
    }, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [sel?._id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:'smooth'}); }, [msgs]);

  const send = async () => {
    const text = input.trim();
    if ((!text && !files.length) || !sel || sending) return;
    const outgoing = files;
    setSending(true); setInput(''); setFiles([]); setChatErr('');
    try {
      const res = await chatAPI.adminSendMessage(sel.userId._id, text, outgoing);
      setMsgs(prev => [...prev, res.data.message]);
      setLastTime(new Date().toISOString());
    } catch (e) { setInput(text); setFiles(outgoing); setChatErr(e.response?.data?.message || 'Message not sent.'); }
    finally { setSending(false); }
  };

  const getName = (conv) => {
    const u = conv.userId;
    if (!u) return 'Unknown';
    return u.userType==='personal'
      ? `${u.personalDetails?.firstName||''} ${u.personalDetails?.lastName||''}`.trim()||u.email
      : u.businessDetails?.companyName||u.email;
  };

  const fmtTime = d => new Date(d).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});

  return (
    <div className="adm-msg-shell">
      {/* Conv list */}
      <div className="adm-conv-panel">
        <div className="adm-conv-head">
          <h3>Conversations</h3>
          <span className="adm-conv-count">{convs.length}</span>
        </div>
        <div className="adm-conv-list">
          {convs.length===0 && <div className="adm-conv-empty">No conversations yet</div>}
          {convs.map(c => (
            <div key={c._id} className={`adm-conv-item ${sel?._id===c._id?'active':''}`} onClick={()=>setSel(c)}>
              <div className="adm-conv-av">{getName(c).charAt(0).toUpperCase()}</div>
              <div className="adm-conv-info">
                <span className="adm-conv-name">{getName(c)}</span>
                <span className={`adm-conv-type adm-type-${c.userId?.userType}`}>{c.userId?.userType}</span>
                {c.lastMessage && <span className="adm-conv-preview">{c.lastMessage.content?.slice(0,38)}{c.lastMessage.content?.length>38?'…':''}</span>}
              </div>
              {c.unreadByAdmin>0 && <span className="adm-conv-unread">{c.unreadByAdmin}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="adm-chat-pane">
        {!sel ? (
          <div className="adm-chat-empty"><span><Ico g="💬" /></span><p>Select a conversation</p></div>
        ) : (
          <>
            <div className="adm-chat-head">
              <div className="adm-chat-av">{getName(sel).charAt(0).toUpperCase()}</div>
              <div>
                <span className="adm-chat-name">{getName(sel)}</span>
                <span className="adm-chat-email">{sel.userId?.email}</span>
              </div>
              <a href={`/admin/users/${sel.userId?._id}`} className="adm-view-profile">View Profile <Ico g="→" /></a>
            </div>

            <div className="adm-chat-msgs">
              {msgs.map(m => {
                const isAdmin = m.senderType==='admin';
                return (
                  <div key={m._id} className={`adm-msg-row ${isAdmin?'adm-msg-row--me':'adm-msg-row--them'}`}>
                    <div className={`adm-bubble ${isAdmin?'adm-bubble--me':'adm-bubble--them'}`}>
                      {m.attachments?.length > 0 && <Attachments compact attachments={m.attachments} urlFor={(a) => chatAPI.adminFilePath(sel.userId._id, m._id, a._id)} />}
                      {m.content && <p>{m.content}</p>}
                      <span className="adm-bubble-time">{fmtTime(m.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef}/>
            </div>

            {chatErr && <div className="adm-chat-err" role="alert">{chatErr}</div>}
            <PendingFiles files={files} onRemove={(i) => setFiles((f) => f.filter((_, j) => j !== i))} />
            <div className="adm-chat-input-row">
              <button type="button" className="adm-chat-attach" onClick={() => fileRef.current?.click()} disabled={sending || files.length >= 5} title="Attach images or files" aria-label="Attach images or files"><IoAttach /></button>
              <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles([...e.target.files]); e.target.value = ''; }} />
              <input className="adm-chat-input" value={input} onChange={e=>setInput(e.target.value)}
                onPaste={(e) => { const p = [...e.clipboardData.files]; if (p.length) { e.preventDefault(); addFiles(p); } }}
                onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()} placeholder={`Reply to ${getName(sel)}…`} disabled={sending}/>
              <button className="adm-chat-send" onClick={send} disabled={(!input.trim() && !files.length)||sending}>
                {sending?'…':<Ico g="➤" />}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Projects ─────────────────────────────────────── */
function AdminPackages({ pkgs, onRefresh, canManage = true, can = () => true, isAdmin = true, focus }) {
  const [selPkg,    setSelPkg]    = useState(null);
  const [view,      setView]      = useState('list'); // list | detail
  const [modal,     setModal]     = useState(null);   // null | 'progress' | 'invoice' | 'agreement' | 'hold' | 'create'
  const [users,     setUsers]     = useState([]);
  const [toast,     setToast]     = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [search,    setSearch]    = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3500); };
  const seeClient = can('projects.client');
  const projManage = !!selPkg && (isAdmin || (can('packages.manage') && selPkg.canLead));

  useEffect(() => {
    if (!canManage) return; // customer list is only needed to create packages
    userAPI.getAllUsers({ limit: 100 }).then(r => setUsers(r.data.users || [])).catch(()=>{});
  }, [canManage]);

  // Form states
  const [progressForm, setProgressForm] = useState({ progress:0, status:'', note:'', tasks:[], recentUpdates:[] });
  const [invoiceForm,  setInvoiceForm]  = useState({ description:'', amount:'', dueDate:'' });
  const [agForm,       setAgForm]       = useState({ title:'', description:'', terms:'', expiryDate:'', file:null });
  const [holdForm,     setHoldForm]     = useState({ isOnHold:false, reason:'', holdDate:'', expectedResumeDate:'', priority:'medium', status:'on-hold', adminNotes:'' });
  const [createForm,   setCreateForm]   = useState({ userId:'', title:'', description:'', category:'other', status:'pending', price:{amount:'',currency:'LKR',billingCycle:'one-time'}, features:'', startDate:'', expiryDate:'' });

  const openDetail = (pkg) => {
    setSelPkg(pkg);
    setProgressForm({ progress: pkg.progress||0, status: pkg.status||'', note:'', tasks: pkg.tasks||[], recentUpdates: pkg.recentUpdates||[] });
    setHoldForm({ isOnHold: pkg.holdInfo?.isOnHold||false, reason: pkg.holdInfo?.reason||'', holdDate: pkg.holdInfo?.holdDate?.slice?.(0,10)||'', expectedResumeDate: pkg.holdInfo?.expectedResumeDate?.slice?.(0,10)||'', priority: pkg.holdInfo?.priority||'medium', status: pkg.holdInfo?.status||'on-hold', adminNotes: pkg.holdInfo?.adminNotes||'' });
    setView('detail');
  };

  // Opened from a notification: show that project's detail once the list has loaded
  const focusDone = useRef(0);
  useEffect(() => {
    if (!focus?.id || focusDone.current === focus.n) return;
    const p = pkgs.find((x) => String(x._id) === String(focus.id));
    if (p) { focusDone.current = focus.n; openDetail(p); }
  }, [focus?.n, pkgs]);

  const submitProgress = async () => {
    try { setLoading(true);
      const updates = [...(progressForm.recentUpdates||[])];
      if (progressForm.note) updates.unshift(progressForm.note);
      await packagesAPI.adminUpdateProgress(selPkg._id, { progress: progressForm.progress, status: progressForm.status||undefined, note: progressForm.note||undefined, tasks: progressForm.tasks, recentUpdates: updates.slice(0,5) });
      showToast('Progress updated!'); setModal(null); await reloadPkg();
    } catch { showToast('Failed','error'); } finally { setLoading(false); }
  };

  // Reload the open project after a change, so the detail view shows it straight away
  const reloadPkg = async () => {
    const r = await packagesAPI.adminGetOne(selPkg._id).catch(() => null);
    if (r) setSelPkg(r.data.package);
    onRefresh();
  };

  const submitInvoice = async () => {
    if (!(Number(invoiceForm.amount) > 0) || !invoiceForm.description.trim()) { showToast('Add a description and an amount above zero','error'); return; }
    try { setLoading(true);
      await packagesAPI.adminAddInvoice(selPkg._id, { description: invoiceForm.description, amount: Number(invoiceForm.amount), dueDate: invoiceForm.dueDate||undefined });
      showToast('Invoice sent to the client'); setModal(null); setInvoiceForm({description:'',amount:'',dueDate:''}); await reloadPkg();
    } catch (e) { showToast(e.response?.data?.message || 'Could not send the invoice','error'); } finally { setLoading(false); }
  };

  const submitAgreement = async () => {
    if (!agForm.title) { showToast('Title required','error'); return; }
    try { setLoading(true);
      const fd = new FormData();
      fd.append('title', agForm.title);
      fd.append('description', agForm.description);
      if (agForm.terms) fd.append('terms', JSON.stringify(agForm.terms.split('\n').filter(Boolean)));
      if (agForm.expiryDate) fd.append('expiryDate', agForm.expiryDate);
      if (agForm.file) fd.append('file', agForm.file);
      await packagesAPI.adminAddAgreement(selPkg._id, fd);
      showToast('Agreement added & email sent!'); setModal(null); setAgForm({title:'',description:'',terms:'',expiryDate:'',file:null}); await reloadPkg();
    } catch { showToast('Failed','error'); } finally { setLoading(false); }
  };

  const submitHold = async () => {
    try { setLoading(true);
      await packagesAPI.adminUpdateHold(selPkg._id, holdForm);
      showToast('Hold info updated!'); setModal(null); await reloadPkg();
    } catch { showToast('Failed','error'); } finally { setLoading(false); }
  };

  const submitCreate = async () => {
    if (!createForm.userId||!createForm.title||!createForm.price.amount) { showToast('Fill required fields','error'); return; }
    try { setLoading(true);
      await packagesAPI.adminCreate({ ...createForm, price:{...createForm.price,amount:Number(createForm.price.amount)}, features: createForm.features.split('\n').filter(Boolean) });
      showToast('Project created & client emailed'); setModal(null); setCreateForm({userId:'',title:'',description:'',category:'other',status:'pending',price:{amount:'',currency:'LKR',billingCycle:'one-time'},features:'',startDate:'',expiryDate:''}); onRefresh();
    } catch { showToast('Failed','error'); } finally { setLoading(false); }
  };

  const deletePackage = async (id) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    try { await packagesAPI.adminDelete(id); showToast('Deleted'); onRefresh(); if(view==='detail') setView('list');
    } catch { showToast('Failed','error'); }
  };

  const filtered = pkgs.filter(p => {
    const name = p.userId?.userType==='personal'
      ? `${p.userId?.personalDetails?.firstName||''} ${p.userId?.personalDetails?.lastName||''}` : p.userId?.businessDetails?.companyName||'';
    const match = !search || p.title.toLowerCase().includes(search.toLowerCase()) || name.toLowerCase().includes(search.toLowerCase()) || p.userId?.email?.toLowerCase().includes(search.toLowerCase());
    const statusMatch = !filterStatus || p.status===filterStatus;
    return match && statusMatch;
  });

  const STATUS_COLORS = { active:'#10b981', 'in-progress':'#0ea5e9', pending:'#f59e0b', completed:'#8b5cf6', expired:'#ef4444', cancelled:'#64748b' };

  return (
    <div className="adm-pkgs">
      {/* Shown on <body>: the glass panels would otherwise trap fixed boxes inside the page */}
      {toast && createPortal(<div className="wpd ord-portal"><div role="status" className={`adm-toast adm-toast--${toast.type} adm-toast--fixed`}><span>{toast.type==='success'?<Ico g="✓" />:<Ico g="✕" />}</span>{toast.msg}</div></div>, document.body)}

      {view==='list' ? (
        <>
          <div className="adm-pkgs-toolbar">
            <div className="adm-pkgs-filters">
              <input className="adm-search" placeholder="Search projects, clients…" value={search} onChange={e=>setSearch(e.target.value)}/>
              <select className="adm-filter-sel" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
                <option value="">All Status</option>
                {['pending','active','in-progress','completed','expired','cancelled'].map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {canManage && <button className="adm-create-btn" onClick={()=>setModal('create')}>+ New Project</button>}
          </div>

          <div className="adm-pkgs-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>{['Project', ...(seeClient?['Client']:[]), 'Status','Progress', ...(seeClient?['Price']:[]), 'Created','Actions'].map(h=><th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.length===0 && <tr><td colSpan={7} style={{textAlign:'center',padding:'40px',color:'#94a3b8'}}>{isAdmin || pkgs.length ? 'No projects found' : 'No projects assigned to you yet. A project manager or admin adds you to a project team.'}</td></tr>}
                {filtered.map(p => {
                  const uName = p.userId?.userType==='personal'
                    ? `${p.userId?.personalDetails?.firstName||''} ${p.userId?.personalDetails?.lastName||''}`.trim()||p.userId?.email
                    : p.userId?.businessDetails?.companyName||p.userId?.email;
                  return (
                    <tr key={p._id}>
                      <td className="adm-td-em">{p.title}{p.invoices?.some((i) => i.status === 'submitted') && <span className="pin-flag">Payment to check</span>}</td>
                      {seeClient && <td>
                        <div><span style={{fontSize:'.82rem',color:'#0f172a',fontWeight:500}}>{uName}</span></div>
                        <span style={{fontSize:'.72rem',color:'#94a3b8'}}>{p.userId?.email}</span>
                      </td>}
                      <td><span className="adm-pkg-status" style={{color:STATUS_COLORS[p.status]||'#64748b',background:STATUS_COLORS[p.status]+'18'}}>{p.status}</span></td>
                      <td>
                        <div className="adm-progress-cell">
                          <div className="adm-progress-mini"><div style={{width:`${p.progress}%`,height:'100%',background:STATUS_COLORS[p.status]||'#0ea5e9',borderRadius:4,transition:'width .5s'}}/></div>
                          <span>{p.progress}%</span>
                        </div>
                      </td>
                      {seeClient && <td style={{fontWeight:600,color:'#0ea5e9'}}>{p.price?.currency} {p.price?.amount?.toLocaleString()}</td>}
                      <td style={{color:'#64748b',fontSize:'.82rem'}}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{display:'flex',gap:6}}>
                          <button className="adm-view-btn" onClick={()=>openDetail(p)}>Manage</button>
                          {isAdmin && <button className="adm-del-btn" onClick={()=>deletePackage(p._id)}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* Detail view */
        selPkg && (
          <div className="adm-pkg-detail">
            <div className="adm-detail-head">
              <button className="adm-back-btn" onClick={()=>setView('list')}><Ico g="←" /> Back</button>
              <div>
                <h2 className="adm-detail-title">{selPkg.title}</h2>
                {seeClient && selPkg.userId && <span style={{fontSize:'.82rem',color:'#64748b'}}>{selPkg.userId?.email} · {selPkg.userId?.userType}</span>}
              </div>
              <span className="adm-pkg-status" style={{color:STATUS_COLORS[selPkg.status]||'#64748b',background:(STATUS_COLORS[selPkg.status]||'#64748b')+'18'}}>{selPkg.status}</span>
            </div>

            <div className="adm-detail-grid">
              {/* Progress card */}
              <div className="adm-detail-card">
                <div className="adm-dc-head">
                  <h3>Progress</h3>
                  {projManage && <button className="adm-dc-btn" onClick={()=>setModal('progress')} title="Set progress directly (skips review)">Set directly</button>}
                </div>
                <div className="adm-dc-progress-bar"><div style={{width:`${selPkg.progress}%`,height:'100%',background:'#0ea5e9',borderRadius:8,transition:'width .6s'}}/></div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'.82rem',color:'#64748b',marginBottom:14}}>
                  <span>Overall Completion</span><strong style={{color:'#0ea5e9'}}>{selPkg.progress}%</strong>
                </div>
                {selPkg.tasks?.map((t,i)=>(
                  <div key={i} className="adm-task-row">
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'.82rem',marginBottom:4}}>
                      <span>{t.name}</span><span style={{color:'#0ea5e9',fontWeight:600}}>{t.completed}%</span>
                    </div>
                    <div className="adm-task-bar"><div style={{width:`${t.completed}%`,height:'100%',background:'linear-gradient(90deg,#0ea5e9,#0369a1)',borderRadius:4}}/></div>
                  </div>
                ))}
                {selPkg.progressNotes?.slice(-3).map((n,i)=>(
                  <div key={i} className="adm-note-item"><span><Ico g="✓" /></span><div><p>{n.note}</p><small>{new Date(n.updatedAt).toLocaleDateString()}</small></div></div>
                ))}
              </div>

              {/* Invoices card */}
              {can('invoices.view') && (
                <ProjectInvoices pkg={selPkg} canManage={isAdmin || (can('invoices.manage') && selPkg.canLead)}
                  onAdd={() => setModal('invoice')} onChanged={reloadPkg} toast={showToast} />
              )}

              {/* Agreements card */}
              {can('agreements.view') && <div className="adm-detail-card">
                <div className="adm-dc-head">
                  <h3>Agreements</h3>
                  {can('agreements.manage') && selPkg.canLead && <button className="adm-dc-btn" onClick={()=>setModal('agreement')}>Add Agreement</button>}
                </div>
                {selPkg.agreements?.length===0 && <p className="adm-dc-empty">No agreements yet</p>}
                {selPkg.agreements?.map((ag,i)=>(
                  <div key={i} className="adm-ag-item">
                    <div>
                      <span className="adm-inv-no">{ag.title}</span>
                      <span className={`adm-inv-status adm-inv-${ag.status}`}>{ag.status}</span>
                      {ag.signatureType && <span className="adm-inv-txn">Signed via: {ag.signatureType}</span>}
                      {ag.signedAt && <span className="adm-inv-due">Signed: {new Date(ag.signedAt).toLocaleDateString()}</span>}
                      {ag.rejectionReason && <span className="adm-inv-txn" style={{color:'#ef4444'}}>Reason: {ag.rejectionReason}</span>}
                    </div>
                    <div style={{display:'flex',gap:6}}>
                      {ag.fileUrl && <a href={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:3000'}${ag.fileUrl}`} target="_blank" rel="noreferrer" className="adm-dc-btn">View</a>}
                      {ag.signatureData && ag.signatureType==='digital' && (
                        <button className="adm-dc-btn" onClick={()=>{const w=window.open();w.document.write(`<img src="${ag.signatureData}" style="max-width:100%;border:1px solid #ccc;padding:20px;"/>`)}}>View Sig</button>
                      )}
                      {ag.signatureData && ag.signatureType==='image' && (
                        <a href={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:3000'}${ag.signatureData}`} target="_blank" rel="noreferrer" className="adm-dc-btn">View Sig</a>
                      )}
                    </div>
                  </div>
                ))}
              </div>}

              {/* Progress review: submit → supervisor verifies → PM approves → client */}
              <ProgressReview key={`pr-${selPkg._id}`} pkg={selPkg} isAdmin={isAdmin} can={can} toast={showToast}
                onPublished={async () => { const r = await packagesAPI.adminGetOne(selPkg._id); setSelPkg(r.data.package); onRefresh(); }} />

              {/* Team + activity (project-level access) */}
              <ProjectTeam
                key={selPkg._id}
                pkg={selPkg}
                isAdmin={isAdmin}
                canManage={isAdmin || (can('members.manage') && selPkg.canLead)}
                onMembers={(members) => { setSelPkg((p) => ({ ...p, members })); onRefresh(); }}
                toast={showToast}
              />

              {/* Hold card */}
              <div className="adm-detail-card">
                <div className="adm-dc-head">
                  <h3>Hold Status</h3>
                  {projManage && <button className="adm-dc-btn" onClick={()=>setModal('hold')}>Update Hold</button>}
                </div>
                <div className="adm-hold-info">
                  <div className="adm-hold-row"><span>On Hold</span><span className={selPkg.holdInfo?.isOnHold?'adm-hold-yes':'adm-hold-no'}>{selPkg.holdInfo?.isOnHold?'Yes':'No'}</span></div>
                  {selPkg.holdInfo?.status && <div className="adm-hold-row"><span>Status</span><span>{selPkg.holdInfo.status}</span></div>}
                  {selPkg.holdInfo?.priority && <div className="adm-hold-row"><span>Priority</span><span>{selPkg.holdInfo.priority}</span></div>}
                  {selPkg.holdInfo?.reason && <div className="adm-hold-row"><span>Reason</span><span>{selPkg.holdInfo.reason}</span></div>}
                  {selPkg.holdInfo?.expectedResumeDate && <div className="adm-hold-row"><span>Resume By</span><span>{new Date(selPkg.holdInfo.expectedResumeDate).toLocaleDateString()}</span></div>}
                  {selPkg.holdInfo?.adminNotes && <div style={{marginTop:10,padding:'10px 12px',background:'#f8fafc',borderRadius:8,fontSize:'.82rem',color:'#475569'}}>{selPkg.holdInfo.adminNotes}</div>}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* ── Modals ── */}
      {modal && createPortal(
        <div className="wpd ord-portal"><div className="dashboard-main" style={{ display: 'contents' }}><div className="adm-overlay" onClick={()=>setModal(null)}>
          <div className="adm-modal" onClick={e=>e.stopPropagation()}>

            {/* Progress modal */}
            {modal==='progress' && (
              <>
                <div className="adm-modal-head"><h2>Update Progress</h2><button onClick={()=>setModal(null)}><Ico g="✕" /></button></div>
                <div className="adm-modal-body">
                  <AdmField label="Overall Progress (%)">
                    <input type="number" min={0} max={100} value={progressForm.progress} onChange={e=>setProgressForm(p=>({...p,progress:Number(e.target.value)}))}/>
                    <input type="range" min={0} max={100} value={progressForm.progress} onChange={e=>setProgressForm(p=>({...p,progress:Number(e.target.value)}))} style={{width:'100%',marginTop:8}}/>
                  </AdmField>
                  <AdmField label="Update Status">
                    <select value={progressForm.status} onChange={e=>setProgressForm(p=>({...p,status:e.target.value}))}>
                      <option value="">Keep current</option>
                      {['pending','active','in-progress','completed','expired','cancelled'].map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </AdmField>
                  <AdmField label="Progress Note (will be emailed to user)">
                    <textarea rows={3} value={progressForm.note} onChange={e=>setProgressForm(p=>({...p,note:e.target.value}))} placeholder="Describe the latest update…"/>
                  </AdmField>
                  <AdmField label="Task Updates">
                    {progressForm.tasks.map((t,i)=>(
                      <div key={i} className="adm-task-edit-row">
                        <span style={{fontSize:'.82rem',flex:1}}>{t.name}</span>
                        <input type="number" min={0} max={100} value={t.completed} style={{width:70}}
                          onChange={e=>{const tasks=[...progressForm.tasks];tasks[i]={...tasks[i],completed:Number(e.target.value)};setProgressForm(p=>({...p,tasks}));}}/>
                        <span style={{fontSize:'.78rem',color:'#64748b'}}>%</span>
                      </div>
                    ))}
                    <button className="adm-dc-btn" style={{marginTop:8}} onClick={()=>{const name=window.prompt('Task name:');if(name)setProgressForm(p=>({...p,tasks:[...p.tasks,{name,completed:0,status:'pending'}]}));}}>+ Add Task</button>
                  </AdmField>
                </div>
                <div className="adm-modal-foot">
                  <button className="adm-modal-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  <button className="adm-modal-save" onClick={submitProgress} disabled={loading}>{loading?'…':'Save & Notify User'}</button>
                </div>
              </>
            )}

            {/* Invoice modal */}
            {modal==='invoice' && (
              <>
                <div className="adm-modal-head"><h2>Send invoice</h2><button onClick={()=>setModal(null)}><Ico g="✕" /></button></div>
                <div className="adm-modal-body">
                  <AdmField label="Description *"><input value={invoiceForm.description} onChange={e=>setInvoiceForm(p=>({...p,description:e.target.value}))} placeholder="e.g. Initial payment for website development"/></AdmField>
                  <AdmField label="Amount (LKR) *"><input type="number" min="1" step="0.01" value={invoiceForm.amount} onChange={e=>setInvoiceForm(p=>({...p,amount:e.target.value}))} placeholder="50000"/></AdmField>
                  <AdmField label="Due Date"><input type="date" value={invoiceForm.dueDate} onChange={e=>setInvoiceForm(p=>({...p,dueDate:e.target.value}))}/></AdmField>
                  {selPkg?.bank && <div className="adm-modal-note">The client pays by bank transfer to <b>{selPkg.bank.bank}</b>, {selPkg.bank.accountName}, <b>{selPkg.bank.accountNumber}</b>.</div>}
                  <div className="adm-modal-note"><Ico g="📧" /> The client gets this invoice in their dashboard and by email.</div>
                </div>
                <div className="adm-modal-foot">
                  <button className="adm-modal-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  <button className="adm-modal-save" onClick={submitInvoice} disabled={loading}>{loading?'…':'Send invoice'}</button>
                </div>
              </>
            )}

            {/* Agreement modal */}
            {modal==='agreement' && (
              <>
                <div className="adm-modal-head"><h2>Add Agreement</h2><button onClick={()=>setModal(null)}><Ico g="✕" /></button></div>
                <div className="adm-modal-body">
                  <AdmField label="Agreement Title *"><input value={agForm.title} onChange={e=>setAgForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Website Development Agreement"/></AdmField>
                  <AdmField label="Description"><textarea rows={2} value={agForm.description} onChange={e=>setAgForm(p=>({...p,description:e.target.value}))} placeholder="Brief description…"/></AdmField>
                  <AdmField label="Terms (one per line)"><textarea rows={4} value={agForm.terms} onChange={e=>setAgForm(p=>({...p,terms:e.target.value}))} placeholder={"3 rounds of revisions\n1 year support\nSEO included"}/></AdmField>
                  <AdmField label="Expiry Date"><input type="date" value={agForm.expiryDate} onChange={e=>setAgForm(p=>({...p,expiryDate:e.target.value}))}/></AdmField>
                  <AdmField label="Upload Agreement Document (PDF/DOC/Image)">
                    <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e=>setAgForm(p=>({...p,file:e.target.files[0]}))}/>
                    {agForm.file && <span style={{fontSize:'.78rem',color:'#0ea5e9'}}>📎 {agForm.file.name}</span>}
                  </AdmField>
                  <div className="adm-modal-note"><Ico g="📧" /> The user will receive an email notification to review and sign.</div>
                </div>
                <div className="adm-modal-foot">
                  <button className="adm-modal-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  <button className="adm-modal-save" onClick={submitAgreement} disabled={loading}>{loading?'…':'Add & Notify User'}</button>
                </div>
              </>
            )}

            {/* Hold modal */}
            {modal==='hold' && (
              <>
                <div className="adm-modal-head"><h2>Update Hold Status</h2><button onClick={()=>setModal(null)}><Ico g="✕" /></button></div>
                <div className="adm-modal-body">
                  <div className="adm-toggle-row">
                    <span>On Hold</span>
                    <label className="adm-switch">
                      <input type="checkbox" checked={holdForm.isOnHold} onChange={e=>setHoldForm(p=>({...p,isOnHold:e.target.checked}))}/>
                      <span className="adm-switch-track"/>
                    </label>
                  </div>
                  <AdmField label="Hold Status">
                    <select value={holdForm.status} onChange={e=>setHoldForm(p=>({...p,status:e.target.value}))}>
                      <option value="on-hold">On Hold</option>
                      <option value="pending-approval">Pending Approval</option>
                      <option value="client-review">Client Review</option>
                      <option value="resumed">Resumed</option>
                    </select>
                  </AdmField>
                  <AdmField label="Priority">
                    <select value={holdForm.priority} onChange={e=>setHoldForm(p=>({...p,priority:e.target.value}))}>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </AdmField>
                  <AdmField label="Reason"><textarea rows={2} value={holdForm.reason} onChange={e=>setHoldForm(p=>({...p,reason:e.target.value}))} placeholder="Reason for hold…"/></AdmField>
                  <AdmField label="Hold Date"><input type="date" value={holdForm.holdDate} onChange={e=>setHoldForm(p=>({...p,holdDate:e.target.value}))}/></AdmField>
                  <AdmField label="Expected Resume Date"><input type="date" value={holdForm.expectedResumeDate} onChange={e=>setHoldForm(p=>({...p,expectedResumeDate:e.target.value}))}/></AdmField>
                  <AdmField label="Admin Notes"><textarea rows={2} value={holdForm.adminNotes} onChange={e=>setHoldForm(p=>({...p,adminNotes:e.target.value}))} placeholder="Internal notes…"/></AdmField>
                </div>
                <div className="adm-modal-foot">
                  <button className="adm-modal-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  <button className="adm-modal-save" onClick={submitHold} disabled={loading}>{loading?'…':'Update Hold'}</button>
                </div>
              </>
            )}

            {/* Create package modal */}
            {modal==='create' && (
              <>
                <div className="adm-modal-head"><h2>Create Project</h2><button onClick={()=>setModal(null)}><Ico g="✕" /></button></div>
                <div className="adm-modal-body">
                  <AdmField label="Client *">
                    <select value={createForm.userId} onChange={e=>setCreateForm(p=>({...p,userId:e.target.value}))}>
                      <option value="">Select a client…</option>
                      {users.filter(u=>['personal','business'].includes(u.userType)).map(u=>(
                        <option key={u._id} value={u._id}>
                          {u.userType==='personal'?`${u.personalDetails?.firstName||''} ${u.personalDetails?.lastName||''}`.trim():u.businessDetails?.companyName||''} — {u.email}
                        </option>
                      ))}
                    </select>
                  </AdmField>
                  <AdmField label="Project Title *"><input value={createForm.title} onChange={e=>setCreateForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Enterprise POS System"/></AdmField>
                  <AdmField label="Description"><textarea rows={2} value={createForm.description} onChange={e=>setCreateForm(p=>({...p,description:e.target.value}))} placeholder="Brief description…"/></AdmField>
                  <div className="adm-field-row">
                    <AdmField label="Category">
                      <select value={createForm.category} onChange={e=>setCreateForm(p=>({...p,category:e.target.value}))}>
                        {['pos','website','software','marketing','financial','design','cloud','consulting','other'].map(c=><option key={c} value={c}>{c}</option>)}
                      </select>
                    </AdmField>
                    <AdmField label="Status">
                      <select value={createForm.status} onChange={e=>setCreateForm(p=>({...p,status:e.target.value}))}>
                        {['pending','active','in-progress'].map(s=><option key={s} value={s}>{s}</option>)}
                      </select>
                    </AdmField>
                  </div>
                  <div className="adm-field-row">
                    <AdmField label="Price (LKR) *"><input type="number" value={createForm.price.amount} onChange={e=>setCreateForm(p=>({...p,price:{...p.price,amount:e.target.value}}))}/></AdmField>
                    <AdmField label="Billing">
                      <select value={createForm.price.billingCycle} onChange={e=>setCreateForm(p=>({...p,price:{...p.price,billingCycle:e.target.value}}))}>
                        <option value="one-time">One-time</option>
                        <option value="monthly">Monthly</option>
                        <option value="annual">Annual</option>
                      </select>
                    </AdmField>
                  </div>
                  <div className="adm-field-row">
                    <AdmField label="Start Date"><input type="date" value={createForm.startDate} onChange={e=>setCreateForm(p=>({...p,startDate:e.target.value}))}/></AdmField>
                    <AdmField label="Expiry Date"><input type="date" value={createForm.expiryDate} onChange={e=>setCreateForm(p=>({...p,expiryDate:e.target.value}))}/></AdmField>
                  </div>
                  <AdmField label="Features (one per line)">
                    <textarea rows={3} value={createForm.features} onChange={e=>setCreateForm(p=>({...p,features:e.target.value}))} placeholder={"Inventory Management\nSales Tracking\nCustomer Management"}/>
                  </AdmField>
                  <div className="adm-modal-note"><Ico g="📧" /> An email notification will be sent to the user.</div>
                </div>
                <div className="adm-modal-foot">
                  <button className="adm-modal-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  <button className="adm-modal-save" onClick={submitCreate} disabled={loading}>{loading?'…':'Create & Notify'}</button>
                </div>
              </>
            )}
          </div>
        </div></div></div>, document.body,
      )}
    </div>
  );
}

/* Helper field component */
function AdmField({ label, children }) {
  return (
    <div className="adm-field">
      <label className="adm-field-label">{label}</label>
      {children}
    </div>
  );
}