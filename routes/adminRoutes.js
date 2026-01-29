const express = require('express');
const router = express.Router();
const adminController = require('../Controller/AdminController'); // Yolunu kontrol et
const verifyToken = require('../middleware/authMiddleware');

// --- SAYFALAR (GET) ---
router.get('/partials/userlist', verifyToken, adminController.renderUserList);
router.get('/partials/adduser', verifyToken, adminController.renderAddUser);
router.get('/partials/profile', verifyToken, adminController.renderProfile);
router.get('/partials/addstudent', verifyToken, adminController.renderAddStudent);
router.get('/partials/send_announcement', verifyToken, adminController.renderSendAnnouncement);

// Öğrenci Şifre Sıfırlama Sayfası
router.get('/change-student-password', verifyToken, adminController.renderChangePasswordPage);

// [YENİ] Öğretmenlere Duyuru Gönderme Sayfası
router.get('/send-announcement-teachers', verifyToken, adminController.renderSendToTeachersPage);


// --- İŞLEMLER (POST) ---
router.post('/users/add', verifyToken, adminController.addUser);
router.post('/students/add', verifyToken, adminController.addStudent);
router.post('/announcements/send', verifyToken, adminController.sendAnnouncement); // Genel duyuru

// Öğrenci Şifre Sıfırlama İşlemi
router.post('/change-student-password', verifyToken, adminController.changeStudentPassword);

// [YENİ] Öğretmenlere Duyuru Gönderme İşlemi
router.post('/announcements/send-to-teachers', verifyToken, adminController.sendAnnouncementToTeachers);

// [YENİ] Kullanıcı İşlemleri (Silme ve Güncelleme)
router.post('/users/delete/:id', verifyToken, adminController.deleteUser);
router.post('/users/update/:id', verifyToken, adminController.updateUser);

module.exports = router;