const mongoose = require('mongoose');
const multer = require('multer');

function normalizeError(err) {
    if (err.isOperational) {
        return { statusCode: err.statusCode, message: err.message, errors: err.errors };
    }

    if (err instanceof mongoose.Error.CastError) {
        return { statusCode: 400, message: `Invalid ${err.path}: ${err.value}` };
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        return { statusCode: 422, message: 'Validation failed', errors };
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `${field} "${err.keyValue[field]}" already exists`;
        return { statusCode: 409, message, errors: [{ field, message }] };
    }

    if (err instanceof multer.MulterError) {
        return { statusCode: 400, message: err.message, errors: [{ field: err.field, message: err.code }] };
    }

    if (err.type == 'entity.parse.failed') {
        return { statusCode: 400, message: 'Malformed JSON in request body' };
    }

    if (err.status && err.status < 500) {
        return { statusCode: err.status, message: err.message };
    }

    return { statusCode: 500, message: 'Internal Server Error' };

}

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }
    const { statusCode, message, errors } = normalizeError(err);
    const isDev = process.env.NODE_ENV !== 'production';

    if (statusCode >= 500) {
        console.error(err);
    }

    if (req.originalUrl.startsWith('/api')) {
        return res.status(statusCode).json({
            success: false, 
            status: statusCode, 
            message, 
            ...(errors && { errors }), 
            ...(isDev && statusCode >= 500 && { stack: err.stack }),
        });
    }
    res.status(statusCode).render('error', {
        title: `Помилка ${statusCode}`,
        status: statusCode,
        message,
        errors,
    });
}

module.exports = errorHandler;
module.exports.normalizeError = normalizeError;