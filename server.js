/**
 * Nibbl Backend - Part 1: Core Server Setup & Homepage
 * This file initializes the Express app, integrates Socket.io for real-time
 * communication, and serves the static files for the homepage.
 * * UPDATE: Robust path handling to fix ENOENT errors for root index.html.
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const server = http.createServer(app);

// 1. Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// 2. Global Middleware
app.use(helmet({
  contentSecurityPolicy: false, 
}));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// 3. Serve Static Files from ROOT
/** * We use process.cwd() here. This refers to the "Current Working Directory".
 * If you run 'node src/index.js' from inside the /nibbl folder, 
 * this will correctly point to /nibbl.
 */
const rootDir = process.cwd();
app.use(express.static(rootDir));

// 4. Routes
// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Nibbl Server is healthy', uptime: process.uptime() });
});

// Main Homepage Route
// Serving index.html directly from the root working directory
app.get('/', (req, res) => {
  res.sendFile(path.join(rootDir, 'index.html'));
});

// 5. Real-time Logic (Placeholder for Part 2)
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// 6. Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 7. Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`
  🚀 Nibbl Website running on http://localhost:${PORT}
  📡 Real-time engine ready
  `);
});
