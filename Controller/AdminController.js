const db = require('../models');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize'); // Sequelize operatörleri

// 1. Kullanıcı Listesi (Filtrelemeli ve JOIN'li)
exports.renderUserList = async (req, res) => {
    try {
        const { role } = req.query; // ?role=ogrenci gibi
        let whereClause = {};

        // Rol Filtreleme
        if (role) {
            if (role === 'ogrenci') whereClause.RolID = 2;
            else if (role === 'ogretmen') whereClause.RolID = 1;
            else if (role === 'admin') whereClause.RolID = 3;
        }

        const users = await db.Kullanici.findAll({
            where: whereClause,
            include: [
                { model: db.Rol, as: 'Rol' },
                // Öğrenci bilgilerini çek (Eğer varsa)
                { model: db.Ogrenci, as: 'OgrenciBilgisi', required: false }
            ],
            order: [['KullaniciID', 'DESC']]
        });

        // Veriyi EJS'e uygun hale getirelim (Ad Soyad birleştirme vb.)
        // Sequelize zaten nesne döndürüyor, EJS içinde 'user.OgrenciBilgisi.Ad' diyebiliriz.
        // Ancak kolaylık olsun diye bazı alanları düzeltebiliriz ama gerek yok, EJS'de hallederiz.

        res.render('Admin/userlist', { users: users });
    } catch (error) {
        console.error('Kullanıcı listesi hatası:', error);
        res.status(500).send('Hata oluştu.');
    }
};

// 2. Kullanıcı Ekleme Formu
exports.renderAddUser = async (req, res) => {
    try {
        const roles = await db.Rol.findAll();
        res.render('Admin/adduser', { roles: roles });
    } catch (error) {
        res.status(500).send('Hata.');
    }
};

// 3. Kullanıcı Kaydet
exports.addUser = async (req, res) => {
    const { kullaniciAdi, sifre, rolID, ad, soyad } = req.body;

    // Transaction başlat (Eğer öğrenciyse hem Kullanici hem Ogrenci tablosuna yazmak için kullanılabilir)
    // Ancak basit formda sadece Kullanici tablosu var gibi. 
    // Gelişmiş ekleme yapılacaksa burası revize edilebilir. Şimdilik temel ekleme:

    try {
        const hash = await bcrypt.hash(sifre, 10);
        await db.Kullanici.create({
            KullaniciAdi: kullaniciAdi,
            SifreHash: hash,
            RolID: rolID
        });
        // Not: Eğer 'Ad Soyad' da kaydedilmek isteniyorsa ve rol öğrenci değilse,
        // bu alanlar Kullanici tablosunda yoksa kaydedilemez.
        // Şimdilik sadece Kullanici tablosu odaklı.

        res.json({ success: true, message: 'Kullanıcı oluşturuldu.' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 4. Öğrenci Ekleme Sayfası
exports.renderAddStudent = async (req, res) => {
    const bolumler = await db.Bolum.findAll();
    res.render('Admin/addstudent', { departments: bolumler });
};

// 5. Öğrenci Kaydet
exports.addStudent = async (req, res) => {
    const { OgrenciNo, sifre, ad, soyad, bolumID } = req.body;
    const t = await db.sequelize.transaction();
    try {
        const hash = await bcrypt.hash(sifre, 10);
        await db.Kullanici.create({
            KullaniciAdi: OgrenciNo, SifreHash: hash, RolID: 2
        }, { transaction: t });

        await db.Ogrenci.create({
            OgrenciNo: OgrenciNo, Ad: ad, Soyad: soyad, BolumID: bolumID
        }, { transaction: t });

        await t.commit();
        res.json({ success: true });
    } catch (error) {
        await t.rollback();
        res.json({ success: false, message: error.message });
    }
};

// 6. Genel Duyuru Gönderme Sayfası (Öğrenciler İçin)
exports.renderSendAnnouncement = async (req, res) => {
    try {
        const bolumler = await db.Bolum.findAll();
        res.render('Admin/send_announcement', { departments: bolumler }); // Dosya adı düzeltildi
    } catch (error) {
        res.status(500).send('Hata.');
    }
};

// 7. Genel Duyuru Kaydet
exports.sendAnnouncement = async (req, res) => {
    const { Baslik, Icerik, HedefBolum } = req.body;
    try {
        await db.Duyuru.create({
            Baslik, Icerik, HedefBolum, GonderenKullaniciAdi: 'Admin'
        });
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// 8. Profil
exports.renderProfile = (req, res) => {
    res.render('Admin/profile', { user: req.user });
};

// 9. Kullanıcı Silme [YENİ]
exports.deleteUser = async (req, res) => {
    const userId = req.params.id;
    const t = await db.sequelize.transaction();

    try {
        const user = await db.Kullanici.findByPk(userId);
        if (!user) {
            await t.rollback();
            return res.json({ success: false, message: 'Kullanıcı bulunamadı.' });
        }

        // Eğer öğrenciyse Ogrenci tablosundan da silelim
        if (user.RolID === 2) {
            await db.Ogrenci.destroy({
                where: { OgrenciNo: user.KullaniciAdi },
                transaction: t
            });
        }

        await user.destroy({ transaction: t });

        await t.commit();
        res.json({ success: true, message: 'Kullanıcı başarıyla silindi.' });
    } catch (error) {
        await t.rollback();
        console.error(error);
        res.json({ success: false, message: 'Silme işlemi sırasında hata oluştu.' });
    }
};

// 10. Kullanıcı Güncelleme [YENİ]
exports.updateUser = async (req, res) => {
    const userId = req.params.id;
    const { ad, soyad, rolID, newPassword } = req.body;

    try {
        const user = await db.Kullanici.findByPk(userId);
        if (!user) return res.json({ success: false, message: 'Kullanıcı bulunamadı.' });

        // Şifre Güncelleme (Eğer doluysa)
        if (newPassword && newPassword.trim() !== '') {
            user.SifreHash = await bcrypt.hash(newPassword, 10);
        }

        // Rol Güncelleme
        if (rolID) user.RolID = rolID;

        await user.save();

        // Eğer öğrenciyse Ad/Soyad güncelle
        if (user.RolID === 2) {
            const student = await db.Ogrenci.findOne({ where: { OgrenciNo: user.KullaniciAdi } });
            if (student) {
                if (ad) student.Ad = ad;
                if (soyad) student.Soyad = soyad;
                await student.save();
            }
        }

        // Not: Öğretmenler için Ad/Soyad tablosu şu an yok veya Kullanici tablosunda yok.
        // İleride 'Ogretmenler' tablosu eklenirse orası da güncellenmeli.

        res.json({ success: true, message: 'Kullanıcı güncellendi.' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: 'Güncelleme hatası.' });
    }
};

// --- EKLER ---

exports.renderChangePasswordPage = (req, res) => {
    res.render('Admin/change_student_password', { success: true, message: null });
};

exports.changeStudentPassword = async (req, res) => {
    const { OgrenciNo, NewPassword } = req.body;
    if (!OgrenciNo || !NewPassword) {
        return res.render('Admin/change_student_password', { success: false, message: 'Lütfen tüm alanları doldurun.' });
    }
    try {
        const user = await db.Kullanici.findOne({
            where: { KullaniciAdi: OgrenciNo, RolID: 2 }
        });
        if (!user) {
            return res.render('Admin/change_student_password', { success: false, message: 'Bu numaraya ait bir öğrenci bulunamadı.' });
        }
        user.SifreHash = await bcrypt.hash(NewPassword, 10);
        await user.save();
        res.render('Admin/change_student_password', {
            success: true, message: `${OgrenciNo} numaralı öğrencinin şifresi güncellendi.`
        });
    } catch (error) {
        res.render('Admin/change_student_password', { success: false, message: 'Hata: ' + error.message });
    }
};

exports.renderSendToTeachersPage = (req, res) => {
    res.render('Admin/send_announcement_teachers', { success: true, message: null });
};

exports.sendAnnouncementToTeachers = async (req, res) => {
    const { Baslik, Icerik } = req.body;
    try {
        await db.Duyuru.create({
            Baslik: Baslik,
            Icerik: Icerik,
            HedefBolum: 'Ogretmenler',
            GonderenKullaniciAdi: 'Admin'
        });
        res.render('Admin/send_announcement_teachers', { success: true, message: 'Öğretmenlere duyuru gönderildi.' });
    } catch (error) {
        res.render('Admin/send_announcement_teachers', { success: false, message: 'Hata: ' + error.message });
    }
};