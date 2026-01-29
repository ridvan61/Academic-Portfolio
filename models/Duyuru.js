module.exports = (sequelize, DataTypes) => {
    const Duyuru = sequelize.define("Duyuru", {
        DuyuruID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        Baslik: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        Icerik: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        Tarih: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        GonderenKullaniciAdi: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        HedefBolum: DataTypes.STRING(100)
    }, {
        tableName: 'Duyurular',
        timestamps: false
    });
    return Duyuru;
};