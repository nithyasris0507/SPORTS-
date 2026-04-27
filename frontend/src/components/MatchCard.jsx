import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function MatchCard({ match }) {
  const meterRef = useRef(null);

  // Animate the similarity meter bar on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (meterRef.current) {
        meterRef.current.style.width = `${match.similarity_score}%`;
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [match.similarity_score]);

  // Color the score based on severity
  const scoreColor =
    match.similarity_score >= 95 ? '#ef4444' :
    match.similarity_score >= 85 ? '#eab308' :
    '#4ade80';

  return (
    <div className="card" id={`match-card-${match.id}`}>
      {/* Header: Original filename and timestamp */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>
          vs. {match.original_filename}
        </h3>
        <span style={{ color: scoreColor, fontWeight: 700, fontSize: '1.5rem' }}>
          {match.similarity_score.toFixed(1)}%
        </span>
      </div>

      {/* Similarity Meter */}
      <div className="similarity-meter" style={{ marginTop: '1rem' }}>
        <div
          ref={meterRef}
          className="meter-fill"
          style={{ background: `linear-gradient(90deg, ${scoreColor}88, ${scoreColor})` }}
        ></div>
      </div>

      {/* Match Details */}
      <div className="match-details">
        <a
          className="match-source"
          href={match.source_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={14} />
          {match.source_url.length > 35 ? match.source_url.slice(0, 35) + '…' : match.source_url}
        </a>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          {new Date(match.detected_at).toLocaleDateString()}
        </span>
      </div>

      {/* Found Image URL */}
      <p style={{
        marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)',
        wordBreak: 'break-all'
      }}>
        Found: {match.found_image_url}
      </p>
    </div>
  );
}

export default MatchCard;
