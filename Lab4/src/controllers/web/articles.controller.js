const { matchedData } = require('express-validator');
const Article = require('../../models/Article');
const Author = require('../../models/Author');
const AppError = require('../../utils/AppError');
const { collectErrors } = require('../../middleware/validate');
const { toFormErrors } = require('../../utils/formErrors');
const { MAX_ILLUSTRATIONS } = require('../../config/article.constants');

const PAGE_SIZE = 10;
const EMPTY_ROWS = 2;

// Заповнені рядки ілюстрацій + кілька порожніх для нових
function illustrationRows(list) {
    const rows = (Array.isArray(list) ? list : [])
        .filter((item) => item && (item.url || item.caption))
        .map((item) => ({ url: item.url ?? '', caption: item.caption ?? '' }));

    const target = Math.min(rows.length + EMPTY_ROWS, MAX_ILLUSTRATIONS);
    while (rows.length < target) {
        rows.push({ url: '', caption: '' });
    }
    return rows;
}

function formValues(source = {}) {
    return {
        author: source.author?._id?.toString() ?? source.author?.toString() ?? '',
        topic: source.topic ?? '',
        title: source.title ?? '',
        content: source.content ?? '',
        illustrations: illustrationRows(source.illustrations),
    };
}

async function renderForm(res, { article = null, values, errors = [], status = 200 }) {
    // автора можна обрати лише під час створення
    const authors = article ? [] : await Author.find().sort({ name: 1 }).select('name login');

    res.status(status).render('articles/form', {
        title: article ? `Редагування: ${article.title}` : 'Нова стаття',
        action: article ? `/articles/${article.id}?_method=PUT` : '/articles',
        article,
        authors,
        values,
        errors,
    });
}

async function findArticleOr404(id) {
    const article = await Article.findById(id).populate('author', 'name login');
    if (!article) {
        throw AppError.notFound('Статтю не знайдено');
    }
    return article;
}

// GET /articles?author=&topic=&page=
exports.list = async (req, res) => {
    const { author, topic, page = 1 } = matchedData(req, { locations: ['query'] });

    const filter = {};
    if (author) filter.author = author;
    if (topic) filter.topic = topic;

    const [articles, total, authors] = await Promise.all([
        Article.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * PAGE_SIZE)
            .limit(PAGE_SIZE)
            .populate('author', 'name'),
        Article.countDocuments(filter),
        Author.find().sort({ name: 1 }).select('name'),
    ]);

    res.render('articles/list', {
        title: 'Статті',
        articles,
        authors,
        filter,
        page,
        pages: Math.max(Math.ceil(total / PAGE_SIZE), 1),
        total,
    });
};

// GET /articles/:id
exports.show = async (req, res) => {
    const article = await findArticleOr404(req.params.id);
    res.render('articles/show', { title: article.title, article });
};

// GET /articles/new?author=
exports.newForm = async (req, res) => {
    await renderForm(res, { values: formValues({ author: req.query.author }) });
};

// POST /articles
exports.create = async (req, res) => {
    const values = formValues(req.body);
    const errors = collectErrors(req);
    if (errors.length) {
        return renderForm(res, { values, errors, status: 422 });
    }

    try {
        const article = await Article.create(matchedData(req, { locations: ['body'] }));
        res.redirect(303, `/articles/${article.id}`);
    } catch (err) {
        const formErrors = toFormErrors(err);
        if (!formErrors) throw err;
        await renderForm(res, { values, ...formErrors });
    }
};

// GET /articles/:id/edit
exports.editForm = async (req, res) => {
    const article = await findArticleOr404(req.params.id);
    await renderForm(res, { article, values: formValues(article) });
};

// PUT /articles/:id
exports.update = async (req, res) => {
    const article = await findArticleOr404(req.params.id);
    const values = formValues({ ...req.body, author: article.author });

    const errors = collectErrors(req);
    if (errors.length) {
        return renderForm(res, { article, values, errors, status: 422 });
    }

    try {
        article.set(matchedData(req, { locations: ['body'] }));
        await article.save();
        res.redirect(303, `/articles/${article.id}`);
    } catch (err) {
        const formErrors = toFormErrors(err);
        if (!formErrors) throw err;
        await renderForm(res, { article, values, ...formErrors });
    }
};

// DELETE /articles/:id
exports.remove = async (req, res) => {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
        throw AppError.notFound('Статтю не знайдено');
    }
    res.redirect(303, `/authors/${article.author}`);
};
