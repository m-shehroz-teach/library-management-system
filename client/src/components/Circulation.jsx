import React, { useState, useEffect } from 'react';

export default function Circulation() {
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [error, setError] = useState('');
  
  const [newLoan, setNewLoan] = useState({ 
    userId: '', 
    bookId: '', 
    dueWeeks: '4' 
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch loans
      const loansRes = await fetch(`${import.meta.env.VITE_API_URL}/transactions`);
      if (loansRes.ok) {
        const data = await loansRes.json();
        setLoans(data);
      }

      // Fetch members for selection
      const membersRes = await fetch(`${import.meta.env.VITE_API_URL}/members`);
      if (membersRes.ok) {
        const data = await membersRes.json();
        setMembers(data);
      }

      // Fetch books for selection
      const booksRes = await fetch(`${import.meta.env.VITE_API_URL}/books`);
      if (booksRes.ok) {
        const data = await booksRes.json();
        setBooks(data.filter(b => b.availableCopies > 0)); // only show available books
      }
    } catch (err) {
      console.error('Error fetching circulation data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReturn = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/transactions/return/${id}`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchData(); // Reload records
      } else {
        alert('Failed to return book');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    if (!newLoan.userId || !newLoan.bookId) {
      setError('Please select both a member and a book.');
      return;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (parseInt(newLoan.dueWeeks) * 7));

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/transactions/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: newLoan.userId,
          bookId: newLoan.bookId,
          dueDate: dueDate.toISOString()
        })
      });

      const result = await res.json();
      if (res.ok) {
        setShowBorrowModal(false);
        setNewLoan({ userId: '', bookId: '', dueWeeks: '4' });
        setError('');
        fetchData();
      } else {
        setError(result.message || 'Failed to borrow book');
      }
    } catch (err) {
      setError('Connection error.');
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">Circulation</h2>
          <p className="text-codex-text text-lg">Manage current checkouts, returns, and track active loans across the archives.</p>
        </div>
        <button 
          onClick={() => {
            setShowBorrowModal(true);
            // Pre-select first options if available
            setNewLoan({
              userId: members[0]?._id || '',
              bookId: books[0]?._id || '',
              dueWeeks: '4'
            });
          }}
          className="px-6 py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors"
        >
          New Loan
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-codex-muted italic">Loading circulation history...</div>
      ) : loans.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-codex-border text-codex-muted text-sm italic">
          No circulation history or active loans found.
        </div>
      ) : (
        <div className="border border-codex-border bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-codex-border bg-gray-50 text-[10px] font-bold tracking-widest uppercase text-codex-muted">
                  <th className="py-4 px-6">Loan ID</th>
                  <th className="py-4 px-6">Member</th>
                  <th className="py-4 px-6">Book Title</th>
                  <th className="py-4 px-6">Checkout Date</th>
                  <th className="py-4 px-6">Due Date</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-codex-border text-sm">
                {loans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs">{loan._id.substring(loan._id.length - 8).toUpperCase()}</td>
                    <td className="py-4 px-6 font-semibold">{loan.user?.name || 'Deleted Member'}</td>
                    <td className="py-4 px-6 italic font-serif">{loan.book?.title || 'Deleted Book'}</td>
                    <td className="py-4 px-6 text-codex-muted">{new Date(loan.issueDate).toLocaleDateString()}</td>
                    <td className="py-4 px-6 text-codex-muted">{new Date(loan.dueDate).toLocaleDateString()}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full ${
                        loan.status === 'Issued' && new Date(loan.dueDate) < new Date() ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse' :
                        loan.status === 'Issued' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}>
                        {loan.status === 'Issued' && new Date(loan.dueDate) < new Date() ? 'Overdue' : loan.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {loan.status === 'Issued' && (
                        <button 
                          onClick={() => handleReturn(loan._id)}
                          className="text-[10px] font-bold tracking-widest uppercase text-codex-text border-b border-codex-text pb-0.5 hover:text-codex-muted hover:border-codex-muted transition-colors"
                        >
                          Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Borrow Modal */}
      {showBorrowModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-codex-border p-8 max-w-md w-full shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-serif italic text-3xl">Register Loan</h3>
              <button 
                onClick={() => { setShowBorrowModal(false); setError(''); }}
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

            <form onSubmit={handleCreateLoan} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Select Member</label>
                {members.length === 0 ? (
                  <div className="text-xs text-red-700">Please register library members first under the Members tab.</div>
                ) : (
                  <select 
                    value={newLoan.userId}
                    onChange={e => setNewLoan({ ...newLoan, userId: e.target.value })}
                    className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                  >
                    {members.map(m => (
                      <option key={m._id} value={m._id}>{m.name} ({m.email})</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Select Book</label>
                {books.length === 0 ? (
                  <div className="text-xs text-red-700">No books available for loan in the catalog.</div>
                ) : (
                  <select 
                    value={newLoan.bookId}
                    onChange={e => setNewLoan({ ...newLoan, bookId: e.target.value })}
                    className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                  >
                    {books.map(b => (
                      <option key={b._id} value={b._id}>{b.title} by {b.author}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Loan Duration</label>
                <select 
                  value={newLoan.dueWeeks}
                  onChange={e => setNewLoan({ ...newLoan, dueWeeks: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                >
                  <option value="1">1 Week</option>
                  <option value="2">2 Weeks</option>
                  <option value="4">4 Weeks (Standard)</option>
                  <option value="8">8 Weeks (Extended)</option>
                </select>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowBorrowModal(false)}
                  className="flex-1 py-3 border border-codex-border text-codex-text text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={members.length === 0 || books.length === 0}
                  className="flex-1 py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Authorize
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
