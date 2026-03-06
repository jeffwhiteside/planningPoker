import { useState } from 'react';
import socket from '../socket.js';

export default function NameEntry({ urlGameId, onGameJoined }) {
  const [name, setName] = useState('');
  const [customJoke, setCustomJoke] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasCustomName = name.trim().length > 0;

  const handleCreate = () => {
    setLoading(true);
    setError('');
    socket.emit('create-game', (res) => {
      const gameId = res.gameId;
      window.history.pushState({}, '', `/?game=${gameId}`);
      socket.emit('join-game', { gameId, name, customJoke: hasCustomName ? customJoke : null });
      onGameJoined(gameId);
    });
  };

  const handleJoin = () => {
    if (!urlGameId) return;
    setLoading(true);
    setError('');
    socket.emit('join-game', { gameId: urlGameId, name, customJoke: hasCustomName ? customJoke : null });
    onGameJoined(urlGameId);

    const onError = ({ message }) => {
      setError(message);
      setLoading(false);
      socket.off('error', onError);
    };
    socket.once('error', onError);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      urlGameId ? handleJoin() : handleCreate();
    }
  };

  return (
    <div className="name-entry">
      <div className="name-entry-logo">
        <img src="/commandlink-logo.png" alt="CommandLink" />
      </div>
      <h1>Planning <span>Poker</span></h1>
      <p className="subtitle">Estimate together, ship smarter.</p>
      <div className="name-entry-card">
        <div>
          <label htmlFor="player-name">Your name</label>
          <input
            id="player-name"
            type="text"
            placeholder="Leave blank for a funny name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={32}
          />
        </div>
        {hasCustomName && (
          <div>
            <label htmlFor="player-joke">Your 💬 quote <span className="label-optional">(optional)</span></label>
            <input
              id="player-joke"
              type="text"
              placeholder="Your official stance on agile, a hot take, an alibi…"
              value={customJoke}
              onChange={e => setCustomJoke(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={160}
            />
          </div>
        )}
        {error && <div className="error-banner">{error}</div>}
        {urlGameId ? (
          <button className="btn-primary" onClick={handleJoin} disabled={loading}>
            Join Game
          </button>
        ) : (
          <button className="btn-primary" onClick={handleCreate} disabled={loading}>
            Create Game
          </button>
        )}
      </div>
    </div>
  );
}
