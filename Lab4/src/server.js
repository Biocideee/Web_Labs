require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db.js');

const PORT = process.env.PORT || 3000;

async function start() {
    try {
        await connectDB(process.env.DB_URL);
        app.listen(PORT, () => console.log(`Сервер: http://localhost:${PORT}`));
    }
    catch (e) {
        console.error('Помилка запуску:', e.message);
        process.exit(1);
    }
}

start();