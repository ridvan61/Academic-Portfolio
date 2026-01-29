module.exports = (sequelize, DataTypes) => {
    const Rol = sequelize.define("Rol", {
        RolID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        RolAdi: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
    }, {
        tableName: 'Roller',
        timestamps: false
    });
    return Rol;
};