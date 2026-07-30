const userQueue = require('../models/userQueue');

let roomCounter = 0;

function generateRoomId() {
  return `room_${++roomCounter}_${Date.now()}`;
}

function tryMatch(io, socket) {
  userQueue.removeFromQueue(socket.id);

  let partnerId = null;

  while (userQueue.getQueueLength() > 0) {
    const candidate = userQueue.getNextWaitingUser(socket.id);
    if (!candidate) break;

    const partnerSocket = io.sockets.sockets.get(candidate);
    if (partnerSocket && partnerSocket.connected) {
      partnerId = candidate;
      break;
    }
  }

  if (partnerId) {
    const partnerSocket = io.sockets.sockets.get(partnerId);
    const roomId = generateRoomId();

    socket.join(roomId);
    partnerSocket.join(roomId);

    userQueue.setRoom(socket.id, { roomId, partnerId });
    userQueue.setRoom(partnerId, { roomId, partnerId: socket.id });

    socket.emit('matched', { partnerId, initiator: true });
    partnerSocket.emit('matched', { partnerId: socket.id, initiator: false });

    console.log(`🤝 Matched: ${socket.id} <-> ${partnerId} in ${roomId}`);
  } else {
    userQueue.addToQueue(socket.id);
    socket.emit('waiting');
    console.log(`⏳ Waiting: ${socket.id} | Queue: ${userQueue.getQueueLength()}`);
  }
}

function leaveRoom(io, socket) {
  const room = userQueue.getRoom(socket.id);
  if (!room) return;

  const partnerSocket = io.sockets.sockets.get(room.partnerId);
  if (partnerSocket) {
    partnerSocket.emit('partner-disconnected');
    userQueue.removeRoom(room.partnerId);
    partnerSocket.leave(room.roomId);
  }

  socket.leave(room.roomId);
  userQueue.removeRoom(socket.id);
}

function handleConnection(io, socket) {
  socket.on('join-queue', () => {
    if (userQueue.hasRoom(socket.id)) {
      leaveRoom(io, socket);
    }
    userQueue.removeFromQueue(socket.id);
    tryMatch(io, socket);
  });

  socket.on('offer', (data) => {
    const room = userQueue.getRoom(socket.id);
    if (room) {
      const partnerSocket = io.sockets.sockets.get(room.partnerId);
      if (partnerSocket) partnerSocket.emit('offer', data);
    }
  });

  socket.on('answer', (data) => {
    const room = userQueue.getRoom(socket.id);
    if (room) {
      const partnerSocket = io.sockets.sockets.get(room.partnerId);
      if (partnerSocket) partnerSocket.emit('answer', data);
    }
  });

  socket.on('ice-candidate', (data) => {
    const room = userQueue.getRoom(socket.id);
    if (room) {
      const partnerSocket = io.sockets.sockets.get(room.partnerId);
      if (partnerSocket) partnerSocket.emit('ice-candidate', data);
    }
  });

  socket.on('next', () => {
    console.log(`⏭️  Next requested by: ${socket.id}`);
    leaveRoom(io, socket);
    tryMatch(io, socket);
  });

  socket.on('leave', () => {
    console.log(`👋 User leaving: ${socket.id}`);
    leaveRoom(io, socket);
    userQueue.removeFromQueue(socket.id);
  });

  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);
    leaveRoom(io, socket);
    userQueue.removeFromQueue(socket.id);
  });
}

module.exports = { handleConnection };
