import { io } from "socket.io-client";

function socketOrigin(apiUrl) {
  if (!apiUrl) return undefined;
  return apiUrl.replace(/\/api\/?$/, "");
}

const socket = io(socketOrigin(import.meta.env.VITE_API_URL), {
  autoConnect: false,
  transports: ["websocket", "polling"],
});

export function connectSocket() {
  const token = localStorage.getItem("walfi_token");
  if (!token) return;

  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket() {
  if (socket.connected) {
    socket.disconnect();
  }
}

connectSocket();

export default socket;
