const { body, param } = require('express-validator');
const requireAnyField = require('../middleware/requireAnyField');

const ALLOWED_FIELDS = ['name', 'address', 'login', 'email', 'password'];

// на створенні поле обов'язкове, на оновленні лише перевіряється, якщо передане
const field = (name, optional) => (optional ? body(name).optional() : body(name));

const authorRules = (optional = false) => [
    field('name', optional)
        .exists({ values: 'falsy' }).withMessage('Name is required').bail()
        .isString().withMessage('Name must be a string').bail()
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),

    field('address', optional)
        .exists({ values: 'falsy' }).withMessage('Address is required').bail()
        .isString().withMessage('Address must be a string').bail()
        .trim()
        .isLength({ min: 3, max: 200 }).withMessage('Address must be 3-200 characters'),

    field('login', optional)
        .exists({ values: 'falsy' }).withMessage('Login is required').bail()
        .isString().withMessage('Login must be a string').bail()
        .trim()
        .toLowerCase()
        .matches(/^[a-z0-9_]{3,30}$/).withMessage('Login: 3-30 latin letters, digits or _'),

    body('email')
        .optional({ values: 'falsy' })
        .isString().withMessage('Email must be a string').bail()
        .trim()
        .toLowerCase()
        .isEmail().withMessage('Invalid email format'),

    // на оновленні порожній пароль означає «не змінювати» (порожнє поле у формі редагування)
    (optional ? body('password').optional({ values: 'falsy' }) : body('password'))
        .exists({ values: 'falsy' }).withMessage('Password is required').bail()
        .isString().withMessage('Password must be a string').bail()
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .isByteLength({ max: 72 }).withMessage('Password is too long')
        .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
        .matches(/\d/).withMessage('Password must contain a digit'),
];

exports.idRule = param('id').isMongoId().withMessage('Invalid author id');

exports.createAuthorRules = authorRules(false);

exports.updateAuthorRules = [requireAnyField(ALLOWED_FIELDS), ...authorRules(true)];