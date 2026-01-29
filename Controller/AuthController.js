const db = require('../models'); // Sequelize Modelleri
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Kullanıcı adı ve şifre gereklidir.' });
    }

    try {
        // Kullanıcıyı ve Rolünü Bul
        const user = await db.Kullanici.findOne({
            where: { KullaniciAdi: username },
            include: [{ model: db.Rol, as: 'Rol' }]
        });

        if (!user) {
            return res.status(401).json({ success: false, message: 'Kullanıcı bulunamadı.' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.SifreHash);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Şifre yanlış.' });
        }

        let tokenPayload = {
            username: username,
            role: user.Rol.RolAdi,
            userId: user.KullaniciID
        };

        // Eğer kullanıcı öğrenciyse, öğrenciye özel bilgileri de token'a ekle
        if (user.Rol.RolAdi === 'ogrenci') { // Rol tablosunda 'ogrenci' (küçük harf) yazdığını varsayıyoruz
            const student = await db.Ogrenci.findOne({
                where: { OgrenciNo: username }
            });

            if (student) {
                tokenPayload.ogrenciNo = student.OgrenciID; // ID'yi sakla
                tokenPayload.bolumId = student.BolumID;
            }
        }

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || 'cokgizlibiranahtar', { expiresIn: '1h' });

        res.json({
            success: true,
            token,
            role: user.Rol.RolAdi,
            message: 'Giriş Başarılı',
            user: tokenPayload
        });

    } catch (error) {
        console.error('Giriş hatası:', error);
        res.status(500).json({ success: false, message: 'Sunucu hatası.' });
    }
};

exports.changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.userId;

    try {
        const user = await db.Kullanici.findByPk(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı.' });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.SifreHash);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Mevcut şifre yanlış.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Sequelize ile güncelleme
        user.SifreHash = hashedPassword;
        await user.save();

        res.json({ success: true, message: 'Şifre başarıyla güncellendi.' });

    } catch (error) {
        console.error('Şifre değiştirme hatası:', error);
        res.status(500).json({ success: false, message: 'Sunucu hatası.' });
    }
};