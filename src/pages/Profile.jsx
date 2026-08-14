import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  KeyRound, 
  CheckCircle2, 
  AlertTriangle,
  Shield
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName || !email) {
      setError('Name and Email fields are required.');
      return;
    }

    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const payload = { fullName, email };
      if (password) {
        payload.password = password;
      }
      
      await updateProfile(payload);
      setSuccess('Profile updated successfully.');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-wrapper">
      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-danger">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-3">
        {/* Profile Card Summary */}
        <div className="card profile-info-card text-left">
          <div className="profile-avatar-large">
            {user?.fullName ? user.fullName.substring(0, 2).toUpperCase() : 'US'}
          </div>
          <h3 className="profile-display-name">{user?.fullName}</h3>
          <p className="profile-display-email text-muted">{user?.email}</p>
          
          <div className="profile-role-section">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-primary" />
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Access Clearance</span>
            </div>
            <span className={`badge mt-2 ${
              user?.role === 'SUPER_ADMIN' ? 'badge-danger' : 
              user?.role === 'ADMIN' ? 'badge-primary' : 'badge-success'
            }`}>
              {user?.role.replace('_', ' ')}
            </span>
          </div>

          <div className="profile-meta-details">
            <div className="meta-row">
              <span className="text-muted">Account Status:</span>
              <span className="status-indicator active">{user?.status}</span>
            </div>
            <div className="meta-row">
              <span className="text-muted">Account ID:</span>
              <span style={{ fontFamily: 'monospace' }}>#{user?.id}</span>
            </div>
          </div>
        </div>

        {/* Edit Form Card */}
        <div className="card profile-edit-card col-span-2 text-left">
          <h3 className="section-title" style={{ marginBottom: '24px' }}>Edit Profile Information</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2">
              <div className="form-group">
                <label className="form-label">
                  <User size={14} />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Mail size={14} />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="password-reset-section">
              <div className="flex items-center gap-2" style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <KeyRound size={16} className="text-primary" />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Update Password (Optional)</span>
              </div>

              <div className="grid grid-cols-2">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Verify new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .profile-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .alert {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 20px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          text-align: left;
        }

        .alert-success {
          background-color: var(--success-light);
          color: var(--success);
          border: 1px solid hsla(142, 70%, 45%, 0.15);
        }

        .alert-danger {
          background-color: var(--error-light);
          color: var(--error);
          border: 1px solid hsla(350, 80%, 55%, 0.15);
        }

        .col-span-2 {
          grid-column: span 2 / span 2;
        }

        .profile-info-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 32px 24px;
        }

        .profile-avatar-large {
          width: 96px;
          height: 96px;
          border-radius: var(--radius-full);
          background: linear-gradient(135deg, var(--primary) 0%, hsl(215, 95%, 45%) 100%);
          color: white;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 2.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 20px hsla(215, 95%, 55%, 0.25);
          margin-bottom: 20px;
          border: 4px solid var(--bg-card);
          outline: 2px solid var(--primary);
        }

        .profile-display-name {
          font-family: var(--font-display);
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 4px;
          text-align: center;
        }

        .profile-display-email {
          font-size: 0.9rem;
          margin-bottom: 24px;
          text-align: center;
        }

        .profile-role-section {
          width: 100%;
          border-top: 1px solid var(--border-color);
          padding-top: 20px;
          margin-bottom: 20px;
        }

        .profile-meta-details {
          width: 100%;
          border-top: 1px solid var(--border-color);
          padding-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .meta-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
        }

        .status-indicator {
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.85rem;
        }

        .status-indicator.active {
          color: var(--success);
        }

        .password-reset-section {
          margin-top: 28px;
        }

        @media (max-width: 1024px) {
          .col-span-2 {
            grid-column: span 1 / span 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
