const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const TOTAL_STUDENTS = 20; // Modifica questo numero con il numero totale dei tuoi compagni
let connectedUsers = 0;
let desks = {};

app.use(express.static(__dirname));

io.on('connection', (socket) => {
  connectedUsers++;
  io.emit('userCount', connectedUsers);

  if (connectedUsers >= TOTAL_STUDENTS) {
    io.emit('startCountdown');
  }

  socket.emit('updateDesks', desks);

  socket.on('claimDesk', (data) => {
    if (!desks[data.index]) {
      desks[data.index] = data.name || 'Occupato';
      io.emit('updateDesks', desks);
    }
  });

  socket.on('disconnect', () => {
    connectedUsers = Math.max(0, connectedUsers - 1);
    io.emit('userCount', connectedUsers);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Server attivo sulla porta ' + PORT);
});