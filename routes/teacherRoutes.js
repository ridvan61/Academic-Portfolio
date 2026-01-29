const express = require('express');
const router = express.Router();
const teacherController = require('../Controller/TeacherController');
const verifyToken = require('../middleware/authMiddleware');

// 1. Multer Kurulumu (Dosyayı bellekte/RAM'de tutar, diske kaydetmez, daha hızlıdır)
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// Öğrenci İşlemleri
router.get('/student_register', verifyToken, teacherController.rendergetDepartments); // Sayfa Render
router.post('/students/add', verifyToken, teacherController.addStudent);
router.post('/students/search', verifyToken, teacherController.searchStudent);

// Ders İşlemleri
router.get('/courses', verifyToken, teacherController.rendergetCourses);
router.post('/courses/add', verifyToken, teacherController.addCourse);
router.post('/assign-course', verifyToken, teacherController.assignCourse);
router.get('/assign_courses', verifyToken, teacherController.renderAssignCoursesPage); // Sayfa Render
router.get('/my-courses', verifyToken, teacherController.rendergetCoursesTeacher); // Sayfa Render

// Diğer İşlemler
// Diğer İşlemler
router.get('/HomeworkList', verifyToken, teacherController.renderGetHomework);
router.post('/homework', verifyToken, teacherController.addHomework);
router.get('/homework', verifyToken, teacherController.renderAddHomeworkPage);
router.get('/announcements', verifyToken, teacherController.getAnnouncements);

// Eksik olan diğer sayfalar için basit render rotaları
router.get('/students', verifyToken, (req, res) => res.render('teacher/students'));
router.get('/grades', verifyToken, (req, res) => res.render('teacher/grades'));
router.get('/send_announcement', verifyToken, teacherController.renderSendAnnouncementDepartmans); // Controller'a bağlandı
// Controller dosyasında fonksiyon adını 'postAnnouncement' yaptık, dikkat et.
router.post('/send-announcement', verifyToken, teacherController.postAnnouncement);
router.get('/profile', verifyToken, teacherController.renderProfile);
// 2. Route Tanımı (upload.single('excelFile') ekledik)
// HTML formundaki input name="excelFile" olmak zorunda!
router.post('/students/add-bulk', verifyToken, upload.single('excelFile'), teacherController.addBulkStudents);
// Formdaki butona basınca veriyi kaydetmek için (POST)
router.post('/add-grade', verifyToken, teacherController.addGrade);
router.get('/courses/list', verifyToken, teacherController.getMyCoursesJSON);

module.exports = router;