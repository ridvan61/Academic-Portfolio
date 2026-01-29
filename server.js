const express = require('express');

const path = require('path');

const cors = require('cors');

require('dotenv').config(); // .env dosyasını oku

const db = require('./models'); // models/index.js dosyasını çalıştırır ve bağlanır

const app = express();

const PORT = process.env.PORT || 5000;




// --- ROUTER TANIMLAMALARI ---

const authRoutes = require('./routes/authRoutes');

const adminRoutes = require('./routes/adminRoutes');

const teacherRoutes = require('./routes/teacherRoutes');

const studentRoutes = require('./routes/studentRoutes'); // Dosya yolunun doğru olduğundan emin ol

const profileRoutes = require('./routes/profileRoutes');



// 1. EJS AYARLARI

app.set('view engine', 'ejs');

// Views klasör yolunu tam belirtmek en sağlıklısıdır

app.set('views', path.join(__dirname, 'Views'));



// Middleware'ler

const verifyToken = require('./middleware/authMiddleware');

app.use(cors());

app.use(express.json());

// Form verilerini (POST) okuyabilmek için urlencoded eklemekte fayda var

app.use(express.urlencoded({ extended: true }));



// -------------------------------------------------------------------

// 2. STATİK DOSYA AYARLARI

// -------------------------------------------------------------------

app.use('/css', express.static(path.join(__dirname, 'css')));

app.use('/js', express.static(path.join(__dirname, 'js')));

app.use('/Views', express.static(path.join(__dirname, 'Views')));



// -------------------------------------------------------------------

// 3. SAYFA ROTALARI (Frontend Render)

// -------------------------------------------------------------------



// Ana Sayfa (Login)

app.get('/', (req, res) => {

    res.sendFile(path.join(__dirname, 'Views', 'index.html'));

});



// >>>>>> KRİTİK DÜZELTME BURADA <<<<<<

// Tarayıcıdan "localhost:5000/student/transcript" dendiğinde burası çalışır.

// studentRoutes içindeki controller'lar res.render() yaptığı için bu bir "Sayfa Rotası"dır.

app.use('/api/student', studentRoutes);



// -------------------------------------------------------------------

// 4. API ROTALARI (JSON Data)

// -------------------------------------------------------------------

app.use('/api', authRoutes); // Login/Register işlemleri

app.use('/api/admin', adminRoutes);

app.use('/api/teacher', teacherRoutes);

app.use('/api/profiles', profileRoutes);



// Eğer studentRoutes hem sayfa hem API işi görüyorsa yukarıdaki (/student) yeterli.

// Ama sırf data çeken (JSON) rotaların varsa onları ayırabilirsin.

// Şimdilik senin yapında '/student' yeterli görünüyor.



// -------------------------------------------------------------------

// 5. DİĞER YARDIMCI ROTALAR

// -------------------------------------------------------------------



// Partials yükleyici (AJAX ile parça yüklemek istersen)

// Partials yükleyici (AJAX ile parça yüklemek istersen)
app.get('/partials/:role/:page', (req, res) => {
    const { role, page } = req.params;
    const folder = role.charAt(0).toUpperCase() + role.slice(1);
    const viewPath = `${folder}/${page}`;

    res.render(viewPath, {}, (err, html) => {
        if (err) {
            console.error('Render Hatası:', err);
            return res.status(500).send('Hata: ' + err.message);
        }
        res.send(html);
    });
});



// Sunucuyu Başlat

app.listen(PORT, () => {

    console.log(`Sunucu  adresinde çalışıyor...`);

});