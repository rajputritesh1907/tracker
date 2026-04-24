import { io } from 'socket.io-client';

// Replace with your server's IP address (e.g., http://192.168.1.5:3000)
// Do NOT use localhost if testing on a physical device.
const SOCKET_URL = 'http://192.168.1.26:3005';

const socket = io(SOCKET_URL, {
  transports: ['websocket'],
  autoConnect: false
});

export default socket;
