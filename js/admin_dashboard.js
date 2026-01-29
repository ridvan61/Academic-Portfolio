document.addEventListener('DOMContentLoaded', () => {

    const contentArea = document.getElementById('content');
    const token = sessionStorage.getItem('jwtToken') || localStorage.getItem('token');

    // Token yoksa login sayfasına at
    if (!token) {
        window.location.href = '/Views/index.html';
        return;
    }

    // --- GLOBAL DEĞİŞKENLER ---
    let announcementEditor;
    let editModal; // Bootstrap modal instance

    // 1. FETCH API YARDIMCISI (Merkezi İstek Fonksiyonu)
    async function fetchApi(url, options = {}) {
        const defaultHeaders = { 'Authorization': `Bearer ${token}` };
        
        // Eğer FormData değilse JSON olarak ayarla
        if (!(options.body instanceof FormData)) {
            defaultHeaders['Content-Type'] = 'application/json';
        }
        options.headers = { ...defaultHeaders, ...options.headers };

        try {
            const res = await fetch(url, options);
            
            // Oturum süresi dolduysa
            if (res.status === 401) {
                alert('Oturum süreniz doldu. Lütfen tekrar giriş yapın.');
                window.location.href = '/Views/index.html';
                return null;
            }

            const contentType = res.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                return await res.json();
            }
            return await res.text(); // HTML dönerse text olarak al
        } catch (err) {
            console.error(err);
            return { success: false, message: 'Sunucu bağlantı hatası.' };
        }
    }

    // 2. MODÜL YÜKLEME SİSTEMİ (Sayfa İçeriğini Değiştirir)
    async function loadModule(moduleName, queryParams = '') {
        // Yükleniyor animasyonu
        contentArea.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-danger" role="status"></div><p class="mt-2">Yükleniyor...</p></div>';

        // Sidebar aktif sınıfını güncelle
        if (!moduleName.includes('_action')) {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            const activeLink = document.querySelector(`.nav-link[data-module="${moduleName}"]`);
            if (activeLink) activeLink.classList.add('active');
        }

        // Backend Rotaları (HTML Parçalarını Getiren Endpointler)
        const routeMap = {
            'user_list': '/api/admin/partials/userlist',
            'add_user': '/api/admin/partials/adduser',
            'add_student': '/api/admin/partials/addstudent',
            'send_announcement': '/api/admin/partials/send_announcement',
            'profile': '/api/admin/partials/profile',
            'change_student_password': '/api/admin/change-student-password',
            'send_announcement_teachers': '/api/admin/send-announcement-teachers'
        };

        let url = routeMap[moduleName];
        if (queryParams) {
            url += queryParams;
        }

        if (url) {
            const response = await fetchApi(url);

            if (typeof response === 'string') {
                contentArea.innerHTML = response;
                initListeners(moduleName); // Sayfa yüklendikten sonra eventleri bağla
            } else {
                contentArea.innerHTML = `<div class="alert alert-danger">${response.message || 'Sayfa yüklenemedi.'}</div>`;
            }
        }
    }

    // 3. SAYFA YÜKLENDİKTEN SONRA EVENTLERİ BAĞLA
    function initListeners(moduleName) {
        switch (moduleName) {
            case 'user_list':
                // Modalı hazırla
                const modalEl = document.getElementById('editUserModal');
                if (modalEl) {
                    editModal = new bootstrap.Modal(modalEl);
                }
                break;
            case 'add_user': setupAddUserForm(); break;
            case 'add_student': setupAddStudentForm(); break;
            case 'send_announcement': setupSendAnnouncement(); break;
            case 'profile': setupProfileListeners(); break;
            case 'change_student_password': setupChangeStudentPassword(); break;
            case 'send_announcement_teachers': setupSendAnnouncementTeachers(); break;
        }
    }

    // ----------------------------------------------------------------
    // --- GLOBAL FONKSİYONLAR (HTML içinden çağrılanlar) ---
    // ----------------------------------------------------------------

    // A) Kullanıcı Arama (Anlık Filtreleme)
    window.filterUsers = function (searchTerm) {
        searchTerm = searchTerm.toLowerCase();
        // EJS dosyasındaki 'user-item' sınıfına sahip divleri bul
        const items = document.querySelectorAll('.user-item');
        
        items.forEach(item => {
            const text = item.innerText.toLowerCase();
            if (text.includes(searchTerm)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    };

    // B) Rol Filtreleme (Butonlara Tıklanınca)
    window.filterUsersByRole = function (role) {
        // 1. Butonların aktiflik durumunu değiştir
        document.querySelectorAll('.btn-group .btn').forEach(btn => btn.classList.remove('active'));
        
        let activeBtnId = 'btn-filter-all';
        if (role === 'ogrenci') activeBtnId = 'btn-filter-ogrenci';
        if (role === 'ogretmen') activeBtnId = 'btn-filter-ogretmen';
        if (role === 'admin') activeBtnId = 'btn-filter-admin';
        
        const activeBtn = document.getElementById(activeBtnId);
        if (activeBtn) activeBtn.classList.add('active');

        // 2. Kartları gizle/göster
        const items = document.querySelectorAll('.user-item');
        items.forEach(item => {
            // Eğer rol boşsa HEPSİNİ göster, değilse sadece o sınıfı içerenleri göster
            if (role === '' || item.classList.contains('role-' + role)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    };

    // C) Silme İşlemi Başlat
    window.initiateDelete = async function (userId) {
        if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) return;

        const res = await fetchApi(`/api/admin/users/delete/${userId}`, { method: 'POST' }); // Veya DELETE methodu
        if (res.success) {
            // Başarılıysa kartı ekrandan kaldır
            const card = document.getElementById(`card-${userId}`);
            if (card) {
                // Kartın içinde bulunduğu user-item sütununu sil
                card.closest('.user-item').remove();
            } else {
                loadModule('user_list'); // Bulamazsa sayfayı yenile
            }
            alert('Kullanıcı başarıyla silindi.');
        } else {
            alert('Silme hatası: ' + res.message);
        }
    };

    // D) Düzenleme Modalını Aç
    window.initiateEdit = function (userId, ad, soyad, roleId) {
        document.getElementById('editUserId').value = userId;
        document.getElementById('editName').value = ad;
        document.getElementById('editSurname').value = soyad;
        document.getElementById('editRole').value = roleId;
        document.getElementById('editNewPassword').value = ''; // Şifre alanını temizle

        if (editModal) editModal.show();
    };

    // E) Düzenleme Kaydet
    window.saveUserChanges = async function () {
        const userId = document.getElementById('editUserId').value;
        
        const data = {
            ad: document.getElementById('editName').value,
            soyad: document.getElementById('editSurname').value,
            rolID: document.getElementById('editRole').value,
            newPassword: document.getElementById('editNewPassword').value
        };

        const res = await fetchApi(`/api/admin/users/update/${userId}`, {
            method: 'POST', // Veya PUT
            body: JSON.stringify(data)
        });

        if (res.success) {
            alert('Kullanıcı bilgileri güncellendi.');
            if (editModal) editModal.hide();
            // Listeyi yenilemek için sayfayı tekrar yükle
            loadModule('user_list');
        } else {
            alert('Hata: ' + res.message);
        }
    };

    // ----------------------------------------------------------------
    // --- FORM İŞLEMLERİ (Kullanıcı Ekleme vb.) ---
    // ----------------------------------------------------------------

    // Kullanıcı Ekleme Formu
    function setupAddUserForm() {
        const form = document.getElementById('addUserForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const data = {
                    kullaniciAdi: document.getElementById('newUsername').value,
                    sifre: document.getElementById('newPassword').value,
                    ad: document.getElementById('newName').value,
                    soyad: document.getElementById('newSurname').value,
                    rolID: document.getElementById('newRole').value
                };
                const res = await fetchApi('/api/admin/users/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
                if (res.success) {
                    alert('Kullanıcı başarıyla eklendi!');
                    loadModule('user_list');
                } else {
                    alert('Hata: ' + res.message);
                }
            });
        }
    }

    // Öğrenci Ekleme Formu
    function setupAddStudentForm() {
        const form = document.getElementById('addStudentForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const data = {
                    OgrenciNo: document.getElementById('studentNo').value,
                    sifre: document.getElementById('studentPassword').value,
                    ad: document.getElementById('studentName').value,
                    soyad: document.getElementById('studentSurname').value,
                    bolumID: document.getElementById('studentDepartment')?.value || 1
                };
                const res = await fetchApi('/api/admin/students/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
                if (res.success) {
                    alert('Öğrenci başarıyla oluşturuldu!');
                    loadModule('user_list');
                } else {
                    alert('Hata: ' + res.message);
                }
            });
        }
    }

    // Duyuru Gönderme (CKEditor)
    function setupSendAnnouncement() {
        const form = document.getElementById('sendAnnouncementForm');
        if (!form) return;

        if (announcementEditor) {
            announcementEditor.destroy().catch(err => console.error(err));
            announcementEditor = null;
        }

        // CKEditor CDN'inin sayfada yüklü olduğundan emin olun
        if (typeof ClassicEditor !== 'undefined') {
            ClassicEditor
                .create(document.querySelector('#announcementContent'), {
                    toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList'],
                    language: 'tr'
                })
                .then(editor => { announcementEditor = editor; })
                .catch(error => { console.error(error); });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const content = announcementEditor ? announcementEditor.getData() : document.querySelector('#announcementContent').value;
            const msgDiv = document.getElementById('announcementMessage');

            if (!content.trim()) {
                msgDiv.innerHTML = '<div class="alert alert-warning">İçerik boş olamaz.</div>';
                return;
            }

            const data = {
                Baslik: document.getElementById('announcementTitle').value,
                Icerik: content,
                HedefBolum: document.getElementById('selectBolum').value
            };

            const res = await fetchApi('/api/admin/announcements/send', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            if (res.success) {
                msgDiv.innerHTML = '<div class="alert alert-success">Duyuru gönderildi.</div>';
                form.reset();
                if (announcementEditor) announcementEditor.setData('');
            } else {
                msgDiv.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
            }
        });
    }

    // Profil Şifre Değişimi
    function setupProfileListeners() {
        const form = document.getElementById('changePasswordForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const p1 = document.getElementById('newPassword').value;
                const p2 = document.getElementById('confirmNewPassword').value;
                if (p1 !== p2) return alert('Şifreler uyuşmuyor.');

                const res = await fetchApi('/api/profiles/change-password', {
                    method: 'POST',
                    body: JSON.stringify({
                        oldPassword: document.getElementById('currentPassword').value,
                        newPassword: p1
                    })
                });
                if (res.success) {
                    alert('Şifreniz güncellendi.');
                    form.reset();
                } else {
                    alert(res.message);
                }
            });
        }
    }

    // Öğrenci Şifre Sıfırlama
    function setupChangeStudentPassword() {
        const form = document.querySelector('form[action="/api/admin/change-student-password"]');
        // Eğer form selector ile bulunamazsa ID verip oradan çekmek daha sağlıklı olabilir
        // Mevcut yapıda formun action attribute'una göre yakalıyoruz:
        const forms = document.querySelectorAll('form');
        let targetForm = null;
        forms.forEach(f => {
            if(f.getAttribute('action') && f.getAttribute('action').includes('change-student-password')) {
                targetForm = f;
            }
        });

        if (targetForm) {
            targetForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                let msgContainer = document.querySelector('.card-body .alert');
                if (!msgContainer) {
                    msgContainer = document.createElement('div');
                    targetForm.before(msgContainer);
                }

                const data = {
                    OgrenciNo: targetForm.querySelector('input[name="OgrenciNo"]').value,
                    NewPassword: targetForm.querySelector('input[name="NewPassword"]').value
                };

                const res = await fetchApi('/api/admin/change-student-password', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msgContainer.className = 'alert alert-success';
                    msgContainer.textContent = res.message;
                    targetForm.reset();
                } else {
                    msgContainer.className = 'alert alert-danger';
                    msgContainer.textContent = res.message || 'İşlem başarısız.';
                }
            });
        }
    }

    // Öğretmenlere Duyuru
    function setupSendAnnouncementTeachers() {
        const forms = document.querySelectorAll('form');
        let targetForm = null;
        forms.forEach(f => {
            if(f.getAttribute('action') && f.getAttribute('action').includes('send-to-teachers')) {
                targetForm = f;
            }
        });

        if (targetForm) {
            targetForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                let msgContainer = document.querySelector('.card-body .alert');
                if (!msgContainer) {
                    msgContainer = document.createElement('div');
                    targetForm.before(msgContainer);
                }

                const data = {
                    Baslik: targetForm.querySelector('input[name="Baslik"]').value,
                    Icerik: targetForm.querySelector('textarea[name="Icerik"]').value
                };

                const res = await fetchApi('/api/admin/announcements/send-to-teachers', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msgContainer.className = 'alert alert-success';
                    msgContainer.textContent = res.message;
                    targetForm.reset();
                } else {
                    msgContainer.className = 'alert alert-danger';
                    msgContainer.textContent = res.message || 'Hata oluştu.';
                }
            });
        }
    }

    // --- GLOBAL TANIMLAMALAR (Dışarıdan erişim için) ---
    window.loadModule = loadModule;
    window.fillRandomPassword = function (id) {
        document.getElementById(id).value = Math.random().toString(36).slice(-8);
    };

    // Menü Linklerini Bağla
    document.querySelectorAll('.nav-link[data-module]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const mod = link.getAttribute('data-module');
            loadModule(mod);
        });
    });

    // Sayfa ilk açıldığında Kullanıcı Listesini Yükle
    loadModule('user_list');
});