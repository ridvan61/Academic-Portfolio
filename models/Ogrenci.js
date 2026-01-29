module.exports = (sequelize, DataTypes) => {
    const Ogrenci = sequelize.define('Ogrenci', {
        OgrenciID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        OgrenciNo: {    
            type: DataTypes.STRING(10),
            allowNull: false,
            unique: true
        },
        Ad: {
            type: DataTypes.STRING,
            allowNull: false
        },
        Soyad: {
            type: DataTypes.STRING,
            allowNull: false
        },
        BolumID: {
            type: DataTypes.INTEGER,
            allowNull: true // DÜZELTME: SQL'de NULL olabiliyor, burayı true yaptık.
        }
    }, // DÜZELTME: Buradaki gereksiz parantez ve virgüller temizlendi.
    {
        timestamps: false,
        tableName: 'Ogrenciler'
    });
    return Ogrenci;
};