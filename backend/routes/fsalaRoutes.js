const express = require('express');
const router = express.Router();
const controller = require('../controllers/fsalaController');
router.get('/', controller.getAllFsala);
router.delete('/en_cours', controller.getFsalaEnCours);
router.post('/', controller.createFsala);
router.put('/:id', controller.updateFsala);
router.delete('/:id', controller.deleteFsala);


module.exports = router;
