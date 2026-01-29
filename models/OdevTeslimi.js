module.exports = (sequelize, DataTypes) => {
    const OdevTeslimi = sequelize.define("OdevTeslimi", {
        TeslimID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        OdevID: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        OgrenciID: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        TeslimTarihi: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        DosyaYolu: DataTypes.STRING(255),
        OgrenciNotu: DataTypes.TEXT
    }, {
        tableName: 'OdevTeslimleri',
        timestamps: false
    });
    return OdevTeslimi;
};