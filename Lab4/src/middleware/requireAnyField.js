const AppError = require('../utils/AppError');

// Звичайний middleware, а не ланцюжок express-validator,
// щоб сире тіло запиту не потрапляло в matchedData під ключем ''
function requireAnyField(fields) {
    return (req, res, next) => {
        const body = req.body || {};
        if (fields.some((f) => body[f] !== undefined)) {
            return next();
        }

        next(AppError.unprocessable('Validation failed', [
            { field: 'body', location: 'body', message: `Provide at least one of: ${fields.join(', ')}` },
        ]));
    };
}

module.exports = requireAnyField;
