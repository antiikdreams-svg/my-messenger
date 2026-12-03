import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(express.static('dist'));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' }, maxHttpBufferSize: 1e7 });

let db = fs.existsSync('db.json') ? JSON.parse(fs.readFileSync('db.json', 'utf8')) : { chats: { friends: [] }, users: {} };
const saveDb = () => fs.writeFileSync('db.json', JSON.stringify(db));

io.on('connection', (socket) => {
  socket.on('register_user', (profile) => {
    if (profile?.username) {
      db.users[profile.username.toLowerCase()] = { ...profile, socketId: socket.id };
      saveDb();
      io.emit('users_list', Object.values(db.users));
    }
  });

  socket.on('get_history', (roomId) => {
    socket.join(roomId);
    socket.emit('room_history', { roomId, messages: db.chats[roomId] || [] });
  });

  socket.on('send_message', ({ roomId, msg }) => {
    if (!db.chats[roomId]) db.chats[roomId] = [];
    db.chats[roomId].push(msg);
    if (db.chats[roomId].length > 200) db.chats[roomId].shift();
    saveDb();
    socket.to(roomId).emit('receive_message', { roomId, msg });
  });

  socket.on('call_user', (data) => {
    const target = db.users[data.toUsername?.toLowerCase()];
    if (target?.socketId) io.to(target.socketId).emit('incoming_call', data);
  });

  socket.on('answer_call', (data) => {
    const target = db.users[data.toUsername?.toLowerCase()];
    if (target?.socketId) io.to(target.socketId).emit('call_answered', data);
  });

  socket.on('ice_candidate', (data) => {
    const target = db.users[data.toUsername?.toLowerCase()];
    if (target?.socketId) io.to(target.socketId).emit('ice_candidate', data);
  });

  socket.on('end_call', (data) => {
    const target = db.users[data.toUsername?.toLowerCase()];
    if (target?.socketId) io.to(target.socketId).emit('call_ended');
  });
});

httpServer.listen(process.env.PORT || 3001, () => console.log('СЕРВЕР V3.0 ЗАПУЩЕН НА ПОРТУ process.env.PORT || 3001'));
