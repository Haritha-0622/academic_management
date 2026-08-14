import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isMockMode, setMockMode } from '../utils/api';
import { 
  LayoutDashboard, 
  Users, 
  ShieldAlert, 
  FileText, 
  User, 
  LogOut, 
  Database,
  ArrowLeftRight
} from 'lucide-react';

const ProtectedLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const mockActive = isMockMode();

  if (!user) {
    return null;
  }

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'ADMIN', 'USER']
    },
    {
      name: 'User Management',
      path: '/users',
      icon: Users,
      roles: ['SUPER_ADMIN', 'ADMIN']
    },
    {
      name: 'Admin Management',
      path: '/admins',
      icon: ShieldAlert,
      roles: ['SUPER_ADMIN']
    },
    {
      name: 'Audit Logs',
      path: '/audit-logs',
      icon: FileText,
      roles: ['SUPER_ADMIN', 'ADMIN']
    },
    {
      name: 'My Profile',
      path: '/profile',
      icon: User,
      roles: ['SUPER_ADMIN', 'ADMIN', 'USER']
    }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleModeToggle = () => {
    setMockMode(!mockActive);
  };

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <span className="brand-logo-icon">A</span>
            <div className="brand-text">
              <h3>Academic Tool</h3>
              <p>Security & RBAC Layer</p>
            </div>
          </div>
        </div>

        <div className="user-profile-badge">
          <div className="avatar">
            {user.fullName ? user.fullName.charAt(0) : 'U'}
          </div>
          <div className="user-info">
            <span className="user-name">{user.fullName}</span>
            <span className={`badge ${
              user.role === 'SUPER_ADMIN' ? 'badge-danger' : 
              user.role === 'ADMIN' ? 'badge-primary' : 'badge-success'
            }`}>
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {navItems.map((item) => {
              if (item.roles && !item.roles.includes(user.role)) return null;
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link 
                    to={item.path} 
                    className={`nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Floating Toggle at Sidebar Bottom */}
        <div className="sidebar-footer">
          <div className="mode-selector card">
            <div className="flex justify-between items-center gap-2">
              <div className="flex items-center gap-2">
                <Database size={16} className={mockActive ? 'text-primary' : 'text-muted'} />
                <div className="text-left">
                  <h5 style={{ fontSize: '0.8rem', fontWeight: 600 }}>Backend Mode</h5>
                  <p style={{ fontSize: '0.7rem' }} className="text-muted">
                    {mockActive ? 'Mock DB (Local)' : 'Live API (Spring)'}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleModeToggle} 
                className="btn btn-secondary" 
                style={{ padding: '6px', borderRadius: '6px' }}
                title="Switch Backend Environment"
              >
                <ArrowLeftRight size={14} />
              </button>
            </div>
          </div>

          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <main className="main-content">
        <header className="content-header">
          <div>
            <h1 className="header-title">
              {navItems.find(item => item.path === location.pathname)?.name || 'Portal'}
            </h1>
            <p className="header-subtitle">
              Academic Security Management Panel
            </p>
          </div>
          <div className="header-actions">
            <div className="connection-indicator">
              <span className={`dot ${mockActive ? 'dot-mock' : 'dot-live'}`}></span>
              <span>{mockActive ? 'Running in Simulated Mode' : 'Connected to Service'}</span>
            </div>
          </div>
        </header>
        <div className="page-body">
          {children}
        </div>
      </main>

      {/* Add specific layout CSS directly to avoid importing issues */}
      <style>{`
        .layout-container {
          display: flex;
          min-height: 100vh;
          width: 100%;
        }

        .sidebar {
          width: 280px;
          background-color: var(--bg-sidebar);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: 100;
          padding: 24px 16px;
          overflow-y: auto;
        }

        .sidebar-brand {
          margin-bottom: 24px;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-logo-icon {
          background-color: var(--primary);
          color: white;
          width: 38px;
          height: 38px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.3rem;
          box-shadow: 0 4px 10px hsla(215, 95%, 55%, 0.25);
        }

        .brand-text h3 {
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-main);
          line-height: 1.2;
        }

        .brand-text p {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .user-profile-badge {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          margin-bottom: 24px;
          box-shadow: var(--shadow-sm);
        }

        .user-profile-badge .avatar {
          width: 42px;
          height: 42px;
          border-radius: var(--radius-full);
          background-color: var(--primary-light);
          color: var(--primary);
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-card);
          box-shadow: 0 0 0 2px var(--primary);
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.9rem;
          max-width: 150px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-nav {
          flex: 1;
        }

        .sidebar-nav ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.95rem;
          transition: all 0.2s ease;
        }

        .nav-link:hover {
          background-color: var(--primary-light);
          color: var(--primary);
        }

        .nav-link.active {
          background-color: var(--primary);
          color: var(--text-inverse);
          box-shadow: 0 4px 12px hsla(215, 95%, 55%, 0.2);
        }

        .sidebar-footer {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: auto;
          border-top: 1px solid var(--border-color);
          padding-top: 16px;
        }

        .mode-selector.card {
          padding: 10px;
          border-radius: var(--radius-md);
          background-color: var(--bg-card);
        }

        .btn-logout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 12px;
          background: none;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--error);
          font-family: var(--font-sans);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-logout:hover {
          background-color: var(--error-light);
          border-color: transparent;
        }

        .main-content {
          margin-left: 280px;
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .content-header {
          padding: 24px 32px;
          background-color: var(--bg-card);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-title {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-main);
          letter-spacing: -0.5px;
          margin: 0 !important;
        }

        .header-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .connection-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-muted);
          background-color: var(--bg-main);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          border: 1px solid var(--border-color);
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: var(--radius-full);
        }

        .dot-mock {
          background-color: var(--warning);
          box-shadow: 0 0 8px var(--warning);
        }

        .dot-live {
          background-color: var(--success);
          box-shadow: 0 0 8px var(--success);
        }

        .page-body {
          padding: 32px;
          flex: 1;
          max-width: 1400px;
          width: 100%;
          margin: 0 auto;
        }

        @media (max-width: 1024px) {
          .sidebar {
            width: 80px;
            padding: 20px 8px;
          }
          
          .brand-text, .user-info, .sidebar-footer .mode-selector, .nav-link span, .btn-logout span {
            display: none;
          }

          .sidebar-brand {
            display: flex;
            justify-content: center;
          }

          .user-profile-badge {
            justify-content: center;
            padding: 8px 4px;
          }

          .nav-link {
            justify-content: center;
            padding: 12px;
          }

          .main-content {
            margin-left: 80px;
          }

          .content-header {
            padding: 16px 20px;
          }

          .page-body {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProtectedLayout;
