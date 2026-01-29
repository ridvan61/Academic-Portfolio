// db.js
require('dotenv').config(); 
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,      
    process.env.DB_USER,      
    process.env.DB_PASSWORD,  
    {
        host: process.env.DB_HOST, 
        port: process.env.DB_PORT || 17144, // Portu da eklemek garanti olur
        dialect: 'mysql',
        logging: false, 
        define: {
            timestamps: false, 
            freezeTableName: true 
        },
        // --- BU KISIM BULUT İÇİN ŞART (SSL AYARI) ---
        dialectOptions: {
            ssl: {
                require: true, 
                rejectUnauthorized: false // Sertifika hatasını yoksaymak için gerekli
            }
        },
        // -------------------------------------------
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ Veritabanı bağlantısı Aiven Cloud ile başarıyla kuruldu.');
    } catch (error) {
        console.error('❌ Veritabanı bağlantı hatası:', error);
    }
}

testConnection();

module.exports = sequelize;