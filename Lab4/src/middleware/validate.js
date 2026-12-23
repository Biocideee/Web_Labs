const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Помилки express-validator у форматі { field, location, message }
function collectErrors(req) {
    return validationResult(req).array({ onlyFirstError: true }).map((e) => ({
        field: e.path || 'body',
        location: e.location,
        message: e.msg,
    }));
}

function validate(req, res, next) {
    const errors = collectErrors(req);
    if (errors.length === 0) return next();

    next(AppError.unprocessable('Validation failed', errors));
}

module.exports = validate;
module.exports.collectErrors = collectErrors;
