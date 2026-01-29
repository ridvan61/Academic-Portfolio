module.exports = (sequelize, DataTypes) => {
    const Kullanici = sequelize.define('Kullanici', {
        KullaniciID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        KullaniciAdi: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        SifreHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        RolID: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'Kullanicilar', 
        timestamps: false
    });
    return Kullanici;
};