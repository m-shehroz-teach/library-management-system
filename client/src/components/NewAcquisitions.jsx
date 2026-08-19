import React, { useState, useEffect } from 'react';

function AcquisitionRow({ accession, title, author, imageUrl, onDelete }) {
  return (
    <div className="flex gap-8 py-8 border-b border-codex-border items-start">
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={title} 
          className="w-48 h-32 object-cover border border-codex-border flex-shrink-0"
        />
      ) : (
        <div className="w-48 h-32 bg-gray-200 border border-codex-border flex-shrink-0 flex items-center justify-center text-xs text-codex-muted font-mono uppercase">
          No Cover
        </div>
      )}
      <div className="flex-1">
        <p className="text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Accession {accession}</p>
        <h3 className="font-serif italic text-4xl mb-1">{title}</h3>
        <p className="text-codex-text text-sm mb-6">{author}</p>
        <div className="flex gap-4">
          <button className="bg-codex-text text-white px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors">
            Catalog Entry
          </button>
          <button 
            onClick={onDelete}
            className="border border-red-200 bg-white text-red-700 px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-red-50 transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NewAcquisitions() {
  const [acquisitions, setAcquisitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    accession: '',
    title: '',
    author: ''
  });
  const [imageFile, setImageFile] = useState(null);

  // Fetch acquisitions from backend
  const fetchAcquisitions = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/acquisitions`);
      if (res.ok) {
        const data = await res.json();
        setAcquisitions(data);
      } else {
        setError('Failed to load acquisitions');
      }
    } catch (err) {
      setError('Could not connect to API server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAcquisitions();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleAddAcquisition = async (e) => {
    e.preventDefault();
    if (!formData.accession || !formData.title || !formData.author) {
      setError('Please fill in all text fields.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      const sendData = new FormData();
      sendData.append('accession', formData.accession);
      sendData.append('title', formData.title);
      sendData.append('author', formData.author);
      if (imageFile) {
        sendData.append('image', imageFile);
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL}/acquisitions`, {
        method: 'POST',
        body: sendData
      });

      const result = await res.json();

      if (res.ok) {
        setAcquisitions([result.acquisition, ...acquisitions]);
        setFormData({ accession: '', title: '', author: '' });
        setImageFile(null);
        setShowAddModal(false);
      } else {
        setError(result.message || 'Failed to create acquisition');
      }
    } catch (err) {
      setError('Connection to server failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to remove this acquisition?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/acquisitions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setAcquisitions(acquisitions.filter(item => item._id !== id));
      } else {
        alert('Failed to delete');
      }
    } catch (err) {
      alert('Failed to connect to server');
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">New Acquisitions</h2>
          <p className="text-codex-muted text-lg">The latest additions to the archive, awaiting cataloguing and shelf assignment.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-codex-text text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
        >
          Add Acquisition
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-codex-muted italic text-sm">
          Loading library acquisitions...
        </div>
      ) : error && acquisitions.length === 0 ? (
        <div className="text-center py-20 text-red-700 italic text-sm border border-dashed border-red-200 bg-red-50">
          {error}
        </div>
      ) : acquisitions.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-codex-border text-codex-muted text-sm italic">
          No new acquisitions logged.
        </div>
      ) : (
        <div className="flex flex-col">
          {acquisitions.map((acq) => (
            <AcquisitionRow 
              key={acq._id}
              accession={acq.accession} 
              title={acq.title} 
              author={acq.author} 
              imageUrl={acq.imageUrl}
              onDelete={() => handleDelete(acq._id)}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-codex-border p-8 max-w-md w-full shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-serif italic text-3xl">Add Acquisition</h3>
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

            <form onSubmit={handleAddAcquisition} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Accession Code</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., ACQ-2026-0001"
                  value={formData.accession}
                  onChange={e => setFormData({ ...formData, accession: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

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
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Author & Year</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Elias Thorne, 1924"
                  value={formData.author}
                  onChange={e => setFormData({ ...formData, author: e.target.value })}
                  className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Cover Image (Cloudinary)</label>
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
                  onClick={() => { setShowAddModal(false); setError(''); }}
                  className="flex-1 py-3 border border-codex-border text-codex-text text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors disabled:bg-codex-muted"
                  disabled={submitting}
                >
                  {submitting ? 'Uploading...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}