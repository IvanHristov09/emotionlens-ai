import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Camera, ChevronLeft, ChevronRight, CircleHelp, LayoutDashboard, Menu, ScanFace, X } from 'lucide-react';

const navigation = [
  { to: '/', label: 'Начало', icon: LayoutDashboard, end: true },
  { to: '/live', label: 'Анализ на живо', icon: Camera },
  { to: '/image', label: 'Анализ на снимка', icon: ScanFace },
];

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileOpen && <button className="mobile-scrim" aria-label="Затвори менюто" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ScanFace size={23} strokeWidth={2.2} /></div>
          <span className="brand-name">EmotionLens <span>AI</span></span>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Затвори менюто"><X size={19} /></button>
        </div>
        <div className="nav-caption">РАБОТНО ПРОСТРАНСТВО</div>
        <nav className="side-nav">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={19} /><span>{label}</span>{to === '/live' && <span className="nav-live-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <div className="privacy-icon"><Activity size={17} /></div>
            <div><strong>Поверително по дизайн</strong><p>Обработката остава на това устройство.</p></div>
          </div>
          <div className="sidebar-foot"><span className="online-dot" /> Локален режим <span className="version">v1.0</span></div>
        </div>
        <button className="collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Разгъни менюто' : 'Свий менюто'}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Отвори менюто"><Menu size={21} /></button>
          <div className="breadcrumb"><span>EmotionLens AI</span><span className="crumb-slash">/</span><span className="crumb-current">Лицеви изражения</span></div>
          <div className="topbar-right">
            <div className="local-badge"><span className="online-dot" /> Анализ само на устройството</div>
            <div className="topbar-avatar"><CircleHelp size={17} /></div>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
