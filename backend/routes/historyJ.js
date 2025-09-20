const express = require('express');
const router = express.Router();
const controller = require('../controllers/historyJ');
router.get('/', controller.getByEmployee);
router.get('/all', controller.getAll);

router.post('/', controller.create);


module.exports = router;
