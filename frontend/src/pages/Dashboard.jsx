import { useState, useEffect } from 'react';
import { ScanSearch, AlertTriangle, ShieldCheck, Clock, ExternalLink } from 'lucide-react';
import MatchCard from '../components/MatchCard';

const API_URL = 'http://localhost:8000';

function Dashboard() {
  const [matches, setMatches] = useState([]);
  const [scanUrl, setScanUrl] = useState('http://localhost:9000');
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState('');

  // Fetch detected matches on load
  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`${API_URL}/scanner/matches`);
      const data = await res.json();
      setMatches(data);
    } catch (err) {
      console.error('Failed to fetch matches', err);
    }
  };

  // Trigger a new scan
  const triggerScan = async () => {
    setScanning(true);
    setScanMsg('');
    try {
      const res = await fetch(`${API_URL}/scanner/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_url: scanUrl }),
      });
      const data = await res.json();
      setScanMsg(data.message);
      // Refetch matches after a short delay for the background scan to finish
      setTimeout(() => {
        fetchMatches();
        setScanning(false);
      }, 5000);
    } catch (err) {
      setScanMsg('Error triggering scan.');
      setScanning(false);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="header-section">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Monitor unauthorized media usage in real-time</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: 'rgba(239, 68, 68, 0.1)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: '#ef4444'
            }}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Matches Found</p>
              <p style={{ fontSize: '2rem', fontWeight: 700 }}>{matches.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: 'rgba(74, 222, 128, 0.1)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: '#4ade80'
            }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Avg. Similarity</p>
              <p style={{ fontSize: '2rem', fontWeight: 700 }}>
                {matches.length > 0
                  ? (matches.reduce((sum, m) => sum + m.similarity_score, 0) / matches.length).toFixed(1) + '%'
                  : '—'}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: 'rgba(59, 130, 246, 0.1)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: '#3b82f6'
            }}>
              <Clock size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Last Scan</p>
              <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                {matches.length > 0
                  ? new Date(matches[0].detected_at).toLocaleString()
                  : 'Never'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scanner Trigger */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>
          <ScanSearch size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
          Scan a Target URL
        </h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            id="scan-url-input"
            className="input-field"
            type="text"
            value={scanUrl}
            onChange={(e) => setScanUrl(e.target.value)}
            placeholder="https://example.com/gallery"
            style={{ flex: 1 }}
          />
          <button
            id="scan-trigger-btn"
            className="btn-primary"
            onClick={triggerScan}
            disabled={scanning}
          >
            {scanning ? <><span className="spinner"></span> Scanning...</> : <><ScanSearch size={18} /> Scan Now</>}
          </button>
        </div>
        {scanMsg && (
          <p style={{ marginTop: '0.75rem', color: 'var(--primary)', fontSize: '0.9rem' }}>
            {scanMsg}
          </p>
        )}
      </div>

      {/* Match Results */}
      <h2 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem' }}>
        Detected Matches
      </h2>
      {matches.length > 0 ? (
        <div className="dashboard-grid">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <ShieldCheck size={64} />
          <h3 style={{ marginTop: '1rem', fontWeight: 600 }}>All Clear!</h3>
          <p>No unauthorized media detected yet. Trigger a scan to begin monitoring.</p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
