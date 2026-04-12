import { X } from 'lucide-react';

interface Props {
  show: boolean;
  onClose: () => void;
  newUserForm: { full_name: string; email: string; role: string };
  setNewUserForm: React.Dispatch<React.SetStateAction<{ full_name: string; email: string; role: string }>>;
  createLoading: boolean;
  createError: string | null;
  handleCreateUser: () => void;
}

export default function AddUserModal({
  show, onClose, newUserForm, setNewUserForm, createLoading, createError, handleCreateUser
}: Props) {
  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 32,
        width: '100%', maxWidth: 420,
        boxShadow: '0 8px 32px rgba(108,62,182,0.2)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1C1C1E' }}>
            Add new member
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6E6E73' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field">
            <label className="form-label">Full name</label>
            <input
              className="form-input"
              type="text"
              placeholder="Full name"
              value={newUserForm.full_name}
              onChange={e => setNewUserForm(p => ({ ...p, full_name: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="email@university.edu"
              value={newUserForm.email}
              onChange={e => setNewUserForm(p => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Role</label>
            <select
              className="form-input"
              value={newUserForm.role}
              onChange={e => setNewUserForm(p => ({ ...p, role: e.target.value }))}
            >
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
          </div>
          {createError && <p className="form-error">{createError}</p>}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '10px', background: '#F5F5F7',
              border: 'none', borderRadius: 8, fontSize: 14,
              fontWeight: 600, cursor: 'pointer', color: '#6E6E73',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreateUser}
            disabled={createLoading || !newUserForm.full_name || !newUserForm.email}
            className="btn btn-primary"
            style={{ flex: 2, opacity: createLoading ? 0.7 : 1 }}
          >
            {createLoading ? 'Creating…' : 'Create account'}
          </button>
        </div>
      </div>
    </div>
  );
}
