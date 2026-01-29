const db = require('../models');

// 1. TRANSKRİPT GETİRME
exports.rendergetTranscript = async (req, res) => {
    try {
        const ogrenciID = req.user.ogrenciNo; // Token'dan gelen OgrenciID

        const notlar = await db.DersKaydi.findAll({
            where: { OgrenciID: ogrenciID },
            include: [{
                model: db.Ders,
                as: 'Ders',
                attributes: ['DersAdi', 'DersKodu', 'Kredi']
            }]
        });

        // Veriyi EJS'nin beklediği formata uygun düzleştirelim (Flatten)
        const formattedTranscript = notlar.map(n => ({
            DersAdi: n.Ders.DersAdi,
            DersKodu: n.Ders.DersKodu,
            Kredi: n.Ders.Kredi,
            Vize: n.Vize,
            Final: n.Final,
            GecmeNotu: n.GecmeNotu,
            HarfNotu: n.HarfNotu,
            Katsayi: n.Katsayi
        }));

        res.render('student/transcript', { 
            success: true, 
            transcript: formattedTranscript,
            currentPage: 'transcript',
            message: formattedTranscript.length === 0 ? 'Not bulunamadı.' : null
        });

    } catch (error) {
        console.error('Transkript Hatası:', error);
        res.render('student/transcript', { 
            success: false, transcript: [], currentPage: 'transcript', message: 'Hata oluştu.' 
        });
    }
};

// 2. ORTALAMA (GPA) HESAPLAMA
exports.rendergetGpa = async (req, res) => {
    try {
        const ogrenciID = req.user.ogrenciNo;

        const notlar = await db.DersKaydi.findAll({
            where: { OgrenciID: ogrenciID },
            include: [{ model: db.Ders, as: 'Ders', attributes: ['Kredi'] }]
        });

        let totalCreditsForGpa = 0;
        let totalWeightedPoints = 0;
        let completedCredits = 0;

        notlar.forEach(item => {
            const kredi = parseFloat(item.Ders.Kredi);
            const katsayi = parseFloat(item.Katsayi);

            if (item.Katsayi !== null && katsayi >= 0) {
                totalCreditsForGpa += kredi;
                totalWeightedPoints += (katsayi * kredi);
            }
            if (item.Katsayi !== null && katsayi > 0) {
                completedCredits += kredi;
            }
        });

        const gpa = totalCreditsForGpa === 0 ? 0 : (totalWeightedPoints / totalCreditsForGpa);

        res.render('student/gpa', { 
            success: true,
            gpa: gpa.toFixed(2),
            completedCredits: completedCredits.toFixed(1),
            currentPage: 'gpa'
        });

    } catch (error) {
        console.error('GPA Hatası:', error);
        res.render('student/gpa', { success: false, message: 'Hata.', gpa: '--', completedCredits: '--', currentPage: 'gpa' });
    }
};

// 3. ÖDEVLERİ GETİRME
exports.rendergetAssignments = async (req, res) => {
    try {
        const odevler = await db.Odev.findAll(); // Şimdilik hepsi
        res.render('student/homework', { 
            success: true, homework: odevler, currentPage: 'homework', message: odevler.length === 0 ? 'Ödev yok.' : null 
        });
    } catch (error) {
        res.render('student/homework', { success: false, homework: [], currentPage: 'homework', message: 'Hata.' });
    }
};

// 4. DUYURULARI GETİRME
exports.rendergetAnnouncements = async (req, res) => {
    try {
        // Öğrencinin bölümünü taze çek
        const student = await db.Ogrenci.findOne({ 
            where: { OgrenciID: req.user.ogrenciNo } 
        });
        
        let bolumID = student ? student.BolumID : null;

        const { Op } = require('sequelize'); // Operatörler için gerekli
        const duyurular = await db.Duyuru.findAll({
            where: {
                [Op.or]: [
                    { HedefBolum: bolumID },
                    { HedefBolum: 'Genel' },
                    { HedefBolum: 'ALL' },
                    { HedefBolum: 'Tümü' }
                ]
            },
            order: [['Tarih', 'DESC']]
        });

        res.render('student/announcements', { 
            success: true, announcements: duyurular, currentPage: 'announcements', 
            message: duyurular.length === 0 ? 'Duyuru yok.' : null
        });

    } catch (error) {
        console.error("Duyuru Hatası:", error);
        res.render('student/announcements', { success: false, announcements: [], currentPage: 'announcements', message: 'Hata.' });
    }
};

// 5. PROFİL
exports.rendergetProfile = async (req, res) => {
    try {
        const student = await db.Ogrenci.findOne({
            where: { OgrenciID: req.user.ogrenciNo },
            include: [{ model: db.Bolum, as: 'Bolum' }]
        });

        if (!student) {
            return res.render('student/profile', { success: false, currentPage: 'profile', message: 'Profil bulunamadı.' });
        }

        // Flatten data for view
        const studentData = student.toJSON();
        studentData.BolumAdi = student.Bolum ? student.Bolum.BolumAdi : 'Yok';

        res.render('student/profile', { success: true, student: studentData, currentPage: 'profile' });

    } catch (error) {
        res.render('student/profile', { success: false, currentPage: 'profile', message: 'Hata.' });
    }
};

// 6. DERSLER
exports.rendergetCourses = async (req, res) => {
    try {
        const dersler = await db.DersKaydi.findAll({
            where: { OgrenciID: req.user.ogrenciNo },
            include: [{ model: db.Ders, as: 'Ders' }],
            order: [['Donem', 'DESC']]
        });

        const formattedCourses = dersler.map(d => ({
            DersKodu: d.Ders.DersKodu,
            DersAdi: d.Ders.DersAdi,
            Kredi: d.Ders.Kredi,
            Donem: d.Donem
        }));

        res.render('student/courses', { 
            success: true, courses: formattedCourses, currentPage: 'courses', 
            message: formattedCourses.length === 0 ? 'Ders yok.' : null
        });

    } catch (error) {
        res.render('student/courses', { success: false, courses: [], currentPage: 'courses', message: 'Hata.' });
    }
};