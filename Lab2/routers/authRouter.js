const Router = require('express');
const router = Router();

const controller = require('../controllers/authController');
const roleMiddleWare = require('../middleware/roleMiddleWare');

// POST запит для реєстрації
router.post('/registration', controller.registration);

// POST запит для входу
router.post('/login', controller.login);

// GET запит для отримання інфи від користувачів
router.get('/getUsers', roleMiddleWare(['ADMIN']), controller.getUsers);

module.exports = router;