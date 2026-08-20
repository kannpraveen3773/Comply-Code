import React from 'react';
import { ShieldCheck, LayoutDashboard, UploadCloud, FileSpreadsheet, History, RefreshCw } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Files', icon: UploadCloud },
    { id: 'analysis', label: 'Scan & Run', icon: RefreshCw },
    { id: 'history', label: 'Scan History', icon: History },
    { id: 'versions', label: 'Compare Versions', icon: FileSpreadsheet },
  ];

  return (
    <nav className="navbar">
      <div className="nav-logo" onClick={() => onNavigate('dashboard')} style={{ cursor: 'pointer' }}>
        <ShieldCheck size={28} color="#3b82f6" />
        <span>ComplyCode</span>
      </div>
      <div className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id || 
            (item.id === 'analysis' && currentPage === 'results') ||
            (item.id === 'analysis' && currentPage === 'req-details');
          return (
            <button
              key={item.id}
              className={`nav-link ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              style={{ background: 'none', border: 'none' }}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
