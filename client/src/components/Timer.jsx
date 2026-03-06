import { useState } from 'react';
import socket from '../socket.js';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function Timer({ timer, isAdmin }) {
  const [durationInput, setDurationInput] = useState(timer.duration);
  const isUrgent = timer.remaining <= 10 && timer.remaining > 0;

  const handleSetDuration = () => {
    const d = parseInt(durationInput, 10);
    if (!d || d < 1) return;
    socket.emit('set-timer', { duration: d });
  };

  const handleStart = () => {
    socket.emit('start-timer');
  };

  const handleReset = () => {
    socket.emit('reset-timer');
  };

  return (
    <div className="timer-panel">
      <h3>Timer</h3>
      <div className={`timer-display${isUrgent ? ' urgent' : ''}`}>
        {formatTime(timer.remaining)}
      </div>
      {isAdmin ? (
        <div className="timer-controls">
          <div className="timer-duration-row">
            <input
              type="number"
              min="1"
              max="600"
              value={durationInput}
              onChange={e => setDurationInput(e.target.value)}
              disabled={timer.running}
            />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>sec</span>
            <button
              className="btn-secondary"
              onClick={handleSetDuration}
              disabled={timer.running}
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
            >
              Set
            </button>
          </div>
          <div className="timer-buttons">
            <button
              className="btn-success"
              onClick={handleStart}
              disabled={timer.running || timer.remaining === 0}
            >
              Start
            </button>
            <button
              className="btn-secondary"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>
      ) : (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {timer.running ? 'Counting down…' : 'Waiting for admin'}
        </div>
      )}
    </div>
  );
}
