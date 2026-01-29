const db = require('../models');
const xlsx = require('xlsx');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');

// --- 1. ÖĞRENCİ İŞLEMLERİ ---

// Bölümleri Getir ve Sayfayı Render Et
exports.rendergetDepartments = async (req, res) => {
    try {
        const bolumler = await db.Bolum.findAll();
        res.render('teacher/student_register', {
            success: true,
            departments: bolumler.length > 0 ? bolumler : []
        });
    } catch (error) {
        console.error(error);
        res.render('teacher/student_register', { success: false, message: 'Sunucu hatası.', departments: [] });
    }
};

// Tekli Öğrenci Ekle (Transaction ile)
exports.addStudent = async (req, res) => {
    const { ad, soyad, OgrenciNo, bolumID } = req.body;

    // Transaction Başlat
    const t = await db.sequelize.transaction();

    try {
        // 1. Kullanıcıyı Ekle
        const hashedPassword = await bcrypt.hash(OgrenciNo.toString(), 10);
        await db.Kullanici.create({
            KullaniciAdi: OgrenciNo,
            SifreHash: hashedPassword,
            RolID: 2 // Öğrenci
        }, { transaction: t });

        // 2. Öğrenci Profilini Ekle
        await db.Ogrenci.create({
            Ad: ad,
            Soyad: soyad,
            OgrenciNo: OgrenciNo,
            BolumID: bolumID
        }, { transaction: t });

        await t.commit();
        res.json({ success: true, message: 'Öğrenci başarıyla eklendi.' });

    } catch (error) {
        await t.rollback();
        console.error("Öğrenci Ekleme Hatası:", error);
        res.status(500).json({ success: false, message: 'Hata: ' + error.message });
    }
};

// Toplu Öğrenci Ekle (Excel ile) - Detaylı Hata Yönetimi
exports.addBulkStudents = async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: 'Dosya yüklenmedi.' });

    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

    // Bölümleri hızlı erişim için Map'e al
    const tumBolumler = await db.Bolum.findAll();
    const bolumMap = {};
    tumBolumler.forEach(b => {
        bolumMap[b.BolumAdi.toLocaleLowerCase('tr')] = b.BolumID;
        bolumMap[b.BolumID] = b.BolumID;
    });

    let successCount = 0;
    let errorLogs = [];

    // Satır Satır İşleme
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNumber = i + 2; // Excel başlığı dahil
        const ogrNo = row['Numara'] || row['OgrenciNo'];
        const bolumVerisi = row['Bolum'] || row['BolumAdi'];

        if (!ogrNo || !row['Ad'] || !row['Soyad']) {
            errorLogs.push(`Satır ${rowNumber}: Eksik veri (Ad, Soyad veya Numara yok).`);
            continue;
        }

        // Bölüm ID Bulma
        let finalBolumID = null;
        if (bolumMap[bolumVerisi]) {
            finalBolumID = bolumMap[bolumVerisi];
        } else if (bolumVerisi) {
            const key = bolumVerisi.toString().toLocaleLowerCase('tr').trim();
            if (bolumMap[key]) finalBolumID = bolumMap[key];
        }

        if (!finalBolumID) {
            errorLogs.push(`Satır ${rowNumber}: Bölüm bulunamadı (${bolumVerisi}).`);
            continue;
        }

        // Her satır için Transaction
        const t = await db.sequelize.transaction();
        try {
            const hashedPassword = await bcrypt.hash(ogrNo.toString(), 10);

            // Kullanıcı Ekle
            await db.Kullanici.create({
                KullaniciAdi: ogrNo,
                SifreHash: hashedPassword,
                RolID: 2
            }, { transaction: t });

            // Öğrenci Ekle
            await db.Ogrenci.create({
                Ad: row['Ad'],
                Soyad: row['Soyad'],
                OgrenciNo: ogrNo,
                BolumID: finalBolumID
            }, { transaction: t });

            await t.commit();
            successCount++;

        } catch (err) {
            await t.rollback();
            // Duplicate Entry Hatası Kontrolü
            if (err.name === 'SequelizeUniqueConstraintError') {
                errorLogs.push(`Satır ${rowNumber}: ${ogrNo} numaralı öğrenci zaten kayıtlı.`);
            } else {
                errorLogs.push(`Satır ${rowNumber}: Veritabanı hatası (${err.message}).`);
            }
        }
    }

    res.json({
        success: true,
        message: 'Toplu ekleme işlemi tamamlandı.',
        summary: { success: successCount, errors: errorLogs }
    });
};

// Öğrenci Arama
exports.searchStudent = async (req, res) => {
    const { OgrenciNo } = req.body;
    if (!OgrenciNo) return res.json({ success: false, message: 'Arama terimi girilmedi.' });

    try {
        const student = await db.Ogrenci.findOne({
            where: {
                [Op.or]: [
                    { OgrenciNo: { [Op.like]: `%${OgrenciNo}%` } },
                    { Ad: { [Op.like]: `%${OgrenciNo}%` } },
                    { Soyad: { [Op.like]: `%${OgrenciNo}%` } }
                ]
            },
            include: [{ model: db.Bolum, as: 'Bolum' }]
        });

        if (student) {
            const data = student.toJSON();
            data.BolumAdi = student.Bolum ? student.Bolum.BolumAdi : 'Bölüm Yok';
            res.json({ success: true, student: data });
        } else {
            res.json({ success: false, message: 'Öğrenci bulunamadı.' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Sunucu hatası.' });
    }
};


// --- 2. DERS İŞLEMLERİ ---

// Ders Kataloğu (Tüm Dersler)
exports.rendergetCourses = async (req, res) => {
    try {
        const courses = await db.Ders.findAll({ order: [['DersAdi', 'ASC']] });
        res.render('teacher/courses', { success: true, courses: courses });
    } catch (error) {
        res.render('teacher/courses', { success: false, courses: [], message: 'Dersler alınamadı.' });
    }
};

// Hocanın Kendi Derslerini Getir
exports.rendergetCoursesTeacher = async (req, res) => {
    try {
        const atamalar = await db.OgretmenDersAtama.findAll({
            where: { KullaniciID: req.user.userId },
            include: [{ model: db.Ders, as: 'Ders' }]
        });

        const courses = atamalar.map(a => a.Ders);
        res.render('teacher/courses', { success: true, courses: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Hata oluştu.' });
    }
};

// Ders Atama Sayfasını Render Et
exports.renderAssignCoursesPage = async (req, res) => {
    try {
        // Tüm Dersler
        const allCourses = await db.Ders.findAll();

        // Atanan Dersler
        const atamalar = await db.OgretmenDersAtama.findAll({
            where: { KullaniciID: req.user.userId },
            include: [{ model: db.Ders, as: 'Ders' }]
        });
        const assignedCourses = atamalar.map(a => a.Ders);

        res.render('teacher/assign_courses', {
            success: true,
            allCourses: allCourses,
            assignedCourses: assignedCourses
        });
    } catch (error) {
        res.render('teacher/assign_courses', { success: false, message: 'Hata.', allCourses: [], assignedCourses: [] });
    }
};

// Yeni Ders Ekle
exports.addCourse = async (req, res) => {
    const { dersKodu, dersAdi, kredi } = req.body;
    try {
        await db.Ders.create({
            DersKodu: dersKodu,
            DersAdi: dersAdi,
            Kredi: kredi
        });
        res.json({ success: true, message: 'Ders başarıyla eklendi.', courseId: dersKodu });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Ders eklenirken hata oluştu.' });
    }
};

// Ders Ata (Kendine)
exports.assignCourse = async (req, res) => {
    const { dersKodu } = req.body;
    try {
        await db.OgretmenDersAtama.create({
            KullaniciID: req.user.userId,
            DersKodu: dersKodu
        });
        res.json({ success: true, message: 'Ders başarıyla atandı.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Atama hatası.' });
    }
};


// --- 3. ÖDEV İŞLEMLERİ ---

// Ödev Ekleme Sayfasını Render Et
exports.renderAddHomeworkPage = async (req, res) => {
    try {
        const atamalar = await db.OgretmenDersAtama.findAll({
            where: { KullaniciID: req.user.userId },
            include: [{ model: db.Ders, as: 'Ders' }]
        });
        const courses = atamalar.map(a => a.Ders);

        res.render('teacher/homework', {
            success: true,
            courses: courses,
            message: courses.length === 0 ? 'Dersiniz yok, önce ders atayın.' : null
        });
    } catch (error) {
        res.render('teacher/homework', { success: false, courses: [], message: 'Hata.' });
    }
};
// Ödev Ekle (API)
exports.addHomework = async (req, res) => {
    const { dersKodu, baslik, icerik, teslimTarihi } = req.body;
    const ogretmenID = req.user.userId;

    try {
        // Yetki Kontrolü
        const check = await db.OgretmenDersAtama.findOne({
            where: { KullaniciID: ogretmenID, DersKodu: dersKodu }
        });

        if (!check) return res.status(403).json({ success: false, message: 'Bu derse ödev ekleme yetkiniz yok.' });

        await db.Odev.create({
            DersKodu: dersKodu,
            OgretmenID: ogretmenID,
            Baslik: baslik,
            Icerik: icerik,
            TeslimTarihi: teslimTarihi
        });

        res.json({ success: true, message: 'Ödev başarıyla eklendi.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Ödev eklenirken hata oluştu.' });
    }
};

// Ödevleri Listeleme Sayfası
exports.renderGetHomework = async (req, res) => {
    try {
        // Hocanın ödevleri
        const homework = await db.Odev.findAll({
            where: { OgretmenID: req.user.userId },
            order: [['TeslimTarihi', 'DESC']]
        });

        // Modal için ders listesi
        const atamalar = await db.OgretmenDersAtama.findAll({
            where: { KullaniciID: req.user.userId },
            include: [{ model: db.Ders, as: 'Ders' }]
        });
        const courses = atamalar.map(a => a.Ders);

        res.render('teacher/HomeworkList', {
            success: true,
            homework: homework,
            courses: courses
        });
    } catch (error) {
        res.render('teacher/HomeworkList', { success: false, message: 'Hata.', homework: [], courses: [] });
    }
};



// --- 4. DUYURU İŞLEMLERİ ---

// Duyuru Sayfası (Bölümlerle)
exports.renderSendAnnouncementDepartmans = async (req, res) => {
    try {
        const bolumler = await db.Bolum.findAll({ order: [['BolumAdi', 'ASC']] });
        res.render('teacher/send_announcement', { success: true, departments: bolumler });
    } catch (error) {
        res.render('teacher/send_announcement', { success: false, departments: [], message: 'Hata.' });
    }
};

// Duyuru Gönder (POST)
exports.postAnnouncement = async (req, res) => {
    const { Baslik, Icerik, HedefBolum } = req.body;
    try {
        await db.Duyuru.create({
            Baslik,
            Icerik,
            HedefBolum,
            GonderenKullaniciAdi: req.user.username
        });

        const bolumler = await db.Bolum.findAll();
        res.render('teacher/send_announcement', { success: true, message: 'Duyuru başarıyla gönderildi.', departments: bolumler });

    } catch (error) {
        const bolumler = await db.Bolum.findAll();
        res.render('teacher/send_announcement', { success: false, message: 'Duyuru gönderilemedi.', departments: bolumler });
    }
};

// Duyuruları Görüntüle
exports.getAnnouncements = async (req, res) => {
    try {
        const duyurular = await db.Duyuru.findAll({
            where: {
                [Op.or]: [
                    { HedefBolum: 'Ogretmenler' }, // Admin'den gelenler
                    { HedefBolum: 'Tümü' },
                    { HedefBolum: 'Genel' },
                    { HedefBolum: 'ALL' }
                ]
            },
            order: [['Tarih', 'DESC']]
        });

        res.render('teacher/announcements', {
            success: true,
            announcements: duyurular,
            message: duyurular.length === 0 ? 'Henüz duyuru yok.' : null
        });

    } catch (error) {
        res.status(500).render('teacher/announcements', { success: false, message: 'Duyurular yüklenemedi.', announcements: [] });
    }
};


// --- 5. NOT VE DERS KAYIT İŞLEMLERİ ---

// Not Girişi İçin Hocanın Derslerini Getir (JSON)
exports.getMyCoursesJSON = async (req, res) => {
    try {
        const atamalar = await db.OgretmenDersAtama.findAll({
            where: { KullaniciID: req.user.userId },
            include: [{ model: db.Ders, as: 'Ders' }]
        });
        const courses = atamalar.map(a => a.Ders);
        res.json({ success: true, courses: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Dersler alınamadı.' });
    }
};

// Yardımcı Fonksiyon: Harf Notu Hesapla
function hesaplaHarfNotu(ortalama) {
    if (ortalama >= 90) return { harf: 'AA', katsayi: 4.00 };
    if (ortalama >= 85) return { harf: 'BA', katsayi: 3.50 };
    if (ortalama >= 80) return { harf: 'BB', katsayi: 3.00 };
    if (ortalama >= 75) return { harf: 'CB', katsayi: 2.50 };
    if (ortalama >= 70) return { harf: 'CC', katsayi: 2.00 };
    if (ortalama >= 65) return { harf: 'DC', katsayi: 1.50 };
    if (ortalama >= 60) return { harf: 'DD', katsayi: 1.00 };
    if (ortalama >= 50) return { harf: 'FD', katsayi: 0.50 };
    return { harf: 'FF', katsayi: 0.00 };
}

// Not Ekle / Güncelle (Upsert)
exports.addGrade = async (req, res) => {
    const { OgrenciNo, DersKodu, Vize, Final, Donem } = req.body;
    const OgretmenID = req.user.userId;

    // Basit Validasyon
    if (!OgrenciNo || !DersKodu || Vize === "" || Final === "") {
        return res.json({ success: false, message: 'Eksik bilgi girdiniz.' });
    }

    try {
        // 1. Yetki Kontrolü
        const auth = await db.OgretmenDersAtama.findOne({
            where: { KullaniciID: OgretmenID, DersKodu: DersKodu }
        });
        if (!auth) return res.json({ success: false, message: 'Bu derse not girme yetkiniz yok.' });

        // 2. Öğrenci Kontrolü
        const student = await db.Ogrenci.findOne({ where: { OgrenciNo: OgrenciNo } });
        if (!student) return res.json({ success: false, message: 'Öğrenci bulunamadı.' });

        // 3. Hesaplama
        const vNot = parseFloat(Vize);
        const fNot = parseFloat(Final);
        const ort = (vNot * 0.4) + (fNot * 0.6);
        const sonuc = hesaplaHarfNotu(ort);

        // 4. Kayıt (Varsa güncelle, yoksa oluştur)
        const [kayit, created] = await db.DersKaydi.findOrCreate({
            where: {
                OgrenciID: student.OgrenciID,
                DersKodu: DersKodu,
                Donem: Donem || '2025-Guz'
            },
            defaults: {
                Vize: vNot,
                Final: fNot,
                GecmeNotu: ort,
                HarfNotu: sonuc.harf,
                Katsayi: sonuc.katsayi
            }
        });

        if (!created) {
            // Kayıt zaten varsa güncelle
            kayit.Vize = vNot;
            kayit.Final = fNot;
            kayit.GecmeNotu = ort;
            kayit.HarfNotu = sonuc.harf;
            kayit.Katsayi = sonuc.katsayi;
            await kayit.save();
        }

        res.json({
            success: true,
            message: `Not başarıyla kaydedildi. Ortalama: ${ort.toFixed(2)} (${sonuc.harf})`
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Not kaydedilirken hata oluştu.' });
    }
};// teacherController.js EN ALTINA EKLE:
exports.renderProfile = (req, res) => {
    // Öğretmen profil verilerini çekip render et
    // Şimdilik basitçe user nesnesini gönderiyoruz
    res.render('teacher/profile', { user: req.user });
};