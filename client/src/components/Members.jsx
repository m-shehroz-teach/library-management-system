import React, { useState, useEffect } from 'react';

function MemberRow({ name, email, role, since, isApproved, onApprove, onDelete, isAdminViewer }) {
  return (
    <tr className="border-b border-codex-border hover:bg-gray-50 transition-colors">
      <td className="py-6 font-medium text-sm">
        <div>{name}</div>
        <div className="text-[10px] text-codex-muted font-normal">{email}</div>
      </td>
      <td className="py-6 text-sm text-codex-muted">{role}</td>
      <td className="py-6 font-serif italic text-codex-muted text-sm">{since}</td>
      <td className="py-6 text-sm text-right space-x-4">
        {isAdminViewer && !isApproved && (
          <button 
            onClick={onApprove}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold tracking-widest uppercase transition-colors"
          >
            Approve
          </button>
        )}
        <button 
          onClick={onDelete}
          className="text-red-700 hover:text-red-900 text-xs font-semibold tracking-widest uppercase transition-colors"
        >
          Remove
        </button>
      </td>
    </tr>
  );
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Member'
  });

  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isAdminViewer = currentUser?.role === 'Admin';

  const fetchMembers = async () => {
    try {
      setLoading(true);
      // Admin fetches all system users, others fetch approved members
      const url = isAdminViewer 
        ? `${import.meta.env.VITE_API_URL}/auth/users` 
        : `${import.meta.env.VITE_API_URL}/members`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (err) {
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setError('Please fill in all fields');
      return;
    }

    try {
      // Members added manually by admin/librarian are auto-approved
      const res = await fetch(`${import.meta.env.VITE_API_URL}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, isApproved: true })
      });
      const result = await res.json();
      if (res.ok) {
        // Automatically approve user registered directly inside management panel
        const approveRes = await fetch(`${import.meta.env.VITE_API_URL}/auth/users/approve/${result.member._id}`, {
          method: 'PUT'
        });
        const approvedData = await approveRes.json();
        
        setMembers([approvedData.user, ...members]);
        setShowAddModal(false);
        setFormData({ name: '', email: '', role: 'Member' });
        setError('');
      } else {
        setError(result.message || 'Failed to create member');
      }
    } catch (err) {
      setError('Connection error.');
    }
  };

  const handleApprove = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/users/approve/${id}`, {
        method: 'PUT'
      });
      if (res.ok) {
        setMembers(members.map(m => m._id === id ? { ...m, isApproved: true } : m));
      }
    } catch (err) {
      alert('Approve failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/users/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setMembers(members.filter(m => m._id !== id));
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  // Filter into approved/pending
  const pendingUsers = members.filter(m => m.isApproved === false);
  const approvedUsers = members.filter(m => m.isApproved === true || m.isApproved === undefined);

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">Members & Approvals</h2>
          <p className="text-codex-text text-lg">Active research borrowers, pending registration approvals, and staff.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-codex-text text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
        >
          Add Member
        </button>
      </div>

      {/* Admin Panel: Pending User Approvals */}
      {isAdminViewer && pendingUsers.length > 0 && (
        <div className="space-y-6 bg-amber-50/30 border border-amber-200 p-8">
          <h3 className="font-serif italic text-2xl text-amber-900">Pending Account Approvals ({pendingUsers.length})</h3>
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold tracking-widest uppercase text-amber-700 border-b border-amber-200">
                <th className="pb-4 font-normal w-1/3">Name & Email</th>
                <th className="pb-4 font-normal w-1/3">Requested Role</th>
                <th className="pb-4 font-normal">Registered Since</th>
                <th className="pb-4 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.map((member) => (
                <MemberRow 
                  key={member._id}
                  name={member.name} 
                  email={member.email}
                  role={member.role} 
                  isApproved={member.isApproved}
                  since={new Date(member.createdAt).getFullYear()}
                  onApprove={() => handleApprove(member._id)}
                  onDelete={() => handleDelete(member._id)}
                  isAdminViewer={isAdminViewer}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Main Members list */}
      <div className="space-y-6">
        <h3 className="font-serif italic text-2xl border-b border-codex-border pb-3">Active System Accounts</h3>
        {loading ? (
          <div className="text-center py-10 text-codex-muted italic">Loading records...</div>
        ) : approvedUsers.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-codex-border text-codex-muted text-sm italic">
            No active library members.
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold tracking-widest uppercase text-codex-muted border-b border-codex-border">
                <th className="pb-4 font-normal w-1/3">Name & Email</th>
                <th className="pb-4 font-normal w-1/3">Role</th>
                <th className="pb-4 font-normal">Member Since</th>
                <th className="pb-4 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {approvedUsers.map((member) => (
                <MemberRow 
                  key={member._id}
                  name={member.name} 
                  email={member.email}
                  role={member.role} 
                  isApproved={member.isApproved}
                  since={new Date(member.createdAt).getFullYear()}
                  onApprove={() => handleApprove(member._id)}
                  onDelete={() => handleDelete(member._id)}
                  isAdminViewer={isAdminViewer}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-codex-border p-8 max-w-md w-full shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-serif italic text-3xl">Register Library Member</h3>
              <button 
                onClick={() => { setShowAddModal(false); setError(''); }}
                className="text-codex-muted hover:text-codex-text text-xl"
              >
                ✕
              </button>
            </div>
            
            {error && (
              <div className="mb-4 text-xs text-red-700 bg-rose-50 border border-rose-200 p-3 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Clara Beaufort"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Email Address</label>
                <input 
                  type="email" 
                  required
                  placeholder="clara@codex.org"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Role Type</label>
                <select 
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 border border-codex-border text-codex-text text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}