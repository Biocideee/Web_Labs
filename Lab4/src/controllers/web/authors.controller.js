const { matchedData } = require('express-validator');
const Author = require('../../models/Author');
const Article = require('../../models/Article');
const AppError = require('../../utils/AppError');
const { collectErrors } = require('../../middleware/validate');
const { toFormErrors } = require('../../utils/formErrors');

// Пароль у форму назад ніколи не повертаємо
const FORM_FIELDS = ['name', 'address', 'login', 'email'];

function formValues(source = {}) {
    return Object.fromEntries(FORM_FIELDS.map((f) => [f, source[f] ?? '']));
}

function renderForm(res, { author = null, values, errors = [], status = 200 }) {
    res.status(status).render('authors/form', {
        title: author ? `Редагування: ${author.name}` : 'Новий автор',
        action: author ? `/authors/${author.id}?_method=PUT` : '/authors',
        author,
        values,
        errors,
    });
}

async function findAuthorOr404(id) {
    const author = await Author.findById(id);
    if (!author) {
        throw AppError.notFound('Автора не знайдено');
    }
    return author;
}

// GET /authors
exports.list = async (req, res) => {
    const authors = await Author.find().sort({ createdAt: -1 }).populate('articlesCount');
    res.render('authors/list', { title: 'Автори', authors });
};

// GET /authors/:id
exports.show = async (req, res) => {
    const author = await Author.findById(req.params.id).populate({
        path: 'articles',
        select: 'title topic createdAt',
        options: { sort: { createdAt: -1 } },
    });
    if (!author) {
        throw AppError.notFound('Автора не знайдено');
    }
    res.render('authors/show', { title: author.name, author });
};

// GET /authors/new
exports.newForm = (req, res) => {
    renderForm(res, { values: formValues() });
};

// POST /authors
exports.create = async (req, res) => {
    const values = formValues(req.body);
    const errors = collectErrors(req);
    if (errors.length) {
        return renderForm(res, { values, errors, status: 422 });
    }

    try {
        const author = await Author.create(matchedData(req, { locations: ['body'] }));
        // 303 See Other: після POST браузер переходить на сторінку звичайним GET (шаблон PRG)
        res.redirect(303, `/authors/${author.id}`);
    } catch (err) {
        const formErrors = toFormErrors(err);
        if (!formErrors) throw err;
        renderForm(res, { values, ...formErrors });
    }
};

// GET /authors/:id/edit
exports.editForm = async (req, res) => {
    const author = await findAuthorOr404(req.params.id);
    renderForm(res, { author, values: formValues(author) });
};

// PUT /authors/:id
exports.update = async (req, res) => {
    const author = await findAuthorOr404(req.params.id);
    const values = formValues(req.body);

    const errors = collectErrors(req);
    if (errors.length) {
        return renderForm(res, { author, values, errors, status: 422 });
    }

    const data = matchedData(req, { locations: ['body'] });
    // порожнє поле email у формі означає «прибрати email»
    if (req.body.email === '') {
        data.email = undefined;
    }

    try {
        author.set(data);
        await author.save();
        res.redirect(303, `/authors/${author.id}`);
    } catch (err) {
        const formErrors = toFormErrors(err);
        if (!formErrors) throw err;
        renderForm(res, { author, values, ...formErrors });
    }
};

// DELETE /authors/:id
exports.remove = async (req, res) => {
    const author = await findAuthorOr404(req.params.id);

    const articlesCount = await Article.countDocuments({ author: author._id });
    if (articlesCount > 0) {
        throw AppError.conflict(
            `Неможливо видалити автора «${author.name}»: у нього статей — ${articlesCount}. Спершу видаліть їх.`
        );
    }

    await author.deleteOne();
    res.redirect(303, '/authors');
};
