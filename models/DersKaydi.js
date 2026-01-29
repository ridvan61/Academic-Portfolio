module.exports = (sequelize, DataTypes) => {
    const DersKaydi = sequelize.define("DersKaydi", {
        KayitID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        OgrenciID: {
            type: DataTypes.INTEGER,
            allowNull: false
            // references kısmını sildik, index.js halledecek
        },
        DersKodu: {
            type: DataTypes.STRING(10),
            allowNull: false
            // references kısmını sildik
        },
        Donem: DataTypes.STRING,
        Vize: DataTypes.DECIMAL(5, 2),
        Final: DataTypes.DECIMAL(5, 2),
        GecmeNotu: DataTypes.DECIMAL(5, 2),
        HarfNotu: DataTypes.STRING(2),
        Katsayi: DataTypes.DECIMAL(3, 2)
    }, {
        tableName: 'DersKayitlari',
        timestamps: false
    });
    return DersKaydi;
};