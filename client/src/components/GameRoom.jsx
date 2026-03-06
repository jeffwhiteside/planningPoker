import { useState } from 'react';
import socket from '../socket.js';
import PlayerList from './PlayerList.jsx';
import CardDeck from './CardDeck.jsx';
import RevealedCards from './RevealedCards.jsx';
import Timer from './Timer.jsx';

export default function GameRoom({ gameId, myId, isAdmin, gameState, roundHistory }) {
  const [copied, setCopied] = useState(false);
  const [roundKey, setRoundKey] = useState(0);
  const [myVote, setMyVote] = useState(null);

  const shareUrl = `${window.location.origin}/?game=${gameId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleReveal = () => socket.emit('reveal-cards');
  const handleReopen = () => { socket.emit('reopen-voting'); };          // don't reset deck
  const handleReset  = () => { socket.emit('reset-round'); setRoundKey(k => k + 1); setMyVote(null); };

  return (
    <div className="game-room">

      {/* ── Header ── */}
      <div className="game-room-header">
        <div className="game-room-header-logo">
          <img src="/commandlink-logo.png" alt="CommandLink" />
        </div>
        <div className="game-room-header-right">
          {isAdmin && (
            <div className="admin-controls">
              {!gameState.revealed ? (
                <button
                  className="btn-primary"
                  onClick={handleReveal}
                  disabled={gameState.players.length === 0}
                >
                  Reveal Cards
                </button>
              ) : (
                <button className="btn-secondary" onClick={handleReopen}>
                  Reopen Voting
                </button>
              )}
              <button className="btn-secondary" onClick={handleReset}>
                New Round
              </button>
            </div>
          )}
          <div className="share-url">
            <span>{shareUrl}</span>
            <button onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</button>
          </div>
        </div>
      </div>

      {/* ── Player grid (full width) ── */}
      <PlayerList
        players={gameState.players}
        adminId={gameState.adminId}
        myId={myId}
        jokeIndex={gameState.jokeIndex ?? 0}
        myVote={myVote}
      />

      {/* ── Cards + Timer row ── */}
      <div className="game-lower">
        <div className="game-lower-main">
          {gameState.revealed ? (
            <RevealedCards
              players={gameState.players}
              average={gameState.average}
              label="Current Round"
            />
          ) : (
            <CardDeck
              key={roundKey}
              revealed={gameState.revealed}
              initialVote={gameState.players.find(p => p.playerId === myId)?.vote ?? null}
              onVote={setMyVote}
            />
          )}

          {roundHistory.length > 0 && (
            <div className="round-history">
              <h3 className="round-history-title">Previous Rounds</h3>
              {[...roundHistory].reverse().map((entry, i) => (
                <RevealedCards
                  key={i}
                  players={entry.players}
                  average={entry.average}
                  label={`Round ${roundHistory.length - i}`}
                  collapsed
                />
              ))}
            </div>
          )}
        </div>

        {gameState.timer && (
          <div className="game-lower-timer">
            <Timer timer={gameState.timer} isAdmin={isAdmin} />
          </div>
        )}
      </div>

    </div>
  );
}
