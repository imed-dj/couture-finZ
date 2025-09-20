const express = require('express');
const router = express.Router();
const controller = require('../controllers/historyH');
router.get('/', controller.getByEmployee);

router.post('/', controller.create);

router.get('/all', controller.getAll);
module.exports = router;
