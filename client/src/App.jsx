import { useState, useEffect } from 'react';
import socket from './socket.js';
import NameEntry from './components/NameEntry.jsx';
import GameRoom from './components/GameRoom.jsx';

export default function App() {
  const [phase, setPhase] = useState('entry');
  const [gameId, setGameId] = useState(null);
  const [myId, setMyId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [roundHistory, setRoundHistory] = useState([]);

  const urlGameId = new URLSearchParams(window.location.search).get('game');

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => {
      setMyId(socket.id);
    });

    socket.on('game-state', (state) => {
      setGameState(state);
      setIsAdmin(state.adminId === socket.id);
      setPhase('game');
    });

    socket.on('player-joined', ({ playerId, name, customJoke, ready }) => {
      setGameState(prev => {
        if (!prev) return prev;
        const exists = prev.players.find(p => p.playerId === playerId);
        if (exists) return prev;
        return { ...prev, players: [...prev.players, { playerId, name, customJoke, ready, vote: null }] };
      });
    });

    socket.on('player-left', ({ playerId, newAdminId }) => {
      setGameState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          adminId: newAdminId,
          players: prev.players.filter(p => p.playerId !== playerId)
        };
      });
      if (newAdminId === socket.id) {
        setIsAdmin(true);
      }
    });

    socket.on('vote-cast', ({ playerId, ready }) => {
      setGameState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          players: prev.players.map(p =>
            p.playerId === playerId ? { ...p, ready } : p
          )
        };
      });
    });

    socket.on('cards-revealed', ({ votes, average }) => {
      setGameState(prev => {
        if (!prev) return prev;
        const updatedPlayers = prev.players.map(p => {
          const v = votes.find(vv => vv.playerId === p.playerId);
          return v ? { ...p, vote: v.vote } : p;
        });
        return { ...prev, revealed: true, players: updatedPlayers, average };
      });
    });

    socket.on('round-reset', () => {
      setRoundHistory([]);
      setGameState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          revealed: false,
          average: null,
          players: prev.players.map(p => ({ ...p, vote: null, ready: false }))
        };
      });
    });

    socket.on('voting-reopened', () => {
      setGameState(prev => {
        if (!prev) return prev;
        // Snapshot the revealed state into history
        setRoundHistory(h => [
          ...h,
          { players: prev.players.map(p => ({ ...p })), average: prev.average }
        ]);
        // Keep votes intact — players see their previous selection
        return { ...prev, revealed: false, average: null };
      });
    });

    socket.on('tick', ({ remaining }) => {
      setGameState(prev => {
        if (!prev) return prev;
        return { ...prev, timer: { ...prev.timer, remaining, running: true } };
      });
    });

    socket.on('timer-started', () => {
      setGameState(prev => {
        if (!prev) return prev;
        return { ...prev, timer: { ...prev.timer, running: true } };
      });
    });

    socket.on('timer-done', () => {
      setGameState(prev => {
        if (!prev) return prev;
        return { ...prev, timer: { ...prev.timer, remaining: 0, running: false } };
      });
    });

    socket.on('timer-updated', ({ duration, remaining }) => {
      setGameState(prev => {
        if (!prev) return prev;
        return { ...prev, timer: { duration, remaining, running: false } };
      });
    });

    return () => {
      socket.off('connect');
      socket.off('game-state');
      socket.off('player-joined');
      socket.off('player-left');
      socket.off('vote-cast');
      socket.off('cards-revealed');
      socket.off('round-reset');
      socket.off('voting-reopened');
      socket.off('tick');
      socket.off('timer-started');
      socket.off('timer-done');
      socket.off('timer-updated');
      socket.disconnect();
    };
  }, []);

  const handleGameJoined = (id) => {
    setGameId(id);
  };

  if (phase === 'game' && gameState) {
    return (
      <GameRoom
        gameId={gameId}
        myId={socket.id}
        isAdmin={isAdmin}
        gameState={gameState}
        roundHistory={roundHistory}
      />
    );
  }

  return (
    <NameEntry
      urlGameId={urlGameId}
      onGameJoined={handleGameJoined}
    />
  );
}
