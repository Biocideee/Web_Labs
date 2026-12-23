const { matchedData } = require('express-validator');
const Article = require('../../models/Article');
const AppError = require('../../utils/AppError');

const AUTHOR_FIELDS = 'name login';

// GET /api/articles?author=&topic=&page=&limit=
exports.getAll = async (req, res) => {
    const { author, topic, page = 1, limit = 10 } = matchedData(req, { locations: ['query'] });

    const filter = {};
    if (author) filter.author = author;
    if (topic) filter.topic = topic;

    const [articles, total] = await Promise.all([
        Article.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('author', AUTHOR_FIELDS),
        Article.countDocuments(filter),
    ]);

    res.status(200).json({
        success: true,
        count: articles.length,
        total,
        page,
        pages: Math.ceil(total / limit),
        data: articles,
    });
};

// GET /api/articles/:id
exports.getOne = async (req, res) => {
    const article = await Article.findById(req.params.id).populate('author', 'name login email');
    if (!article) {
        throw AppError.notFound(`Article ${req.params.id} not found`);
    }
    res.status(200).json({ success: true, data: article });
};

// POST /api/articles
exports.create = async (req, res) => {
    const data = matchedData(req, { locations: ['body'] });
    const article = await Article.create(data);
    await article.populate('author', AUTHOR_FIELDS);
    res.status(201).location(`/api/articles/${article.id}`).json({ success: true, data: article });
};

// PUT /api/articles/:id
exports.update = async (req, res) => {
    const article = await Article.findById(req.params.id);
    if (!article) {
        throw AppError.notFound(`Article ${req.params.id} not found`);
    }

    article.set(matchedData(req, { locations: ['body'] }));
    await article.save();
    await article.populate('author', AUTHOR_FIELDS);

    res.status(200).json({ success: true, data: article });
};

// DELETE /api/articles/:id
exports.remove = async (req, res) => {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
        throw AppError.notFound(`Article ${req.params.id} not found`);
    }
    res.status(204).send();
};