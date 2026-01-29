// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // 1. Önce Header'a bak (API/Fetch istekleri için)
    const authHeader = req.headers.authorization;
    let token = authHeader && authHeader.split(' ')[1];

    // 2. Header'da yoksa Cookie'ye bak (Sayfa geçişleri için - Opsiyonel)
    if (!token && req.cookies) {
        token = req.cookies.token;
    }

    if (!token) {
        // Eğer API isteğiyse JSON dön, sayfa isteğiyse Login'e yönlendir
        if (req.xhr || req.headers.accept.indexOf('json') > -1) {
            return res.status(401).json({ success: false, message: 'Yetkisiz erişim: Token bulunamadı.' });
        } else {
            // Token yoksa login sayfasına at (EJS kullanıyorsan burası önemli)
            return res.redirect('/login'); 
        }
    }

    jwt.verify(token, process.env.JWT_SECRET || 'cokgizlibiranahtar', (err, user) => {
        if (err) {
            if (req.xhr) {
                return res.status(403).json({ success: false, message: 'Geçersiz Token.' });
            } else {
                return res.redirect('/login');
            }
        }
        req.user = user;
        next();
    });
};

module.exports = verifyToken;