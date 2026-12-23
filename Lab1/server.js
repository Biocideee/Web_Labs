const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);
const path = require('path');

// Віддаємо статичні файли з папки public
app.use(express.static(path.join(__dirname, 'public')));

const users = [];

// Функція для формування часу 
function formatTime() {
    return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
}
//Допоміжні функції для роботи з користувачами
function userJoin(id, username, room) {

    // Генерація випадкового кольору у форматі #RRGGBB 
    const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).toString(16).padStart(6, '0');

    const user = { id, username, room, color: randomColor };
    users.push(user);
    return user;
}

function getCurrentUser(id) {
    return users.find(user => user.id === id);
}

function userLeave(id) {
    const index = users.findIndex(user => user.id === id);
    if (index !== -1) return users.splice(index, 1)[0];
}

function getRoomUsers(room) {
    return users.filter(user => user.room === room);
}

// Номер варіанта
const N = 9;
const intervalSeconds = 10 + N;

// Обробка підключення клієнтів
io.on('connection', (socket) => {

    socket.on('joinRoom', ({ username, room }) => {
        const user = userJoin(socket.id, username, room);
        socket.join(user.room);

        // Привітання нового користувача
        socket.emit('message', { user: 'Admin', text: `Вітаємо ${user.username} у чаті!`, color: '#17a2b8', time: formatTime() });

        socket.broadcast.to(user.room).emit('message', { user: 'Admin', text: `${user.username} приєднався до чату.`, color: '#17a2b8', time: formatTime() });

        // Оновлення списку користувачів у кімнаті
        io.to(user.room).emit('roomUsers', {
            room: user.room,
            users: getRoomUsers(user.room)
        });
    });

    // Отримання повідомлення від користувача
    socket.on('chat message', (msg) => {
        const user = getCurrentUser(socket.id);
        if (user) {
            io.to(user.room).emit('message', { user: user.username, text: msg, color: user.color, time: formatTime() });
        }
    });

    // Обробка відключення користувача
    socket.on('disconnect', () => {
        const user = userLeave(socket.id);
        if (user) {
            io.to(user.room).emit('message', { user: 'Admin', text: `${user.username} покинув чат.`, color: '#17a2b8', time: formatTime() });
            io.to(user.room).emit('roomUsers', {
                room: user.room,
                users: getRoomUsers(user.room),
            });
        }
    });
});

// Автоматичне повідомлення з інтервалом у 10 + N секунд
setInterval(() => {
    const fullTime = new Date().toLocaleTimeString('uk-UA');
    const message = `Автоматичне повідомлення від ст. Колодницького В.С. ІО-34 Варінат ${N}  ${fullTime}`;

    io.emit('message', { user: '', text: message, color: '#ffc107', time: formatTime() });
}, intervalSeconds * 1000);

// Запуск сервера
http.listen(3000, () => {
    console.log('Сервер запущено: http://localhost:3000');
});