import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';
import { 
  Users, 
  ShieldCheck, 
  History, 
  FolderLock, 
  UserCheck, 
  ArrowRight,
  User
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalAdmins: 0,
    totalLogs: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        let usersList = [];
        let adminsList = [];
        let logsList = [];

        if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
          usersList = await api.getUsers();
        }
        if (user.role === 'SUPER_ADMIN') {
          adminsList = await api.getAdmins();
        }
        if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
          logsList = await api.getAuditLogs();
        }

        // Simulating aggregate numbers
        setStats({
          totalUsers: usersList.length,
          activeUsers: usersList.filter(u => u.status === 'ACTIVE').length,
          totalAdmins: user.role === 'SUPER_ADMIN' ? adminsList.length : 1, // Super Admins see all, Admins see 1
          totalLogs: logsList.length
        });
      } catch (err) {
        console.error('Error fetching dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <div className="dashboard-wrapper">
      <div className="welcome-banner card">
        <div className="welcome-text">
          <h2>Welcome back, {user.fullName}!</h2>
          <p className="text-muted">
            You are logged in as a <strong>{user.role.replace('_', ' ')}</strong>. Here is the operational overview for your security clearance level.
          </p>
        </div>
        <div className="welcome-avatar">
          {user.fullName ? user.fullName.substring(0, 2).toUpperCase() : 'US'}
        </div>
      </div>

      {/* Metrics Grid */}
      {(user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && (
        <div className="grid grid-cols-3 mt-4">
          <div className="card card-hover metric-card">
            <div className="metric-icon bg-primary-light text-primary">
              <Users size={24} />
            </div>
            <div className="metric-info">
              <h3>{loading ? '...' : stats.totalUsers}</h3>
              <p className="text-muted">Managed Users ({stats.activeUsers} Active)</p>
            </div>
          </div>

          {user.role === 'SUPER_ADMIN' && (
            <div className="card card-hover metric-card">
              <div className="metric-icon bg-success-light text-success">
                <ShieldCheck size={24} />
              </div>
              <div className="metric-info">
                <h3>{loading ? '...' : stats.totalAdmins}</h3>
                <p className="text-muted">Administrators</p>
              </div>
            </div>
          )}

          <div className="card card-hover metric-card">
            <div className="metric-icon bg-warning-light text-warning">
              <History size={24} />
            </div>
            <div className="metric-info">
              <h3>{loading ? '...' : stats.totalLogs}</h3>
              <p className="text-muted">Security Audit Logs</p>
            </div>
          </div>
        </div>
      )}

      {/* Role Capabilities Section */}
      <div className="grid grid-cols-2 mt-4">
        <div className="card text-left">
          <div className="card-header-flex">
            <FolderLock className="text-primary" size={20} />
            <h3 className="section-title">Your Access Matrix</h3>
          </div>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
            Under the role hierarchy schema (Super Admin → Admin → User), your current access permissions are:
          </p>
          <ul className="capability-list">
            {user.role === 'SUPER_ADMIN' && (
              <>
                <li className="allowed"><strong>Admin Management:</strong> CRUD access to Administrator profiles</li>
                <li className="allowed"><strong>User Management:</strong> CRUD access to standard user profiles</li>
                <li className="allowed"><strong>Audit Logs:</strong> View all action history</li>
                <li className="allowed"><strong>Permissions & Roles:</strong> View and manage access roles</li>
              </>
            )}
            {user.role === 'ADMIN' && (
              <>
                <li className="restricted"><strong>Admin Management:</strong> Restriced (Read-Only/Super Admin controlled)</li>
                <li className="allowed"><strong>User Management:</strong> CRUD access (restricted to regular users)</li>
                <li className="allowed"><strong>Audit Logs:</strong> View logs relating to standard user actions</li>
                <li className="allowed"><strong>Requirements & Projects:</strong> Complete operational management</li>
              </>
            )}
            {user.role === 'USER' && (
              <>
                <li className="denied"><strong>Admin & User Management:</strong> Access Denied</li>
                <li className="denied"><strong>Audit Logs:</strong> Access Denied</li>
                <li className="allowed"><strong>Profile Management:</strong> Edit own profile data</li>
                <li className="allowed"><strong>Assigned Assets:</strong> View files & project assets</li>
              </>
            )}
          </ul>
        </div>

        <div className="card text-left flex flex-col justify-between">
          <div>
            <div className="card-header-flex">
              <UserCheck className="text-primary" size={20} />
              <h3 className="section-title">Quick Actions</h3>
            </div>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
              Perform actions based on your security privileges:
            </p>
            <div className="shortcut-buttons">
              {user.role === 'SUPER_ADMIN' && (
                <>
                  <Link to="/admins" className="btn btn-secondary shortcut-btn">
                    <span>Manage Admins</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link to="/users" className="btn btn-secondary shortcut-btn">
                    <span>Manage Users</span>
                    <ArrowRight size={14} />
                  </Link>
                </>
              )}
              {user.role === 'ADMIN' && (
                <Link to="/users" className="btn btn-secondary shortcut-btn">
                  <span>Manage Users</span>
                  <ArrowRight size={14} />
                </Link>
              )}
              <Link to="/profile" className="btn btn-primary shortcut-btn">
                <User size={16} />
                <span>Edit Profile</span>
              </Link>
            </div>
          </div>

          <div className="security-notice">
            <span className="notice-icon">ℹ</span>
            <p className="notice-text">
              All administrative operations are permanently recorded to the secure system audit log.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .welcome-banner.card {
          background: linear-gradient(135deg, hsl(215, 95%, 55%) 0%, hsl(210, 80%, 45%) 100%);
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 32px;
          border: none;
          box-shadow: 0 10px 20px hsla(215, 95%, 55%, 0.2);
        }

        .welcome-text h2 {
          font-family: var(--font-display);
          font-size: 1.85rem;
          font-weight: 700;
          color: white;
          margin-bottom: 8px;
        }

        .welcome-text p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.95rem;
        }

        .welcome-text strong {
          color: #fff;
          background-color: rgba(255, 255, 255, 0.25);
          padding: 2px 8px;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
        }

        .welcome-avatar {
          width: 64px;
          height: 64px;
          border-radius: var(--radius-full);
          background-color: rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.5rem;
          border: 2px solid rgba(255, 255, 255, 0.4);
        }

        .metric-card {
          display: flex;
          align-items: center;
          gap: 20px;
          text-align: left;
        }

        .metric-icon {
          width: 54px;
          height: 54px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .metric-info h3 {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 700;
          line-height: 1;
        }

        .metric-info p {
          font-size: 0.85rem;
          margin-top: 4px;
        }

        .card-header-flex {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 12px;
        }

        .section-title {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 600;
          margin: 0 !important;
        }

        .capability-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 0.9rem;
        }

        .capability-list li {
          position: relative;
          padding-left: 24px;
        }

        .capability-list li::before {
          position: absolute;
          left: 0;
          top: 0;
          font-weight: bold;
        }

        .capability-list li.allowed::before {
          content: "✓";
          color: var(--success);
        }

        .capability-list li.restricted::before {
          content: "⚠";
          color: var(--warning);
        }

        .capability-list li.denied::before {
          content: "✗";
          color: var(--error);
        }

        .shortcut-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .shortcut-btn {
          flex: 1 1 calc(50% - 12px);
          min-width: 140px;
          justify-content: space-between;
        }

        .security-notice {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background-color: var(--primary-light);
          border-radius: var(--radius-md);
          margin-top: 24px;
          border: 1px dashed hsl(215, 80%, 80%);
        }

        .notice-icon {
          font-weight: bold;
          color: var(--primary);
          font-size: 1.1rem;
        }

        .notice-text {
          font-size: 0.8rem;
          color: var(--primary);
          text-align: left;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
