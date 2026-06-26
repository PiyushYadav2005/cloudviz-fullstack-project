const { Server: SocketIOServer } = require('socket.io');
const logger = require('../utils/logger');

/**
 * All connected dashboard clients join a single "dashboard" room so the
 * metrics pipeline can broadcast with one io.to('dashboard').emit(...)
 * call regardless of how many browser tabs are open.
 */
function initSocket(httpServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    socket.join('dashboard');
    logger.info(`Socket connected: ${socket.id} (${io.engine.clientsCount} active)`);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

module.exports = initSocket;
