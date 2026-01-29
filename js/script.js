document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const messageElement = document.getElementById('message');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Formun varsayılan gönderme işlemini durdur

            // Hata mesajını temizle
            messageElement.textContent = '';

            // Form verilerini al
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                // Back-end API'ına POST isteği gönder (Port 5000)
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password }),
                });

                // Yanıtın JSON olup olmadığını kontrol et
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ message: 'Sunucudan geçersiz yanıt.' }));
                    messageElement.textContent = errorData.message || `Giriş başarısız oldu. Sunucu hatası: ${response.status}`;
                    return;
                }

                const data = await response.json();

                if (data.success) {
                    // Giriş Başarılı

                    // 1. JWT Token ve kullanıcı bilgilerini sakla
                    sessionStorage.setItem('jwtToken', data.token);
                    sessionStorage.setItem('userRole', data.role);
                    sessionStorage.setItem('username', username);

                    // Öğrenci ise öğrenci bilgilerini de sakla (backend'den dönüyorsa)
                    if (data.user && data.user.ogrenciNo) {
                        sessionStorage.setItem('ogrenciNo', data.user.ogrenciNo);
                        sessionStorage.setItem('bolumId', data.user.bolumId);
                    }

                    messageElement.className = 'text-success text-center fw-bold';
                    messageElement.textContent = `Giriş başarılı! Rol: ${data.role}. Yönlendiriliyorsunuz...`;

                    const userRole = data.role.toLowerCase().trim();

                    // -----------------------------------------------------------
                    // 2. YÖNLENDİRMELER (DÜZELTİLDİ)
                    // Server.js'deki '/Views' rotasına göre ayarlandı.
                    // -----------------------------------------------------------
                    setTimeout(() => {
                        if (userRole === 'ogretmen') {
                            window.location.href = '/Views/Teacher/teacher_dashboard.html';
                        } else if (userRole === 'ogrenci') {
                            window.location.href = '/Views/Student/student_dashboard.html';
                        } else if (userRole === 'admin') {
                            window.location.href = '/Views/Admin/admin_dashboard.html';
                        } else {
                            messageElement.textContent = 'Rol tanımsız. Yönlendirme yapılamadı.';
                        }
                    }, 1000); // 1 saniye bekleyip yönlendirir (Kullanıcı mesajı görsün diye)

                } else {
                    // Giriş Başarısız
                    messageElement.textContent = data.message || 'Giriş başarısız oldu. Lütfen bilgilerinizi kontrol edin.';
                }

            } catch (error) {
                console.error('İstek sırasında hata oluştu:', error);
                messageElement.textContent = 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.';
            }
        });
    }
});

// Chatbot fonksiyonu (Global kapsamda kalmalı)
function toggleChatbot() {
    const box = document.getElementById('chatbot-box');
    const btn = document.getElementById('chatbot-toggle');

    if (box.style.display === 'none' || box.style.display === '') {
        box.style.display = 'block';
        btn.innerHTML = '❌';
    } else {
        box.style.display = 'none';
        btn.innerHTML = '💬';
    }
}