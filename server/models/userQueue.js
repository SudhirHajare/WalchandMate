class UserQueue {
  constructor() {
    this.waitingUsers = [];
    this.activeRooms = new Map();
  }

  addToQueue(socketId) {
    if (!this.waitingUsers.includes(socketId)) {
      this.waitingUsers.push(socketId);
    }
  }

  removeFromQueue(socketId) {
    this.waitingUsers = this.waitingUsers.filter(id => id !== socketId);
  }

  getNextWaitingUser(excludeId) {
    const index = this.waitingUsers.findIndex(id => id !== excludeId);
    if (index === -1) return null;
    return this.waitingUsers.splice(index, 1)[0];
  }

  isInQueue(socketId) {
    return this.waitingUsers.includes(socketId);
  }

  getQueueLength() {
    return this.waitingUsers.length;
  }

  setRoom(socketId, roomData) {
    this.activeRooms.set(socketId, roomData);
  }

  getRoom(socketId) {
    return this.activeRooms.get(socketId);
  }

  removeRoom(socketId) {
    this.activeRooms.delete(socketId);
  }

  hasRoom(socketId) {
    return this.activeRooms.has(socketId);
  }

  getOnlineCount(io) {
    return io ? io.sockets.sockets.size : 0;
  }
}

module.exports = new UserQueue();
