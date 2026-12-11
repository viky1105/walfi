const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const { isAllowedOrigin } = require("../config/env");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin(origin, callback) {
        callback(null, isAllowedOrigin(origin));
      },
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token || !process.env.JWT_SECRET) {
      next(new Error("Unauthorized"));
      return;
    }

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
    }
  });

  console.log("Socket.IO started");

  return io;
}

function getIO() {
  if (!io) {
    throw new Error("Socket.IO has not been initialized.");
  }

  return io;
}

function emitWalletActivity(userIds, payload) {
  if (!io) {
    console.warn("Socket.IO is not initialized; skipping live activity emit.");
    return;
  }

  const unique = [...new Set((userIds || []).filter(Boolean))];

  for (const userId of unique) {
    io.to(`user:${userId}`).emit("wallet_activity", payload);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitWalletActivity,
};
