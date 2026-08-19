import React, { useState, useEffect } from 'react';

function CollectionCard({ title, volumes, description, onDelete }) {
  return (
    <div className="border border-codex-border p-8 bg-white flex flex-col justify-between min-h-[240px]">
      <div>
        <div className="flex justify-between items-start mb-6">
          <h3 className="font-serif italic text-4xl max-w-[70%] leading-tight">{title}</h3>
          <span className="text-[10px] font-bold tracking-widest uppercase text-codex-muted mt-2">{volumes} Volumes</span>
        </div>
        <p className="text-sm text-codex-text leading-relaxed">{description}</p>
      </div>
      <div className="flex justify-between items-center mt-8">
        <button className="text-[10px] font-bold tracking-widest uppercase text-codex-text border-b border-codex-text pb-0.5 hover:text-codex-muted hover:border-codex-muted transition-colors">
          Open Collection
        </button>
        <button 
          onClick={onDelete}
          className="text-[10px] font-bold tracking-widest uppercase text-red-700 hover:text-red-900 transition-colors"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default function Collections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    volumes: '',
    description: ''
  });

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/collections`);
      if (res.ok) {
        const data = await res.json();
        setCollections(data);
      }
    } catch (err) {
      console.error('Error fetching collections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleAddCollection = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.volumes || !formData.description) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/collections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (res.ok) {
        setCollections([result.collection, ...collections]);
        setShowAddModal(false);
        setFormData({ title: '', volumes: '', description: '' });
        setError('');
      } else {
        setError(result.message || 'Failed to create collection');
      }
    } catch (err) {
      setError('Connection error.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this collection?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/collections/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCollections(collections.filter(c => c._id !== id));
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">Collections</h2>
          <p className="text-codex-text text-lg">Curated groupings across the archive, organized by subject and period.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-codex-text text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
        >
          Add Collection
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-codex-muted italic">Loading collections...</div>
      ) : collections.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-codex-border text-codex-muted text-sm italic">
          No collections registered in the archive.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-8">
          {collections.map((col) => (
            <CollectionCard 
              key={col._id}
              title={col.title} 
              volumes={col.volumes} 
              description={col.description}
              onDelete={() => handleDelete(col._id)}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-codex-border p-8 max-w-md w-full shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-serif italic text-3xl">Create Archive Collection</h3>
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

            <form onSubmit={handleAddCollection} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Collection Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Rare Manuscripts"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Volumes Count</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., 1,847"
                  value={formData.volumes}
                  onChange={e => setFormData({ ...formData, volumes: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Description</label>
                <textarea 
                  required
                  rows="3"
                  placeholder="Summarize the collection items..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg resize-none"
                />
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}