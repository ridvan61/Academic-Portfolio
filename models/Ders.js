module.exports = (sequelize, DataTypes) => {
    const Ders = sequelize.define('Ders', {
        DersKodu: {
            type: DataTypes.STRING(10),
            primaryKey: true,
            allowNull: false
        },
        DersAdi: {
            type: DataTypes.STRING,
            allowNull: false
        },
        Kredi: {
            type: DataTypes.DECIMAL(3, 1), // Büyük harf daha güvenli
            allowNull: false    
        }
    }, {
        tableName: 'Dersler',
        timestamps: false
    });
    return Ders;
};