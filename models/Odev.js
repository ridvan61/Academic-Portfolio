module.exports = (sequelize, DataTypes) => {
    const Odev = sequelize.define("Odev", {
        OdevID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        DersKodu: {
            type: DataTypes.STRING(10),
            allowNull: false
        },
        OgretmenID: { // Veritabanındaki 'OgretmenID'
            type: DataTypes.INTEGER,
            allowNull: false
        },
        Baslik: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        Icerik: DataTypes.TEXT,
        AtamaTarihi: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        TeslimTarihi: {
            type: DataTypes.DATE,
            allowNull: false
        }
    }, {
        tableName: 'Odevler',
        timestamps: false
    });
    return Odev;
};