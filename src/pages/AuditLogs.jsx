import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { 
  FileText, 
  RefreshCw, 
  Info,
  Calendar,
  User,
  Activity
} from 'lucide-react';

const AuditLogs = () => {
  const { user: currentUser } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAuditLogs();
      setLogs(data);
    } catch (err) {
      setError(err.message || 'Failed to retrieve secure audit records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const getActionBadgeClass = (action) => {
    switch (action) {
      case 'LOGIN':
        return 'badge-success';
      case 'LOGOUT':
        return 'badge-primary';
      case 'CREATE_USER':
      case 'CREATE_ADMIN':
        return 'badge-primary';
      case 'UPDATE_USER':
      case 'UPDATE_ADMIN':
        return 'badge-warning';
      case 'DELETE_USER':
        return 'badge-danger';
      case 'SYSTEM_INIT':
        return 'badge-secondary';
      default:
        return 'badge-primary';
    }
  };

  return (
    <div className="audit-logs-wrapper">
      {error && (
        <div className="alert alert-danger">
          <Info size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Control Bar */}
      <div className="control-bar card">
        <div className="flex items-center gap-2">
          <Activity size={20} className="text-primary" />
          <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>Security Audit History</h4>
          <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
            {currentUser.role === 'SUPER_ADMIN' ? 'All Activity Logs' : 'Restricted User Logs'}
          </span>
        </div>

        <button onClick={loadLogs} className="btn btn-secondary" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Logs Table */}
      <div className="table-container card">
        {loading ? (
          <div className="table-loading">
            <p>Loading security audit trails...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="table-empty">
            <FileText size={48} className="text-muted" />
            <h3>No audit records</h3>
            <p className="text-muted">Security actions will be logged here in real-time.</p>
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor Email</th>
                <th>Operation Type</th>
                <th>Details & Target Resource</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div className="flex items-center gap-2 text-muted" style={{ fontSize: '0.88rem' }}>
                      <Calendar size={14} />
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2" style={{ fontWeight: 500 }}>
                      <User size={14} className="text-muted" />
                      <span>{log.actorEmail}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getActionBadgeClass(log.action)}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className="log-details-text">{log.details}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .audit-logs-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .control-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
        }

        .table-loading, .table-empty {
          padding: 60px 20px;
          text-align: center;
        }

        .table-empty h3 {
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 600;
          margin: 16px 0 4px;
        }

        .log-details-text {
          font-size: 0.9rem;
          color: var(--text-main);
        }

        .spin {
          animation: rotate 1s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AuditLogs;
