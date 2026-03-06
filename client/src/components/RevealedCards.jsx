import { useState } from 'react';
import PlayerAvatar from './PlayerAvatar.jsx';

const SHIRKERS_LABELS = [
  "Watching the clock",
  "Mentally checked out",
  "Still buffering…",
  "Definitely not asleep",
  "In a meeting about meetings",
  "Reading the room (poorly)",
  "Their WiFi died, probably",
  "Sent to the shadow realm",
];

function randomShirkerLabel() {
  return SHIRKERS_LABELS[Math.floor(Math.random() * SHIRKERS_LABELS.length)];
}

function PlayerCard({ player }) {
  const isSpecial = typeof player.vote === 'string';
  return (
    <div className="revealed-player">
      <PlayerAvatar name={player.name} size={48} />
      <div className={`revealed-card${player.vote === null ? ' no-vote' : isSpecial ? ' special-vote' : ''}`}>
        {player.vote !== null ? player.vote : '—'}
      </div>
      <div className="revealed-player-name" title={player.name}>
        {player.name}
      </div>
    </div>
  );
}

export default function RevealedCards({ players, average, label, collapsed: initialCollapsed = false }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [shirkerLabel] = useState(randomShirkerLabel);

  const voters   = players.filter(p => p.vote !== null && typeof p.vote === 'number');
  const shirkers = players.filter(p => p.vote === null || typeof p.vote === 'string');

  return (
    <div className="revealed-cards">
      <div className="revealed-header" onClick={() => setCollapsed(c => !c)}>
        <h3>{label || 'Results'}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {collapsed && average !== null && (
            <span className="average-inline">avg <strong>{average}</strong></span>
          )}
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {collapsed ? '▸' : '▾'}
          </span>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Voters */}
          {voters.length > 0 && (
            <div className="revealed-grid">
              {voters.map(p => <PlayerCard key={p.playerId} player={p} />)}
            </div>
          )}

          <div className="average-display">
            {average !== null
              ? <>Average: <span>{average}</span></>
              : <span style={{ color: 'var(--text-muted)' }}>No numeric votes cast</span>
            }
          </div>

          {/* Shirkers */}
          {shirkers.length > 0 && (
            <div className="shirkers-section">
              <div className="shirkers-label">🙈 {shirkerLabel}</div>
              <div className="revealed-grid">
                {shirkers.map(p => <PlayerCard key={p.playerId} player={p} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
