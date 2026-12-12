import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import EditProfile from './EditProfile';
import ResetPasswordPage from './ResetPasswordPage';
import Message from './Message';
import './PersonalDashboard.css';
import MyOrders from '../orders/MyOrders';
import ProfileEditor from '../profile/ProfileEditor';
import SystemPlans from '../orders/SystemPlans';
import SystemTimeline from '../orders/SystemTimeline';
import SystemCatalog from '../orders/SystemCatalog';
import ServiceCatalog from '../client/ServiceCatalog';
import Ico from '../../../components/glass/AppIcon';
import ClientOverview from '../client/ClientOverview';
import MyProjects, { ProjectLinkBar } from '../client/MyProjects';
import NotificationBell from '../client/NotificationBell';
import UserAvatar from '../../../components/glass/UserAvatar';
import Agreement from '../business/Agreement';
import Progress from '../business/Progress';
import Payment from '../business/Payment';


const PersonalDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(() => new URLSearchParams(window.location.search).get('tab') || 'overview');
  useEffect(() => {
    const go = (e) => { setActiveTab(e.detail); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    window.addEventListener('wp:tab', go);
    return () => window.removeEventListener('wp:tab', go);
  }, []);

  const tabs = [
    { id: 'overview',         label: 'Overview',        icon: <Ico g="▦" /> },
    { id: 'orders',           label: 'Systems & Trials', icon: <Ico g="🚀" /> },
    { id: 'edit-profile',     label: 'Edit Profile',    icon: <Ico g="✎" /> },
    { id: 'reset-password',   label: 'Change Password', icon: <Ico g="⚿" /> },
    { id: 'service-packages', label: 'Services',        icon: <Ico g="◈" /> },
    { id: 'my-packages',      label: 'My Projects',     icon: <Ico g="❐" /> },
    { id: 'agreement',        label: 'Agreements',      icon: <Ico g="📋" /> },
    { id: 'progress',         label: 'Progress',        icon: <Ico g="◉" /> },
    { id: 'payment',          label: 'Payments',        icon: <Ico g="💳" /> },
    { id: 'messages',         label: 'Messages',        icon: <Ico g="✉" /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'orders':           return <><MyOrders /><div className="ord sp-divider"><h4 className="sp-subhead">Your plans</h4></div><SystemPlans /></>;
      case 'overview':         return <ClientOverview user={user} kind="personal" />;
      case 'edit-profile':     return <ProfileEditor kind="personal" />;
      case 'reset-password':   return <ResetPasswordPage />;
      case 'service-packages': return <><ServiceCatalog /><div className="ord sp-divider" id="wp-systems"><h4 className="sp-subhead">Ready-made systems & free trials</h4></div><SystemCatalog /></>;
      case 'progress':         return <><ProjectLinkBar page="Progress" /><Progress /><div className="ord sp-divider"><h4 className="sp-subhead">Systems & trials timeline</h4></div><SystemTimeline /></>;
      case 'agreement':        return <><ProjectLinkBar page="Agreements" /><Agreement /></>;
      case 'payment':          return <><ProjectLinkBar page="Payments" showFocus={false} /><Payment /></>;
      case 'my-packages':      return <MyProjects />;
      case 'messages':         return <Message />;
      default:                 return <ClientOverview user={user} kind="personal" />;
    }
  };

  const currentTab = tabs.find(t => t.id === activeTab);

  return (
    <div className="pd-shell">
      {/* ── Sidebar ── */}
      <aside className="pd-sidebar">
        <div className="pd-sidebar-profile">
          <UserAvatar user={user} className="pd-avatar" />
          <div className="pd-sidebar-name">
            <span className="pd-sidebar-fullname">
              {user?.personalDetails?.firstName} {user?.personalDetails?.lastName}
            </span>
            <span className="pd-sidebar-badge">Personal</span>
          </div>
        </div>

        <nav className="pd-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`pd-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="pd-nav-icon">{tab.icon}</span>
              <span className="pd-nav-label">{tab.label}</span>
              {activeTab === tab.id && <span className="pd-nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="pd-sidebar-footer">
          <span className="pd-sidebar-email">{user?.email}</span>
          <span className="pd-sidebar-since">
            Since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="pd-main">
        <header className="pd-topbar">
          <div className="pd-topbar-left">
            <span className="pd-topbar-icon">{currentTab?.icon}</span>
            <h1 className="pd-topbar-title">{currentTab?.label}</h1>
          </div>
          <div className="pd-topbar-right">
            <NotificationBell allowedTabs={tabs.map((t) => t.id)} />
            <div className="pd-topbar-date">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        <div className="pd-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default PersonalDashboard;