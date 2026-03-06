const rooms = new Map();
const timers = new Map();

function createRoom(adminId) {
  const room = {
    adminId,
    revealed: false,
    jokeIndex: Math.floor(Math.random() * 3),
    timer: { duration: 60, remaining: 60, running: false },
    players: new Map(),
    usedNames: new Set()
  };
  return room;
}

function getRoom(gameId) {
  return rooms.get(gameId);
}

function setRoom(gameId, room) {
  rooms.set(gameId, room);
}

function deleteRoom(gameId) {
  stopTimer(gameId);
  rooms.delete(gameId);
}

function addPlayer(gameId, socketId, name, customJoke = null) {
  const room = rooms.get(gameId);
  if (!room) return false;
  room.players.set(socketId, { name, customJoke, vote: null, ready: false });
  room.usedNames.add(name);
  return true;
}

function getRoomUsedNames(gameId) {
  const room = rooms.get(gameId);
  return room ? room.usedNames : new Set();
}

function removePlayer(gameId, socketId) {
  const room = rooms.get(gameId);
  if (!room) return;
  room.players.delete(socketId);
  if (room.players.size === 0) {
    deleteRoom(gameId);
    return null;
  }
  // If admin left, assign a new admin
  if (room.adminId === socketId) {
    const nextAdmin = room.players.keys().next().value;
    room.adminId = nextAdmin;
  }
  return room;
}

function castVote(gameId, socketId, vote) {
  const room = rooms.get(gameId);
  if (!room) return false;
  const player = room.players.get(socketId);
  if (!player) return false;
  player.vote = vote;
  player.ready = true;
  return true;
}

function revealCards(gameId) {
  const room = rooms.get(gameId);
  if (!room) return null;
  room.revealed = true;
  const votes = [];
  let total = 0;
  let count = 0;
  room.players.forEach((player, id) => {
    votes.push({ playerId: id, name: player.name, vote: player.vote });
    if (player.vote !== null && typeof player.vote === 'number') {
      total += player.vote;
      count++;
    }
  });
  const average = count > 0 ? Math.round((total / count) * 10) / 10 : null;
  return { votes, average };
}

function resetRound(gameId) {
  const room = rooms.get(gameId);
  if (!room) return false;
  room.revealed = false;
  room.players.forEach(player => {
    player.vote = null;
    player.ready = false;
  });
  return true;
}

// Reopen voting: just hide the reveal — keep all votes so players
// see their previous selection and can change it if they want
function reopenVoting(gameId) {
  const room = rooms.get(gameId);
  if (!room) return false;
  room.revealed = false;
  return true;
}

function getRoomSnapshot(gameId) {
  const room = rooms.get(gameId);
  if (!room) return null;
  const players = [];
  room.players.forEach((player, id) => {
    players.push({ playerId: id, name: player.name, customJoke: player.customJoke, ready: player.ready, vote: room.revealed ? player.vote : null });
  });
  return {
    adminId: room.adminId,
    revealed: room.revealed,
    jokeIndex: room.jokeIndex,
    timer: { ...room.timer },
    players
  };
}

function startTimer(gameId, io) {
  const room = rooms.get(gameId);
  if (!room) return;
  stopTimer(gameId);
  room.timer.running = true;

  const interval = setInterval(() => {
    const r = rooms.get(gameId);
    if (!r) {
      clearInterval(interval);
      timers.delete(gameId);
      return;
    }
    r.timer.remaining = Math.max(0, r.timer.remaining - 1);
    io.to(gameId).emit('tick', { remaining: r.timer.remaining });
    if (r.timer.remaining === 0) {
      r.timer.running = false;
      clearInterval(interval);
      timers.delete(gameId);
      io.to(gameId).emit('timer-done');
    }
  }, 1000);

  timers.set(gameId, interval);
}

function stopTimer(gameId) {
  const interval = timers.get(gameId);
  if (interval) {
    clearInterval(interval);
    timers.delete(gameId);
  }
  const room = rooms.get(gameId);
  if (room) room.timer.running = false;
}

function setTimerDuration(gameId, duration) {
  const room = rooms.get(gameId);
  if (!room) return false;
  stopTimer(gameId);
  room.timer.duration = duration;
  room.timer.remaining = duration;
  return true;
}

function resetTimer(gameId) {
  const room = rooms.get(gameId);
  if (!room) return false;
  stopTimer(gameId);
  room.timer.remaining = room.timer.duration;
  return true;
}

module.exports = {
  createRoom,
  getRoom,
  setRoom,
  deleteRoom,
  addPlayer,
  getRoomUsedNames,
  removePlayer,
  castVote,
  revealCards,
  resetRound,
  reopenVoting,
  getRoomSnapshot,
  startTimer,
  stopTimer,
  setTimerDuration,
  resetTimer
};
