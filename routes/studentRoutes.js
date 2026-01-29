const express = require('express');
const router = express.Router();

// Klasör yollarını kontrol et: genelde 'controllers' küçük harfle başlar.
const studentController = require('../Controller/StudentController'); 
const verifyToken = require('../middleware/authMiddleware');

// Rotalar
// (Not: app.js'de '/student' öneki vereceğimiz için buraya sadece '/transcript' yazıyoruz)
router.get('/transcript', verifyToken, studentController.rendergetTranscript);
router.get('/homework', verifyToken, studentController.rendergetAssignments);
router.get('/announcements', verifyToken, studentController.rendergetAnnouncements);
router.get('/profile', verifyToken, studentController.rendergetProfile);
router.get('/gpa', verifyToken, studentController.rendergetGpa); // Bunu da ekledik
router.get('/courses', verifyToken, studentController.rendergetCourses);

module.exports = router;