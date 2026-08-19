import React, { useState, useEffect } from 'react';
import Pusher from 'pusher-js';

function MetricCard({ title, value, isAlert }) {
  return (
    <div className="border-t border-b border-codex-border py-4">
      <h4 className="text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">{title}</h4>
      <p className={`font-serif italic text-4xl ${isAlert ? 'text-red-700' : 'text-codex-text'}`}>{value}</p>
    </div>
  );
}

function BookCard({ title, author, category, isbn, totalCopies, availableCopies, imageUrl }) {
  const isAvailable = availableCopies > 0;
  return (
    <div className="group border border-codex-border p-6 bg-white hover:shadow-sm transition-all flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[9px] font-bold tracking-widest uppercase text-codex-muted">{category}</span>
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-1 ${isAvailable ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
            {isAvailable ? 'AVAILABLE' : 'OUT OF STOCK'}
          </span>
        </div>
        
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full aspect-[3/4] object-cover mb-4 border border-codex-border"
          />
        ) : (
          <div className="bg-gray-200 aspect-[3/4] mb-4 border border-codex-border flex items-center justify-center text-xs text-codex-muted font-mono uppercase">
            No Cover
          </div>
        )}

        <h4 className="text-lg font-serif italic mb-1 leading-snug">{title}</h4>
        <p className="text-sm text-codex-muted mb-4">{author}</p>
      </div>

      <div className="border-t border-codex-border pt-3 mt-2 flex justify-between text-[10px] text-codex-muted">
        <span>ISBN: {isbn}</span>
        <span>Copies: {availableCopies} / {totalCopies}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'Architecture',
    totalCopies: 1
  });
  const [imageFile, setImageFile] = useState(null);

  const [metrics, setMetrics] = useState({
    activeLoans: 0,
    reserved: 0,
    overdue: 0,
    digitalAccess: '100%'
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch Books
      const booksRes = await fetch(`${import.meta.env.VITE_API_URL}/books`);
      if (booksRes.ok) {
        const booksData = await booksRes.json();
        setBooks(booksData);
      }

      // Fetch Stats
      const statsRes = await fetch(`${import.meta.env.VITE_API_URL}/reporting/stats`);
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setMetrics({
          activeLoans: stats.activeLoans,
          reserved: stats.totalMembers,
          overdue: stats.overdueLoans,
          digitalAccess: '100%'
        });
      }

      // Fetch Recent Activity (Transactions)
      const transRes = await fetch(`${import.meta.env.VITE_API_URL}/transactions`);
      if (transRes.ok) {
        const transData = await transRes.json();
        setActivities(transData.slice(0, 5));
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Initialize Pusher Client
    const pusherClient = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER
    });

    const channel = pusherClient.subscribe('library-channel');
    channel.bind('transaction-update', (data) => {
      console.log('Real-time transaction event received:', data);
      fetchDashboardData();
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.author || !formData.isbn) {
      setError('Please fill in all text fields');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      const sendData = new FormData();
      sendData.append('title', formData.title);
      sendData.append('author', formData.author);
      sendData.append('isbn', formData.isbn);
      sendData.append('category', formData.category);
      sendData.append('totalCopies', formData.totalCopies);
      if (imageFile) {
        sendData.append('image', imageFile);
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL}/books`, {
        method: 'POST',
        body: sendData
      });
      const result = await res.json();
      if (res.ok) {
        setBooks([result.book, ...books]);
        setShowAddModal(false);
        setFormData({ title: '', author: '', isbn: '', category: 'Architecture', totalCopies: 1 });
        setImageFile(null);
        setError('');
        fetchDashboardData();
      } else {
        setError(result.message || 'Failed to add book');
      }
    } catch (err) {
      setError('Failed to connect to server.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-16 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">The Central Catalog</h2>
          <p className="text-codex-muted text-sm">Managing unique volumes and active research memberships with cover previews.</p>
        </div>
        <div className="flex gap-4 items-end">
          <input 
            type="text" 
            placeholder="Search titles, authors..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64 border border-codex-border px-4 py-2 text-sm focus:outline-none focus:border-codex-text bg-transparent" 
          />
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-codex-text text-white px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
          >
            Add New Entry
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-8">
        <MetricCard title="Active Loans" value={metrics.activeLoans} />
        <MetricCard title="Members Registered" value={metrics.reserved} />
        <MetricCard title="Overdue Books" value={metrics.overdue} isAlert={metrics.overdue > 0} />
        <MetricCard title="System Health" value={metrics.digitalAccess} />
      </div>

      <section>
        <div className="flex justify-between items-end border-b border-codex-border pb-3 mb-8">
          <h3 className="font-serif italic text-2xl">Digital Catalog</h3>
          <span className="text-[10px] font-bold tracking-widest uppercase text-codex-muted">{filteredBooks.length} items found</span>
        </div>
        {loading ? (
          <div className="text-center py-12 text-codex-muted italic">Loading catalog...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-codex-border text-codex-muted text-sm italic">
            No entries matching search criteria found.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-8">
            {filteredBooks.map((book) => (
              <BookCard 
                key={book._id}
                title={book.title} 
                author={book.author} 
                category={book.category}
                isbn={book.isbn}
                totalCopies={book.totalCopies}
                availableCopies={book.availableCopies}
                imageUrl={book.imageUrl}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="border-b border-codex-border pb-3 mb-4">
          <h3 className="font-serif italic text-2xl">Recent Activity Log</h3>
        </div>
        {activities.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-codex-border text-codex-muted text-sm italic">
            No recent borrowing activity recorded.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[10px] font-bold tracking-widest uppercase text-codex-muted border-b border-codex-border">
                <th className="pb-3 font-normal w-1/4">Member</th>
                <th className="pb-3 font-normal w-1/3">Resource Book</th>
                <th className="pb-3 font-normal w-1/4">Due Date</th>
                <th className="pb-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-codex-border">
              {activities.map((act) => (
                <tr key={act._id}>
                  <td className="py-4 font-medium">{act.user?.name || 'Unknown'}</td>
                  <td className="py-4 text-codex-muted italic font-serif">{act.book?.title || 'Unknown Resource'}</td>
                  <td className="py-4 font-serif italic text-codex-muted">{new Date(act.dueDate).toLocaleDateString()}</td>
                  <td className="py-4">
                    <span className={`text-[10px] font-bold tracking-widest uppercase ${act.status === 'Returned' ? 'text-green-700' : 'text-amber-700'}`}>
                      {act.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Add Entry Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-codex-border p-8 max-w-md w-full shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-serif italic text-3xl">Catalog Book Entry</h3>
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

            <form onSubmit={handleAddBook} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Book Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., The Architecture of Silence"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Author</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Elias Thorne"
                  value={formData.author}
                  onChange={e => setFormData({ ...formData, author: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">ISBN</label>
                  <input 
                    type="text" 
                    required
                    placeholder="978-..."
                    value={formData.isbn}
                    onChange={e => setFormData({ ...formData, isbn: e.target.value })}
                    className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Total Copies</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={formData.totalCopies}
                    onChange={e => setFormData({ ...formData, totalCopies: parseInt(e.target.value) || 1 })}
                    className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Category</label>
                <select 
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                >
                  <option value="Architecture">Architecture</option>
                  <option value="Manuscripts">Rare Manuscripts</option>
                  <option value="Philosophy">Natural Philosophy</option>
                  <option value="History">Local History</option>
                  <option value="Science">Modern Science</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Cover Image File</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-codex-muted file:mr-4 file:py-2.5 file:px-4 file:border file:border-codex-border file:bg-white file:text-codex-text file:text-xs file:font-bold file:tracking-widest file:uppercase hover:file:bg-gray-50 file:cursor-pointer"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 border border-codex-border text-codex-text text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors"
                  disabled={submitting}
                >
                  {submitting ? 'Uploading...' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}