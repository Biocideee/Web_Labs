require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const authRouter = require('./routers/authRouter');

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());

// Підключаємо маршрути автентифікації. Всі шляхи будуть починатися з /auth
app.use('/auth', authRouter);

const db_url = process.env.DB_URL;

const start = async () => {
    try {
        await mongoose.connect(db_url);
        console.log('Підключено до MongoDB ');

        app.listen(PORT, () => {
            console.log(`Сервер запущено на порту ${PORT}`);
        });
    } catch (error) {
        console.error('Помилка підключення до MongoDB:', error);
    }
}

start();