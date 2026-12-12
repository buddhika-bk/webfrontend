import React, { useState, useEffect } from 'react';
import { packagesAPI } from '../../services/api';
import { getFocusProject } from '../client/MyProjects';
import ProjectReport from '../client/ProjectReport';
import './Progress.css';
import Ico from '../../../components/glass/AppIcon';

export default function Progress() {
  const [packages, setPackages] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const [toast,    setToast]    = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const load = async () => {
    try {
      setLoading(true);
      const res = await packagesAPI.getMyPackages();
      // Only show packages that are active/in-progress/pending with some activity
      const relevant = (res.data.packages || []).filter(p =>
        ['active', 'in-progress', 'pending', 'completed'].includes(p.status)
      );
      const all = relevant;
      const focus = getFocusProject();
      setPackages(focus && all.some((x) => x._id === focus) ? all.filter((x) => x._id === focus) : all);
    } catch {
      showToast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const onFocus = () => load();
    window.addEventListener('wp:focus', onFocus);
    return () => window.removeEventListener('wp:focus', onFocus);
  }, []);

  const getStatusColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#0ea5e9';
    if (progress >= 20) return '#f59e0b';
    return '#ef4444';
  };

  const getStatusText = (progress) => {
    if (progress >= 80) return { label: 'On Track',         cls: 'on-track' };
    if (progress >= 50) return { label: 'In Progress',      cls: 'in-progress' };
    if (progress >= 20) return { label: 'Behind Schedule',  cls: 'behind-schedule' };
    return                     { label: 'Critical',         cls: 'critical' };
  };

  const getDaysRemaining = (date) => {
    if (!date) return null;
    const diff = new Date(date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const overallProgress = packages.length > 0
    ? Math.round(packages.reduce((s, p) => s + (p.progress || 0), 0) / packages.length)
    : 0;

  const completedTasks = packages.reduce((s, p) =>
    s + (p.tasks || []).filter(t => t.completed === 100).length, 0);

  if (loading) return (
    <div className="pr-loading"><div className="pr-spinner" /><p>Loading projects…</p></div>
  );

  return (
    <div className="pr-root">
      {toast && (
        <div className={`pr-toast pr-toast--${toast.type}`}>
          <span>{toast.type === 'success' ? <Ico g="✓" /> : <Ico g="✕" />}</span>{toast.msg}
        </div>
      )}

      <div className="pr-page-head">
        <h1 className="pr-title">Project Progress</h1>
        <p className="pr-sub">Track the progress of all your active projects</p>
      </div>

      {/* Overall stats */}
      <div className="pr-stats">
        <div className="pr-stat pr-stat--main">
          <div className="pr-stat-left">
            <span className="pr-stat-icon"><Ico g="📊" /></span>
            <div>
              <p className="pr-stat-label">Overall Progress</p>
              <p className="pr-stat-val">{overallProgress}% Complete</p>
            </div>
          </div>
          <div className="pr-overall-bar-wrap">
            <div className="pr-overall-bar">
              <div style={{ width: `${overallProgress}%`, height: '100%', background: getStatusColor(overallProgress), borderRadius: 8, transition: 'width .6s' }} />
            </div>
          </div>
        </div>
        {[
          { icon: <Ico g="🚀" />, label: 'Active Projects',  val: packages.length },
          { icon: <Ico g="✅" />, label: 'Completed Tasks',   val: completedTasks },
        ].map((s, i) => (
          <div className="pr-stat" key={i}>
            <span className="pr-stat-icon">{s.icon}</span>
            <div>
              <p className="pr-stat-label">{s.label}</p>
              <p className="pr-stat-val">{s.val}</p>
            </div>
          </div>
        ))}
      </div>

      {packages.length === 0 ? (
        <div className="pr-empty">
          <span><Ico g="📈" /></span>
          <h3>No active projects</h3>
          <p>Your project progress will appear here once work begins.</p>
        </div>
      ) : (
        <div className="pr-list">
          {packages.map(pkg => {
            const st       = getStatusText(pkg.progress || 0);
            const color    = getStatusColor(pkg.progress || 0);
            const deadline = pkg.deadline || pkg.expiryDate;
            const daysLeft = getDaysRemaining(deadline);

            return (
              <div className="pr-card" key={pkg._id}>
                <div className="pr-card-head">
                  <div className="pr-card-info">
                    <h3>{pkg.projectTitle || pkg.title}</h3>
                    {pkg.clientName && <p className="pr-client">{pkg.clientName}</p>}
                    <span className="pr-cat-badge">{pkg.category}</span>
                  </div>
                  <div className="pr-card-dates">
                    {pkg.startDate && <span>Started: {new Date(pkg.startDate).toLocaleDateString()}</span>}
                    {deadline && <span>Deadline: {new Date(deadline).toLocaleDateString()}</span>}
                  </div>
                </div>

                {/* Main progress */}
                <div className="pr-progress-section">
                  <div className="pr-progress-row">
                    <span className="pr-progress-label">Overall Progress</span>
                    <span className="pr-progress-pct" style={{ color }}>{pkg.progress || 0}%</span>
                  </div>
                  <div className="pr-bar-track">
                    <div className="pr-bar-fill" style={{ width: `${pkg.progress || 0}%`, background: color }} />
                  </div>
                  <div className="pr-progress-footer">
                    <span className={`pr-status-badge pr-status-badge--${st.cls}`}>{st.label}</span>
                    {daysLeft !== null && (
                      <span className="pr-days-left" style={{ color: daysLeft < 7 ? '#ef4444' : '#64748b' }}>
                        {daysLeft > 0 ? `${daysLeft} days remaining` : daysLeft === 0 ? 'Due today' : `${Math.abs(daysLeft)} days overdue`}
                      </span>
                    )}
                  </div>
                </div>

                {/* Tasks */}
                {pkg.tasks?.length > 0 && (
                  <div className="pr-tasks-section">
                    <h4>Task Breakdown</h4>
                    <div className="pr-tasks-list">
                      {pkg.tasks.map((task, i) => (
                        <div className="pr-task" key={i}>
                          <div className="pr-task-info">
                            <span className="pr-task-name">{task.name}</span>
                            <span className="pr-task-pct" style={{ color: getStatusColor(task.completed) }}>{task.completed}%</span>
                          </div>
                          <div className="pr-task-bar">
                            <div style={{ width: `${task.completed}%`, height: '100%', background: `linear-gradient(90deg,#0ea5e9,#0369a1)`, borderRadius: 4, transition: 'width .5s' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent updates */}
                {pkg.recentUpdates?.length > 0 && (
                  <div className="pr-updates-section">
                    <h4>Recent Updates</h4>
                    <ul className="pr-updates-list">
                      {pkg.recentUpdates.slice(0, 4).map((u, i) => (
                        <li key={i}><span className="pr-update-dot"><Ico g="✓" /></span>{u}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Progress notes from admin */}
                {pkg.progressNotes?.length > 0 && (
                  <div className="pr-notes-section">
                    <h4>Admin Updates</h4>
                    {pkg.progressNotes.slice(-3).map((n, i) => (
                      <div className="pr-note" key={i}>
                        <span className="pr-note-dot"><Ico g="✓" /></span>
                        <div>
                          <p className="pr-note-text">{n.note}</p>
                          <span className="pr-note-date">{new Date(n.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button className="pr-detail-btn" onClick={() => setSelected(pkg)}>
                  View Detailed Report
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail report */}
      {selected && <ProjectReport pkg={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}