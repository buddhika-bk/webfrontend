import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import BusinessEditProfile from './BusinessEditProfile';
import BusinessResetPassword from './BusinessResetPassword';
import Agreement from './Agreement';
import Progress from './Progress';
import Payment from './Payment';
import HoldWorking from './HoldWorking';
import Message from './Message';
import './BusinessDashboard.css';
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


const BusinessDashboard = () => {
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
    { id: 'hold-working',     label: 'On Hold',         icon: <Ico g="⏸" /> },
    { id: 'messages',         label: 'Messages',        icon: <Ico g="✉" /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'orders':           return <><MyOrders /><div className="ord sp-divider"><h4 className="sp-subhead">Your plans</h4></div><SystemPlans /></>;
      case 'overview':         return <ClientOverview user={user} kind="business" />;
      case 'edit-profile':     return <ProfileEditor kind="business" />;
      case 'reset-password':   return <BusinessResetPassword />;
      case 'service-packages': return <><ServiceCatalog /><div className="ord sp-divider" id="wp-systems"><h4 className="sp-subhead">Ready-made systems & free trials</h4></div><SystemCatalog /></>;
      case 'my-packages':      return <MyProjects />;
      case 'agreement':        return <><ProjectLinkBar page="Agreements" /><Agreement /></>;
      case 'progress':         return <><ProjectLinkBar page="Progress" /><Progress /><div className="ord sp-divider"><h4 className="sp-subhead">Systems & trials timeline</h4></div><SystemTimeline /></>;
      case 'payment':          return <><ProjectLinkBar page="Payments" showFocus={false} /><Payment /></>;
      case 'hold-working':     return <HoldWorking />;
      case 'messages':         return <Message />;
      default:                 return <ClientOverview user={user} kind="business" />;
    }
  };

  const currentTab = tabs.find(t => t.id === activeTab);

  return (
    <div className="bd-shell">
      {/* ── Sidebar ── */}
      <aside className="bd-sidebar">
        <div className="bd-sidebar-profile">
          <UserAvatar user={user} className="bd-avatar" />
          <div className="bd-sidebar-name">
            <span className="bd-sidebar-company">
              {user?.businessDetails?.companyName || 'Business'}
            </span>
            <span className="bd-sidebar-badge">Business</span>
          </div>
        </div>

        <nav className="bd-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`bd-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="bd-nav-icon">{tab.icon}</span>
              <span className="bd-nav-label">{tab.label}</span>
              {activeTab === tab.id && <span className="bd-nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="bd-sidebar-footer">
          <span className="bd-sidebar-email">{user?.email}</span>
          <span className="bd-sidebar-since">
            Since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="bd-main">
        <header className="bd-topbar">
          <div className="bd-topbar-left">
            <span className="bd-topbar-icon">{currentTab?.icon}</span>
            <h1 className="bd-topbar-title">{currentTab?.label}</h1>
          </div>
          <div className="bd-topbar-right">
            <NotificationBell allowedTabs={tabs.map((t) => t.id)} />
            <div className="bd-topbar-date">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        <div className="bd-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default BusinessDashboard;