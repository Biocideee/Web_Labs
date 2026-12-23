class AppError extends Error {
    constructor(message, statusCode = 500, errors = undefined) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.errors = errors;
        this.isOperational = true;
    }

    static badRequest(message = 'Bad request', errors) {
        return new AppError(message, 400, errors);
    }

    static notFound(message = 'Resource not found') {
        return new AppError(message, 404);
    }

    static conflict(message = 'Conflict') {
        return new AppError(message, 409);
    }

    static unprocessable(message = 'Validation failed', errors) {
        return new AppError(message, 422, errors);
    }
}

module.exports = AppError;