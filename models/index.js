const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../db/database'); // <-- Bunu yap

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Modelleri İmport Et
db.Rol = require('./Rol')(sequelize, DataTypes);
db.Bolum = require('./Bolum')(sequelize, DataTypes);
db.Kullanici = require('./Kullanici')(sequelize, DataTypes);
db.Ders = require('./Ders')(sequelize, DataTypes);
db.Ogrenci = require('./Ogrenci')(sequelize, DataTypes);
db.OgretmenDersAtama = require('./OgretmenDersAtama')(sequelize, DataTypes);
db.DersKaydi = require('./DersKaydi')(sequelize, DataTypes);
db.Odev = require('./Odev')(sequelize, DataTypes);
db.OdevTeslimi = require('./OdevTeslimi')(sequelize, DataTypes);
db.Duyuru = require('./Duyuru')(sequelize, DataTypes);

// === İLİŞKİLER (ASSOCIATIONS) ===

// 1. Rol - Kullanıcı
db.Rol.hasMany(db.Kullanici, { foreignKey: 'RolID', as: 'Kullanicilar' });
db.Kullanici.belongsTo(db.Rol, { foreignKey: 'RolID', as: 'Rol' });

// 2. Bölüm - Öğrenci
db.Bolum.hasMany(db.Ogrenci, { foreignKey: 'BolumID', as: 'Ogrenciler' });
db.Ogrenci.belongsTo(db.Bolum, { foreignKey: 'BolumID', as: 'Bolum' });

// 3. Öğretmen - Ders Atama
// Bir kullanıcının (Öğretmenin) atandığı dersler
db.Kullanici.hasMany(db.OgretmenDersAtama, { foreignKey: 'KullaniciID', as: 'AtananDersler' });
db.OgretmenDersAtama.belongsTo(db.Kullanici, { foreignKey: 'KullaniciID', as: 'Ogretmen' });

// Bir dersin atandığı öğretmenler
db.Ders.hasMany(db.OgretmenDersAtama, { foreignKey: 'DersKodu', as: 'AtananOgretmenler' });
db.OgretmenDersAtama.belongsTo(db.Ders, { foreignKey: 'DersKodu', as: 'Ders' });

// 4. Öğrenci - Ders (Ders Kayıtları / Notlar)
db.Ogrenci.hasMany(db.DersKaydi, { foreignKey: 'OgrenciID', as: 'Notlar' });
db.DersKaydi.belongsTo(db.Ogrenci, { foreignKey: 'OgrenciID', as: 'Ogrenci' });

db.Ders.hasMany(db.DersKaydi, { foreignKey: 'DersKodu', as: 'OgrenciKayitlari' });
db.DersKaydi.belongsTo(db.Ders, { foreignKey: 'DersKodu', as: 'Ders' });

// 5. Ödev İlişkileri
// Bir dersin çok ödevi olur
db.Ders.hasMany(db.Odev, { foreignKey: 'DersKodu', as: 'Odevler' });
db.Odev.belongsTo(db.Ders, { foreignKey: 'DersKodu', as: 'Ders' });

// Bir ödevi bir öğretmen verir
db.Kullanici.hasMany(db.Odev, { foreignKey: 'OgretmenID', as: 'VerilenOdevler' });
db.Odev.belongsTo(db.Kullanici, { foreignKey: 'OgretmenID', as: 'Ogretmen' });

// 6. Ödev Teslim İlişkileri
// Bir ödevin birden fazla teslimi olur
db.Odev.hasMany(db.OdevTeslimi, { foreignKey: 'OdevID', as: 'Teslimler' });
db.OdevTeslimi.belongsTo(db.Odev, { foreignKey: 'OdevID', as: 'Odev' });

// Bir öğrenci birden fazla ödev teslim edebilir
// Bir öğrenci birden fazla ödev teslim edebilir
db.Ogrenci.hasMany(db.OdevTeslimi, { foreignKey: 'OgrenciID', as: 'Teslim EttigiOdevler' });
db.OdevTeslimi.belongsTo(db.Ogrenci, { foreignKey: 'OgrenciID', as: 'Ogrenci' });

// 7. Kullanıcı - Öğrenci Detay İlişkisi (Admin Listesi İçin)
// KullaniciAdi = OgrenciNo varsayımıyla
db.Kullanici.hasOne(db.Ogrenci, { foreignKey: 'OgrenciNo', sourceKey: 'KullaniciAdi', as: 'OgrenciBilgisi' });
db.Ogrenci.belongsTo(db.Kullanici, { foreignKey: 'OgrenciNo', targetKey: 'KullaniciAdi', as: 'KullaniciHesabi' });


// Veritabanı senkronizasyonu
// alter: false yaptık çünkü veritabanın zaten dolu. Bozmasın.
db.sequelize.sync({ alter: false })
    .then(() => {
        console.log("✅ Tüm modeller veritabanı ile senkronize (mapped) edildi.");
    })
    .catch(err => console.log("Hata:", err));

module.exports = db;