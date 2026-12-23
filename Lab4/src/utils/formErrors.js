const { normalizeError } = require('../middleware/errorHandler');

// Помилки збереження, які треба показати у формі (409, 422).
// Для решти (404, 500) повертає null — їх обробляє errorHandler.
function toFormErrors(err) {
    const { statusCode, message, errors } = normalizeError(err);
    if (statusCode !== 409 && statusCode !== 422) {
        return null;
    }
    return {
        status: statusCode,
        errors: errors?.length ? errors : [{ field: null, message }],
    };
}

module.exports = { toFormErrors };
