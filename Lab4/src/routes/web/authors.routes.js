const express = require('express');
const controller = require('../../controllers/web/authors.controller');
const validate = require('../../middleware/validate');
const { idRule, createAuthorRules, updateAuthorRules } = require('../../validators/author.validator');

const router = express.Router();

// Помилки полів форми контролер показує сам (collectErrors),
// тому після правил тіла немає validate — лише після idRule.
router.get('/', controller.list);
router.get('/new', controller.newForm); // до '/:id', інакше "new" сприймався б як id
router.post('/', createAuthorRules, controller.create);

router.get('/:id', idRule, validate, controller.show);
router.get('/:id/edit', idRule, validate, controller.editForm);
router.put('/:id', idRule, validate, updateAuthorRules, controller.update);
router.delete('/:id', idRule, validate, controller.remove);

module.exports = router;
