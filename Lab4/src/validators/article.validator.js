const { body, param, query } = require('express-validator');
const { TOPICS, MAX_ILLUSTRATIONS } = require('../config/article.constants');
const requireAnyField = require('../middleware/requireAnyField');
const validate = require('../middleware/validate');

const UPDATABLE_FIELDS = ['topic', 'title', 'content', 'illustrations'];

const field = (name, optional) => (optional ? body(name).optional() : body(name));

const contentRules = (optional = false) => [
    field('topic', optional)
        .exists({ values: 'falsy' }).withMessage('Topic is required').bail()
        .isString().withMessage('Topic must be a string').bail()
        .trim()
        .isIn(TOPICS).withMessage(`Topic must be one of: ${TOPICS.join(', ')}`),

    field('title', optional)
        .exists({ values: 'falsy' }).withMessage('Title is required').bail()
        .isString().withMessage('Title must be a string').bail()
        .trim()
        .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),

    field('content', optional)
        .exists({ values: 'falsy' }).withMessage('Content is required').bail()
        .isString().withMessage('Content must be a string').bail()
        .trim()
        .isLength({ min: 20, max: 50000 }).withMessage('Content must be 20-50000 characters'),

    body('illustrations')
        .optional()
        .isArray({ max: MAX_ILLUSTRATIONS })
        .withMessage(`Illustrations must be an array of at most ${MAX_ILLUSTRATIONS} items`).bail()
        // білий список ключів; повністю порожні рядки з HTML-форми відкидаємо
        .customSanitizer((items) => items
            .filter((item) => item && (item.url || item.caption))
            .map((item) => ({ url: item.url, caption: item.caption }))),

    body('illustrations.*.url')
        .exists({ values: 'falsy' }).withMessage('Illustration url is required').bail()
        .isString().withMessage('Illustration url must be a string').bail()
        .trim()
        .isURL({ protocols: ['http', 'https'], require_protocol: true })
        .withMessage('Illustration url must be a valid http(s) URL'),

    body('illustrations.*.caption')
        .optional({ values: 'falsy' })
        .isString().withMessage('Caption must be a string').bail()
        .trim()
        .isLength({ max: 200 }).withMessage('Caption must be at most 200 characters'),
];

exports.idRule = param('id').isMongoId().withMessage('Invalid article id');

exports.listQueryRules = [
    // falsy: порожній пункт «усі» у формі фільтра надсилає author= / topic=
    query('author').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid author id'),
    query('topic').optional({ values: 'falsy' }).isIn(TOPICS).withMessage(`Topic must be one of: ${TOPICS.join(', ')}`),
    query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1-50').toInt(),
];

exports.createArticleRules = [
    body('author')
        .exists({ values: 'falsy' }).withMessage('Author is required').bail()
        .isMongoId().withMessage('Author must be a valid id'),
    ...contentRules(false),
];

exports.updateArticleRules = [
    // заборонене поле перевіряємо першим, щоб клієнт отримав точне повідомлення
    body('author').optional().not().exists().withMessage('Author of an article cannot be changed'),
    validate,
    requireAnyField(UPDATABLE_FIELDS),
    ...contentRules(true),
];