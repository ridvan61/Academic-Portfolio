module.exports = (sequelize, DataTypes) => {
    const OgretmenDersAtama = sequelize.define("OgretmenDersAtama", {
        AtamaID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        KullaniciID: { // Öğretmen ID
            type: DataTypes.INTEGER,
            allowNull: false
        },
        DersKodu: {
            type: DataTypes.STRING(10),
            allowNull: false
        }
    }, {
        tableName: 'OgretmenDersAtama',
        timestamps: false
    });
    return OgretmenDersAtama;
};