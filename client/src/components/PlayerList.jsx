import { useState } from 'react';
import PlayerAvatar from './PlayerAvatar.jsx';
import { getJoke } from '../playerJokes.js';

const SPECIAL_VOTES = ['☕', '🤷'];

function PlayerCard({ player, isMe, isAdmin, showJoke, onToggleJoke, jokeIndex, myVote }) {
  const stateClass = player.ready ? 'player-card-voted' : 'player-card-waiting';
  const voteIndicator = isMe && player.ready && SPECIAL_VOTES.includes(myVote)
    ? myVote
    : '✓';
  return (
    <div className={`player-card ${stateClass}${isMe ? ' player-card-mine' : ''}`}>
      <div className="player-card-avatar">
        <PlayerAvatar name={player.name} size={72} />
        {player.ready && <div className="player-card-check">{voteIndicator}</div>}
      </div>

      <div className="player-card-name">{player.name}</div>
      {isMe && <div className="player-card-you-tag">you</div>}
      {isAdmin && <div className="player-card-crown">👑</div>}

      <button
        className="player-card-joke-btn"
        onClick={onToggleJoke}
        title="Reveal their thoughts"
      >
        {showJoke ? '🤫' : '💬'}
      </button>

      {showJoke && (
        <div className="player-card-joke">{getJoke(player.name, jokeIndex, player.customJoke)}</div>
      )}
    </div>
  );
}

export default function PlayerList({ players, adminId, myId, jokeIndex, myVote }) {
  const [openJokeId, setOpenJokeId] = useState(null);
  const voted = players.filter(p => p.ready).length;

  return (
    <div className="player-grid-section">
      <div className="player-grid-header">
        <span className="player-grid-title">Players</span>
        <span className="player-grid-count">{voted}/{players.length} voted</span>
      </div>
      <div className="player-grid">
        {players.map(player => (
          <PlayerCard
            key={player.playerId}
            player={player}
            isMe={player.playerId === myId}
            isAdmin={player.playerId === adminId}
            showJoke={openJokeId === player.playerId}
            onToggleJoke={() => setOpenJokeId(id => id === player.playerId ? null : player.playerId)}
            jokeIndex={jokeIndex}
            myVote={player.playerId === myId ? myVote : null}
          />
        ))}
      </div>
    </div>
  );
}
