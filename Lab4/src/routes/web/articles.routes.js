const express = require('express');
const controller = require('../../controllers/web/articles.controller');
const validate = require('../../middleware/validate');
const {
    idRule,
    listQueryRules,
    createArticleRules,
    updateArticleRules,
} = require('../../validators/article.validator');

const router = express.Router();

router.get('/', listQueryRules, validate, controller.list);
router.get('/new', controller.newForm);
router.post('/', createArticleRules, controller.create);

router.get('/:id', idRule, validate, controller.show);
router.get('/:id/edit', idRule, validate, controller.editForm);
router.put('/:id', idRule, validate, updateArticleRules, controller.update);
router.delete('/:id', idRule, validate, controller.remove);

module.exports = router;
