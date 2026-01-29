const express = require('express');
const router = express.Router();
const authController = require('../Controller/AuthController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/passwordChange', verifyToken, authController.changePassword);

module.exports = router;
