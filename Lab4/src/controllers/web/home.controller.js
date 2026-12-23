const Author = require('../../models/Author');
const Article = require('../../models/Article');

// GET /
exports.home = async (req, res) => {
    const [authorsCount, articlesCount, latestArticles] = await Promise.all([
        Author.countDocuments(),
        Article.countDocuments(),
        Article.find().sort({ createdAt: -1 }).limit(5).populate('author', 'name'),
    ]);

    res.render('index', { title: 'Головна', authorsCount, articlesCount, latestArticles });
};
