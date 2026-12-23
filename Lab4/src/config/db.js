const mongoose = require('mongoose');

async function connectDB(uri) {
    try {
        await mongoose.connect(uri);
        console.log(`MongoDB з'єднано: ${mongoose.connection.host}/${mongoose.connection.name}`);
    }
    catch (e) {
        console.error("Помилка підключення до БД", e.message);
    }
}

module.exports = connectDB;