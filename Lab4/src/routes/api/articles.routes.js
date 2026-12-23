const express = require('express');
const controller = require('../../controllers/api/articles.controller');
const validate = require('../../middleware/validate');
const {
    idRule,
    listQueryRules,
    createArticleRules,
    updateArticleRules,
} = require('../../validators/article.validator');

const router = express.Router();

router.route('/')
    .get(listQueryRules, validate, controller.getAll)
    .post(createArticleRules, validate, controller.create);

router.route('/:id')
    .get(idRule, validate, controller.getOne)
    .put(idRule, updateArticleRules, validate, controller.update)
    .delete(idRule, validate, controller.remove);

module.exports = router;