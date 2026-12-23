// Функції, доступні в усіх EJS-шаблонах через app.locals

function formatDate(value) {
    return new Date(value).toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short' });
}

function excerpt(text = '', length = 150) {
    return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

// Текст помилки для конкретного поля форми
function fieldError(errors, name) {
    return errors?.find((e) => e.field === name)?.message;
}

// Посилання на сторінку списку зі збереженням фільтрів
function pageUrl(basePath, query, page) {
    const params = new URLSearchParams({ ...query, page });
    return `${basePath}?${params}`;
}

module.exports = { formatDate, excerpt, fieldError, pageUrl };
