// public/js/student_dashboard.js

document.addEventListener('DOMContentLoaded', () => {

    // 1. TOKEN KONTROLÜ
    const token = localStorage.getItem('token') || sessionStorage.getItem('jwtToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // 2. HOŞ GELDİN MESAJI
    const username = sessionStorage.getItem('username');
    const welcomeMessage = document.getElementById('welcomeMessage');
    if (welcomeMessage && username) {
        welcomeMessage.textContent = `Hoş Geldin, ${username}!`;
    }

    // ======================================================
    // 3. SAYFA YÜKLEME (AJAX / FETCH) MANTIĞI
    // ======================================================
    const contentArea = document.getElementById('content');
    const navLinks = document.querySelectorAll('.load-page');

    // Linklere tıklama olayı ekle
   // student_dashboard.js içindeki navLinks event listener kısmını BUL ve ŞÖYLE DEĞİŞTİR:

    navLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();

            // 1. Aktif class değişimi
            navLinks.forEach(nav => nav.classList.remove('active'));
            link.classList.add('active');

            const page = link.getAttribute('data-page');
            
            // Yükleniyor animasyonu
            contentArea.innerHTML = `
                <div class="text-center py-5">
                    <div class="spinner-border text-primary" role="status"></div>
                    <p class="mt-2 text-muted">Veriler yükleniyor...</p>
                </div>`;

            try {
                // --- KRİTİK DÜZELTME BURADA ---
                // Eskisi: /partials/Student/${page} (Yanlış)
                // Yenisi: /api/student/${page} (Doğru - Router ile eşleşmeli)
                const apiUrl = `/api/student/${page}`;
                
                const response = await fetch(apiUrl, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.status === 401 || response.status === 403) {
                    alert("Oturum süreniz doldu.");
                    window.location.href = '/login';
                    return;
                }

                if (!response.ok) throw new Error('Sunucu hatası veya sayfa bulunamadı.');

                const html = await response.text();
                
                // Gelen HTML parçasını içeriğe bas
                contentArea.innerHTML = html;

                // Sayfa özel scriptleri tekrar tetikle (Profil formu vb.)
                if (page === 'profile') {
                    attachProfileEvents();
                }

            } catch (error) {
                console.error(error);
                contentArea.innerHTML = `
                    <div class="alert alert-danger">
                        İçerik yüklenemedi: ${error.message}
                    </div>`;
            }
        });
    });

    // ======================================================
    // 4. ÇIKIŞ İŞLEMİ
    // ======================================================
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(!confirm('Çıkış yapmak istediğinize emin misiniz?')) return;
            
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            sessionStorage.clear();
            window.location.href = '/'; 
        });
    }

    // ======================================================
    // 5. PROFİL SAYFASI EVENTLERİ (Şifre Değiştirme vb.)
    // ======================================================
    // Profil sayfası dinamik yüklendiği için event listener'ı fonksiyon içine aldık
    function attachProfileEvents() {
        const passwordForm = document.getElementById('changePasswordForm');
        const passwordMessage = document.getElementById('passwordMessage');

        if (passwordForm) {
            passwordForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const oldPassword = document.getElementById('currentPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmNewPassword').value;

                if (newPassword !== confirmPassword) {
                    passwordMessage.textContent = 'Şifreler uyuşmuyor!';
                    passwordMessage.className = 'alert alert-danger mt-3 text-center';
                    return;
                }

                passwordMessage.textContent = 'İşleniyor...';
                passwordMessage.className = 'alert alert-info mt-3 text-center';

                try {
                    const res = await fetch('/api/profiles/passwordChange', {
                        method: 'POST',
                        headers: { 
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}` 
                        },
                        body: JSON.stringify({ oldPassword, newPassword })
                    });
                    const data = await res.json();

                    if (data.success) {
                        passwordMessage.textContent = 'Şifre değiştirildi!';
                        passwordMessage.className = 'alert alert-success mt-3 text-center';
                        passwordForm.reset();
                    } else {
                        passwordMessage.textContent = data.message || 'Hata oluştu';
                        passwordMessage.className = 'alert alert-danger mt-3 text-center';
                    }
                } catch (err) {
                    passwordMessage.textContent = 'Sunucu hatası';
                    passwordMessage.className = 'alert alert-danger mt-3 text-center';
                }
            });
        }
    }
});