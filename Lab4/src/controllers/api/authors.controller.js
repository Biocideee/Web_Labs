const Author = require('../../models/Author');
const AppError = require('../../utils/AppError');
const { matchedData } = require('express-validator');
const Article = require('../../models/Article');

// GET /api/authors
exports.getAll = async (req, res) => {
    const authors = await Author.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: authors.length, data: authors });
};

// GET /api/authors/:id
exports.getOne = async (req, res) => {
    const author = await Author.findById(req.params.id).populate('articlesCount');
    if (!author) {
        throw AppError.notFound(`Author ${req.params.id} not found`);
    }
    res.status(200).json({ success: true, data: author });
};

// POST /api/authors
exports.create = async (req, res) => {
    const data = matchedData(req, { locations: ['body'] });
    const author = await Author.create(data);
    res.status(201).location(`/api/authors/${author.id}`).json({ success: true, data: author });
};

// PUT /api/authors/:id
exports.update = async (req, res) => {
    const author = await Author.findById(req.params.id);
    if (!author) {
        throw AppError.notFound(`Author ${req.params.id} not found`);
    }

    const data = matchedData(req, { locations: ['body'] });
    author.set(data);

    await author.save();
    res.status(200).json({ success: true, data: author });
};

// DELETE /api/authors/:id
exports.remove = async (req, res) => {
    const author = await Author.findById(req.params.id);
    if (!author) {
        throw AppError.notFound(`Author ${req.params.id} not found`);
    }

    const articlesCount = await Article.countDocuments({ author: author._id });
    if (articlesCount > 0) {
        throw AppError.conflict(`Author has ${articlesCount} article(s). Delete them first`);
    }

    await author.deleteOne();
    res.status(204).send();
};