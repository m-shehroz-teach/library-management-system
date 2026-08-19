import React, { useState, useEffect } from 'react';

function ReportCard({ title, timeframe, type, onDownload }) {
  return (
    <div className="border border-codex-border p-8 bg-white flex justify-between items-center">
      <div>
        <h3 className="font-serif italic text-3xl mb-2">{title}</h3>
        <p className="text-sm text-codex-muted">{timeframe}</p>
      </div>
      <button 
        onClick={onDownload}
        className="border border-codex-border bg-white text-codex-text px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
      >
        Download {type} & Print
      </button>
    </div>
  );
}

export default function Reporting() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeLoans: 0,
    returnedLoans: 0,
    overdueLoans: 0
  });
  const [reportType, setReportType] = useState('Circulation');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/reporting/stats`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const generateReport = (e) => {
    e.preventDefault();
    setShowPrintPreview(true);
  };

  return (
    <div className="space-y-12 animate-fade-in print:p-0">
      
      {/* Hide default UI elements when printing */}
      <div className="print:hidden space-y-12">
        <div>
          <h2 className="font-serif italic text-5xl mb-3">Reporting</h2>
          <p className="text-codex-text text-lg">Standard reports on circulation, collection growth, and system access.</p>
        </div>

        <div className="grid grid-cols-2 gap-8 pb-12 border-b border-codex-border">
          <ReportCard 
            title="Monthly Circulation Summary" 
            timeframe="Current Active Period" 
            type="PDF" 
            onDownload={() => { setReportType('Circulation'); setShowPrintPreview(true); }}
          />
          <ReportCard 
            title="Overdue Accounts Report" 
            timeframe="Real-time Status" 
            type="PDF" 
            onDownload={() => { setReportType('Members'); setShowPrintPreview(true); }}
          />
          <ReportCard 
            title="Collection Growth Metrics" 
            timeframe="Dynamic Database Stats" 
            type="PDF" 
            onDownload={() => { setReportType('Collections'); setShowPrintPreview(true); }}
          />
          <ReportCard 
            title="System Audit Access Log" 
            timeframe="Librarian Log" 
            type="PDF" 
            onDownload={() => { setReportType('System Audit'); setShowPrintPreview(true); }}
          />
        </div>

        <div>
          <h3 className="font-serif italic text-3xl mb-6">Custom Report</h3>
          <form onSubmit={generateReport} className="flex gap-6 items-end">
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Category</label>
              <select 
                value={reportType}
                onChange={e => setReportType(e.target.value)}
                className="border border-codex-border bg-white px-4 py-3 text-sm w-64 focus:outline-none focus:border-codex-text"
              >
                <option value="Circulation">Circulation Stats</option>
                <option value="Collections">Collections Index</option>
                <option value="Members">Library Members</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Reference Date</label>
              <input 
                type="date" 
                value={reportDate}
                onChange={e => setReportDate(e.target.value)}
                className="border border-codex-border bg-white px-4 py-3 text-sm w-64 focus:outline-none focus:border-codex-text"
              />
            </div>
            <button 
              type="submit"
              className="bg-codex-text text-white px-8 py-3.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
            >
              Generate
            </button>
          </form>
        </div>
      </div>

      {/* Print Preview Panel */}
      {showPrintPreview && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto p-16 print:relative print:p-0 print:inset-auto">
          <div className="max-w-4xl mx-auto space-y-12">
            
            {/* Control header - hidden on printout */}
            <div className="flex justify-between items-center border-b border-codex-border pb-6 print:hidden">
              <span className="font-serif italic text-2xl">Report Generator Panel</span>
              <div className="flex gap-4">
                <button 
                  onClick={handlePrint}
                  className="bg-codex-text text-white px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
                >
                  Print / Save PDF
                </button>
                <button 
                  onClick={() => setShowPrintPreview(false)}
                  className="border border-codex-border px-6 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-gray-50 transition-colors"
                >
                  Close Preview
                </button>
              </div>
            </div>

            {/* Document Layout */}
            <div className="space-y-10 font-sans text-codex-text">
              <div className="flex justify-between items-end border-b-2 border-codex-text pb-6">
                <div>
                  <h1 className="font-serif italic text-5xl tracking-tight mb-1">Codex Archives.</h1>
                  <p className="text-[10px] font-bold tracking-widest text-codex-muted uppercase">SYSTEM GENERATED EXECUTIVE REPORT</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-bold">Report Type: {reportType}</p>
                  <p className="text-codex-muted">Generated: {reportDate}</p>
                </div>
              </div>

              {/* Summary Stats Table */}
              <div className="grid grid-cols-4 gap-6 border-b border-codex-border pb-10">
                <div className="p-4 bg-gray-50 border border-codex-border">
                  <h4 className="text-[9px] font-bold tracking-widest uppercase text-codex-muted mb-1">Total Volumes</h4>
                  <p className="font-serif italic text-3xl">{stats.totalBooks}</p>
                </div>
                <div className="p-4 bg-gray-50 border border-codex-border">
                  <h4 className="text-[9px] font-bold tracking-widest uppercase text-codex-muted mb-1">Active Loans</h4>
                  <p className="font-serif italic text-3xl">{stats.activeLoans}</p>
                </div>
                <div className="p-4 bg-gray-50 border border-codex-border">
                  <h4 className="text-[9px] font-bold tracking-widest uppercase text-codex-muted mb-1">Overdue Items</h4>
                  <p className="font-serif italic text-3xl text-red-700">{stats.overdueLoans}</p>
                </div>
                <div className="p-4 bg-gray-50 border border-codex-border">
                  <h4 className="text-[9px] font-bold tracking-widest uppercase text-codex-muted mb-1">Registered Members</h4>
                  <p className="font-serif italic text-3xl">{stats.totalMembers}</p>
                </div>
              </div>

              {/* Context Specific Body */}
              {reportType === 'Circulation' && (
                <div className="space-y-6">
                  <h3 className="font-serif italic text-2xl border-b border-codex-border pb-2">Circulation Insights</h3>
                  <p className="text-sm leading-relaxed">
                    The active circulation analysis indicates a database state tracking {stats.activeLoans} total checked-out resources, with {stats.overdueLoans} currently exceeding their due return dates. The librarian is advised to issue notices for pending items.
                  </p>
                </div>
              )}

              {reportType === 'Collections' && (
                <div className="space-y-6">
                  <h3 className="font-serif italic text-2xl border-b border-codex-border pb-2">Collections Overview</h3>
                  <p className="text-sm leading-relaxed">
                    The total library index aggregates {stats.totalBooks} distinct catalog records. Volume expansion statistics are logged dynamically and remain queryable in the digital index.
                  </p>
                </div>
              )}

              {reportType === 'Members' && (
                <div className="space-y-6">
                  <h3 className="font-serif italic text-2xl border-b border-codex-border pb-2">Membership Status</h3>
                  <p className="text-sm leading-relaxed">
                    A total count of {stats.totalMembers} research and admin profiles are registered with active database permissions. Audit access is refreshed during every transaction.
                  </p>
                </div>
              )}

              {/* Signatures */}
              <div className="pt-24 grid grid-cols-2 gap-16 text-sm">
                <div className="border-t border-codex-border pt-4">
                  <p className="font-bold">Chief Librarian Signature</p>
                  <p className="text-xs text-codex-muted">Codex Archives Authority</p>
                </div>
                <div className="border-t border-codex-border pt-4 text-right">
                  <p className="font-bold">Date of Sign-off</p>
                  <p className="text-xs text-codex-muted">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}