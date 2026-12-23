const User = require('../models/User');
const Role = require('../models/Role');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Функція генерування токена
const generatedAccessToken = (id, roles) => {
    const payload = {
        id,
        roles,
        student: 'Колодницький В.С.',
        group: 'ІО-34',
        variant: 9
    };

    // За варінатом exiration time = 60 + N
    const N = 9;
    const expirationTime = 60 + N;

    return jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: expirationTime });
}

class authController {

    // Функція реєстрації
    async registration(req, res) {
        try {
            // 1. Отримуємо дані від клієнта
            const { username, password } = req.body;
            // 2. Перевіряємо, чи існує вже такий користувач у базі
            const candidate = await User.findOne({ username });
            // 3. Якщо користувач знайдений зупиняємо реєстрацію
            if (candidate)
                return res.status(400).json({ message: 'Користувач з таким іменем вже існує' })
            // 4. Шифруємо пароль
            const hashPassword = bcryptjs.hashSync(password, 7);
            // 5. Знаходимо роль за замовчуванням
            const userRole = await Role.findOne({ value: 'USER' });
            // 6. Створюємо нового користувача 
            const user = new User({
                username,
                password: hashPassword,
                roles: [userRole.value]
            });
            // 7. Зберігаємо користувача в БД
            await user.save();
            // 8. Відправляємо успішну відповідь клієнту
            return res.status(200).json({ message: 'Реєстрація пройшла успішно' })
        }
        catch (e) {
            console.log(e);
            res.status(400).json({ message: 'Помилка реєстрації' });
        }
    }

    // Функція входу
    async login(req, res) {
        try {
            // 1. Отримуємо дані
            const { username, password } = req.body;
            // 2. Шукаємо користувача в БД
            const user = await User.findOne({ username });
            // 3. Перевірка чи користувач не існує - тоді БД повертає порожньо
            if (!user)
                return res.status(400).json({ message: `Користувача з іменем ${username} не знайдено` });
            // 4. Перевірка пароля
            const validPassword = bcryptjs.compareSync(password, user.password);
            // 5. Якщо паролі не збігаються - відмова доступу
            if (!validPassword)
                return res.status(400).json({ message: 'Введено неправильний пароль' });
            // 6. Інакше генеруємо токен
            const token = generatedAccessToken(user._id, user.roles);
            // 7. Відправляємо токен клієнту
            return res.status(200).json({ token });
        }
        catch (e) {
            console.log(e);
            res.status(400).json({ message: 'Помилка логіну' });
        }
    }

    // Функція отримання списку користувачів
    async getUsers(req, res) {
        try {
            // Шукаємо всіх користувачів у БД
            const users = await User.find();
            return res.status(200).json(users);
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Помилка отримання користувачів' });
        }
    }

}

module.exports = new authController();