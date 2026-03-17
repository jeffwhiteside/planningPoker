const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const { nanoid } = require('nanoid');
const { getUnusedName } = require('./nameGenerator');
const gm = require('./gameManager');

const app = express();
app.use(cors());

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('Connected:', socket.id);

  socket.on('create-game', (callback) => {
    const gameId = nanoid(8);
    const room = gm.createRoom(socket.id);
    gm.setRoom(gameId, room);
    socket.join(gameId);
    socket.data.gameId = gameId;
    console.log(`Game created: ${gameId} by ${socket.id}`);
    if (typeof callback === 'function') {
      callback({ gameId });
    } else {
      socket.emit('game-created', { gameId });
    }
  });

  socket.on('join-game', async ({ gameId, name, customJoke }) => {
    const room = gm.getRoom(gameId);
    if (!room) {
      socket.emit('error', { message: 'Game not found' });
      return;
    }
    const isCustomName = name && name.trim();
    const playerName = isCustomName
      ? name.trim()
      : await getUnusedName(gm.getRoomUsedNames(gameId));
    const playerJoke = isCustomName ? (customJoke || null) : null;
    socket.join(gameId);
    socket.data.gameId = gameId;
    gm.addPlayer(gameId, socket.id, playerName, playerJoke);

    const snapshot = gm.getRoomSnapshot(gameId);
    socket.emit('game-state', snapshot);

    socket.to(gameId).emit('player-joined', {
      playerId: socket.id,
      name: playerName,
      customJoke: playerJoke,
      ready: false
    });

    console.log(`${playerName} joined game ${gameId}`);
  });

  socket.on('cast-vote', ({ vote }) => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const success = gm.castVote(gameId, socket.id, vote);
    if (success) {
      io.to(gameId).emit('vote-cast', { playerId: socket.id, ready: true });
    }
  });

  socket.on('reveal-cards', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    const result = gm.revealCards(gameId);
    if (result) {
      io.to(gameId).emit('cards-revealed', result);
    }
  });

  socket.on('reset-round', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    gm.resetRound(gameId);
    io.to(gameId).emit('round-reset');
  });

  socket.on('reopen-voting', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    gm.reopenVoting(gameId);
    io.to(gameId).emit('voting-reopened');
  });

  socket.on('set-timer', ({ duration }) => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    gm.setTimerDuration(gameId, duration);
    const updatedRoom = gm.getRoom(gameId);
    io.to(gameId).emit('timer-updated', { duration, remaining: updatedRoom.timer.remaining });
  });

  socket.on('start-timer', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    gm.startTimer(gameId, io);
    io.to(gameId).emit('timer-started');
  });

  socket.on('reset-timer', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.getRoom(gameId);
    if (!room || room.adminId !== socket.id) return;
    gm.resetTimer(gameId);
    const updatedRoom = gm.getRoom(gameId);
    io.to(gameId).emit('timer-updated', {
      duration: updatedRoom.timer.duration,
      remaining: updatedRoom.timer.remaining
    });
  });

  socket.on('disconnect', () => {
    const gameId = socket.data.gameId;
    if (!gameId) return;
    const room = gm.removePlayer(gameId, socket.id);
    if (room === null) {
      console.log(`Room ${gameId} deleted (no players left)`);
    } else if (room) {
      io.to(gameId).emit('player-left', {
        playerId: socket.id,
        newAdminId: room.adminId
      });
    }
    console.log('Disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Planning Poker server running on http://localhost:${PORT}`);
});
