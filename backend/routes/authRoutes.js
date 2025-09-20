const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.put('/admin/users/:id', authController.adminUpdateUser);
router.get('/admin/users/:id', authController.getUserById);


module.exports = router;
