module.exports = (sequelize, DataTypes) => {
    const Bolum = sequelize.define("Bolum", {
        BolumID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        BolumAdi: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
    }, {
        tableName: 'Bolumler',
        timestamps: false
    });
    return Bolum;
};