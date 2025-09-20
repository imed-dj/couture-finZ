const express = require('express');
const router = express.Router();
const matlaController = require('../controllers/matlaController');

router.get('/', matlaController.getAllMatla);
router.get('/en-cours', matlaController.getMatlaEnCours);
router.get('/:id', matlaController.getMatlaById);
router.post('/', matlaController.createMatla);
router.put('/:id', matlaController.updateMatla);
router.delete('/:id', matlaController.deleteMatla);


module.exports = router;
