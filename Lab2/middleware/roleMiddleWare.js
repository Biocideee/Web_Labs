const jwt = require('jsonwebtoken');

const roleMiddleWare = function (roles) {
    return function (req, res, next) {
        if (req.method === 'OPTIONS')
            return next();

        try {
            // 1. Дістаємо токен
            const token = req.headers.authorization.split(' ')[1];
            if (!token)
                return res.status(403).json({ message: 'Користувач не авторизований' })
            // 2. Розшифровуємо токен
            const decodedData = jwt.verify(token, process.env.SECRET_KEY);
            // 3. Дістаємо масив ролей з токена
            const userRoles = decodedData.roles;
            // 4. Перевіряємо чи є серед ролей дозволена
            let hasRole = false;
            userRoles.forEach(role => {
                if (roles.includes(role))
                    hasRole = true;
            });
            // 5. Якщо дозволеної ролі немає - блокуємо доступ
            if (!hasRole)
                return res.status(403).json({ message: 'У вас немає доступу' });
            // 6. Якщо роль підходить - пропускаємо
            return next();
        }
        catch (e) {
            console.log(e);
            if (e instanceof TypeError)
                return res.status(403).json({ message: 'Помилка перевірки доступу' });
            else if (e instanceof jwt.TokenExpiredError)
                return res.status(403).json({ message: 'Термін дії токена закінчився' });
            else if (e instanceof jwt.JsonWebTokenError)
                return res.status(403).json({ message: 'Невалідний токен' });
            return res.status(403).json({ message: 'Помилка перевірки доступу' });
        }
    }
}

module.exports = roleMiddleWare;

