require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// MongoDB Connection
// Fallback string if DNS issues persist: 'mongodb://surbhiritesh1907_db_user:NMcqPqiIije29F9G@ac-aqbepyj-shard-00-00.8njxmqv.mongodb.net:27017,ac-aqbepyj-shard-00-01.8njxmqv.mongodb.net:27017,ac-aqbepyj-shard-00-02.8njxmqv.mongodb.net:27017/?ssl=true&replicaSet=atlas-aqbepyj-shard-0&authSource=admin&retryWrites=true&w=majority'
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://surbhiritesh1907_db_user:NMcqPqiIije29F9G@cluster0.8njxmqv.mongodb.net/?appName=Cluster0';

console.log('Attempting to connect to MongoDB...');
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  family: 4 // Force IPv4 to avoid potential DNS issues with IPv6
})
  .then(() => console.log('✅ Connected to MongoDB Successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    if (err.message.includes('ECONNREFUSED') && err.message.includes('querySrv')) {
      console.log('💡 TIP: This DNS error often happens on restricted networks. Try using a different DNS (like Google 8.8.8.8) or check your firewall.');
    }
  });

// Location Schema
const locationSchema = new mongoose.Schema({
  userId: String,
  latitude: Number,
  longitude: Number,
  speed: Number,
  heading: Number,
  timestamp: { type: Date, default: Date.now },
  status: String
});

const Location = mongoose.model('Location', locationSchema);

// Socket Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a specific room (e.g., 'user1_updates')
  socket.on('join_tracking', (userId) => {
    socket.join(`${userId}_room`);
    console.log(`Socket ${socket.id} joined ${userId}_room`);
  });

  // Handle location updates from broadcaster
  socket.on('update_location', async (data) => {
    const { userId, latitude, longitude, speed, heading, status } = data;

    // 1. Broadcast to all viewers in the room
    socket.to(`${userId}_room`).emit('location_updated', {
      latitude,
      longitude,
      speed,
      heading,
      status,
      timestamp: Date.now()
    });

    // 2. Save to MongoDB (Optional: for history)
    try {
      await Location.findOneAndUpdate(
        { userId },
        { latitude, longitude, speed, heading, status, timestamp: new Date() },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.error('Error saving location:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
