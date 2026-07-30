const { Server } = require('socket.io');
const { handleConnection } = require('../controllers/socketController');

let io;

function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://walchandmate.onrender.com',
        process.env.CLIENT_URL
      ].filter(Boolean),
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);
    handleConnection(io, socket);
  });

  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}

module.exports = { initializeSocket, getIO };
