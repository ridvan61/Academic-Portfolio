
document.addEventListener('DOMContentLoaded', () => {
    const contentArea = document.getElementById('content');
    const navLinks = document.querySelectorAll('.nav-link[data-module]');

    // 1. TOKEN KONTROLÜ
    const token = sessionStorage.getItem('jwtToken') || sessionStorage.getItem('token');
    if (!token) {
        window.location.href = '/Views/index.html'; // Token yoksa login'e at
        return;
    }

    // --- API İSTEK FONKSİYONU (Hem HTML hem JSON destekler) ---
    async function fetchApi(endpoint, options = {}) {
        const defaultHeaders = {
            'Authorization': `Bearer ${token}`
        };

        // Eğer FormData gönderiyorsak (Excel gibi) Content-Type header'ını tarayıcı otomatik ayarlar, elle ekleme.
        // Eğer JSON gönderiyorsak Content-Type ekle.
        if (!(options.body instanceof FormData) && !options.headers?.['Content-Type']) {
            defaultHeaders['Content-Type'] = 'application/json';
        }

        options.headers = { ...defaultHeaders, ...options.headers };

        try {
            const response = await fetch(endpoint, options);

            // Yetki Hatası (Token süresi dolmuş vb.)
            if (response.status === 401 || response.status === 403) {
                alert("Oturum süreniz doldu, lütfen tekrar giriş yapın.");
                sessionStorage.clear();
                window.location.href = '/Views/index.html';
                return null;
            }

            const contentType = response.headers.get("content-type");

            // A) Sunucu EJS render edip HTML döndürdüyse (Sayfa Yüklemeleri)
            if (contentType && contentType.includes("text/html")) {
                return { type: 'html', content: await response.text() };
            }

            // B) Sunucu JSON döndürdüyse (Kayıt işlemleri)
            const data = await response.json();
            return { type: 'json', ...data };

        } catch (error) {
            console.error('Fetch Hatası:', error);
            return { type: 'error', message: 'Sunucu ile iletişim kurulamadı.' };
        }
    }

    // --- MENÜ YÖNETİMİ ---
    const initialModule = 'student_register';
    loadModule(initialModule); // Sayfa açılınca varsayılanı yükle

    // Aktif link işaretleme
    const initialLink = document.querySelector(`.nav-link[data-module="${initialModule}"]`);
    if (initialLink) initialLink.classList.add('active');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const moduleName = e.currentTarget.getAttribute('data-module');

            navLinks.forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');

            loadModule(moduleName);
        });
    });

    // --- MODÜL YÜKLEME (Sayfa Getirme) ---
    async function loadModule(moduleName) {
        contentArea.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div><p>Veriler Yükleniyor...</p></div>';

        // Backend Router'daki adreslerle eşleşen harita
        // Not: Controller render ettiği için bu adresler bize dolu HTML döndürecek.
        const routeMap = {
            'student_register': '/api/teacher/student_register',
            'students': '/api/teacher/students',
            'grades': '/api/teacher/grades',
            'courses': '/api/teacher/courses',
            'assign_courses': '/api/teacher/assign_courses',
            'homework': '/api/teacher/homework',
            'HomeworkList': '/api/teacher/HomeworkList',
            'announcements': '/api/teacher/announcements',
            'send_announcement': '/api/teacher/send_announcement',
            'profile': '/api/teacher/profile'
        };

        const url = routeMap[moduleName];

        if (url) {
            const result = await fetchApi(url);

            if (result && result.type === 'html') {
                // EJS'den gelen dolu HTML'i sayfaya bas
                contentArea.innerHTML = result.content;
                // Sayfa yüklendikten sonra form listener'larını aktifleştir
                initListeners(moduleName);
            } else {
                contentArea.innerHTML = `<div class="alert alert-danger">Sayfa yüklenemedi. ${result?.message || ''}</div>`;
            }
        }
    }

    // --- SAYFA ÖZEL İŞLEMLERİ (LISTENERS) ---
    function initListeners(moduleName) {
        switch (moduleName) {
            case 'student_register': setupStudentRegister(); break;
            case 'students': setupStudentSearch(); break;
            case 'grades': setupGrades(); break;
            case 'courses': setupCourses(); break;
            case 'assign_courses': setupAssignCourses(); break;
            case 'homework': setupHomework(); break;
            case  'HomeworkList': setupHomeworkList(); break;
            case 'send_announcement': setupSendAnnouncement(); break;
            case 'profile': setupProfile(); break;
        }
    }

    /* =========================================
       MODÜL FONKSİYONLARI
       ========================================= */

    // 1. ÖĞRENCİ KAYIT & EXCEL
    function setupStudentRegister() {
        // A) Tekli Kayıt Formu
        const form = document.getElementById('studentRegisterForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msgDiv = document.getElementById('registerMessage');
                msgDiv.innerHTML = '<span class="text-info">Kaydediliyor...</span>';

                const data = {
                    ad: document.getElementById('studentName').value,
                    soyad: document.getElementById('studentSurname').value,
                    OgrenciNo: document.getElementById('studentNo').value,
                    bolumID: document.getElementById('studentBolumID').value
                };

                const res = await fetchApi('/api/teacher/students/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msgDiv.innerHTML = '<div class="alert alert-success">Öğrenci başarıyla eklendi.</div>';
                    form.reset();
                } else {
                    msgDiv.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }

        // B) Rastgele Numara Butonu
        const genBtn = document.getElementById('generateStudentNumber');
        if (genBtn) {
            genBtn.addEventListener('click', () => {
                document.getElementById('studentNo').value = new Date().getFullYear() + Math.floor(Math.random() * 9000).toString();
            });
        }

        // C) Excel Dosya Seçimi (Önizleme Yazısı)
        const fileInput = document.getElementById('excelFileInput');
        const previewArea = document.getElementById('excelPreviewArea');
        if (fileInput) {
            fileInput.addEventListener('change', () => {
                if (fileInput.files.length > 0) {
                    previewArea.classList.remove('d-none');
                    document.getElementById('previewCount').innerText = "Dosya seçildi, yüklemeye hazır.";
                }
            });
        }

        // D) Excel Yükleme Butonu
        const excelBtn = document.getElementById('uploadExcelBtn');
        if (excelBtn) {
            excelBtn.addEventListener('click', async () => {
                const bulkMsg = document.getElementById('bulkMessage');

                if (!fileInput.files[0]) return alert("Lütfen bir Excel dosyası seçiniz.");

                bulkMsg.innerHTML = '<div class="alert alert-info">Excel işleniyor, lütfen bekleyin...</div>';

                const formData = new FormData();
                // Router'da upload.single('excelFile') dediğimiz için ismin 'excelFile' olması şart!
                formData.append('excelFile', fileInput.files[0]);

                const res = await fetchApi('/api/teacher/students/add-bulk', {
                    method: 'POST',
                    body: formData
                });

                if (res.success) {
                    let details = `Başarılı: ${res.summary.success}, Hata: ${res.summary.error}`;
                    if (res.errors && res.errors.length > 0) {
                        details += `<br><small class="text-danger">Hatalar:<br>${res.errors.join('<br>')}</small>`;
                    }
                    bulkMsg.innerHTML = `<div class="alert alert-success">${res.message}<br>${details}</div>`;
                    fileInput.value = ""; // Inputu temizle
                } else {
                    bulkMsg.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }
    }

    // 2. ÖĞRENCİ ARAMA (JSON Döner, Tabloyu JS Günceller)
    function setupStudentSearch() {
        const form = document.getElementById('studentSearchForm');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const tbody = document.getElementById('studentListBody');
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-info">Aranıyor...</td></tr>';

            const no = document.getElementById('studentSearchInput').value;
            const res = await fetchApi('/api/teacher/students/search', {
                method: 'POST',
                body: JSON.stringify({ OgrenciNo: no })
            });

            tbody.innerHTML = '';
            if (res.success && res.student) {
                const s = res.student;
                // Veritabanından gelen veriyi tabloya basıyoruz
                tbody.innerHTML = `
                <tr>
                    <td>${s.OgrenciNo}</td>
                    <td>${s.Ad} ${s.Soyad}</td>
                    <td>${s.BolumAdi}</td>
                </tr>`;
            } else {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-danger">Öğrenci bulunamadı.</td></tr>';
            }
        });
    }

    // 3. NOT GİRİŞİ
    function setupGrades() {
        const searchForm = document.getElementById('studentSearchForm');
        const gradeContainer = document.getElementById('gradeEntryContainer');
        const courseSelect = document.getElementById('selectCourse');

        // A) Öğrenci Bul
        if (searchForm) {
            searchForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const no = document.getElementById('searchStudentNo').value;
                const res = await fetchApi('/api/teacher/students/search', {
                    method: 'POST',
                    body: JSON.stringify({ OgrenciNo: no })
                });

                if (res.success) {
                    gradeContainer.style.display = 'block';
                    document.getElementById('selectedStudentInfo').innerText = `${res.student.Ad} ${res.student.Soyad}`;
                    document.getElementById('gradeStudentId').value = res.student.OgrenciNo;

                    // Not: Dersler selectbox'ı EJS ile dolu gelmediyse API ile çekmek gerekir.
                    // Eğer 'grades.ejs' render olurken dersleri göndermiyorsanız (assignedCourses), 
                    // burada ayrıca çekmeliyiz. Aşağıdaki fonksiyonu çağırıyoruz.
                    loadMyCourses(courseSelect);
                } else {
                    alert("Öğrenci bulunamadı.");
                    gradeContainer.style.display = 'none';
                }
            });
        }

        // B) Not Kaydet
        const gradeForm = document.getElementById('gradeEntryForm');
        if (gradeForm) {
            gradeForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msgDiv = document.getElementById('gradeMessage');

                const data = {
                    OgrenciNo: document.getElementById('searchStudentNo').value,
                    DersKodu: courseSelect.value,
                    Vize: document.getElementById('vize').value,
                    Final: document.getElementById('final').value
                };

                const res = await fetchApi('/api/teacher/add-grade', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msgDiv.innerHTML = `<div class="alert alert-success">${res.message}</div>`;
                } else {
                    msgDiv.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }
    }

    // JS dosyanın içindeki loadMyCourses fonksiyonunu bununla değiştir:

async function loadMyCourses(selectEl) {
    selectEl.innerHTML = '<option value="">Yükleniyor...</option>';

    try {
        const res = await fetchApi('/api/teacher/courses/list', {
            method: 'GET'
        });

        // --- BU SATIRI EKLE: Gelen cevabı tarayıcı konsolunda gör ---
        console.log("Backendden Gelen Ders Cevabı:", res); 
        // --------------------------------------------------------

        if (res.success && res.courses) {
            selectEl.innerHTML = '<option value="">Ders Seçiniz</option>';
            
            if (res.courses.length === 0) {
                selectEl.innerHTML += '<option value="" disabled>Size atanan ders yok</option>';
            }

            res.courses.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.DersKodu;
                opt.textContent = `${c.DersKodu} - ${c.DersAdi}`;
                selectEl.appendChild(opt);
            });
        } else {
            // Hata mesajını backend'den gelen mesajla değiştiriyoruz
            const hataMesaji = res.message || 'Dersler yüklenemedi';
            selectEl.innerHTML = `<option value="">Hata: ${hataMesaji}</option>`;
        }
    } catch (error) {
        console.error("Ders yükleme hatası:", error);
        selectEl.innerHTML = '<option value="">Bağlantı Hatası</option>';
    }
}

    // 4. DERS EKLEME
    function setupCourses() {
        const form = document.getElementById('addLessonForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = document.getElementById('lessonMessage');
                const data = {
                    dersKodu: document.getElementById('lessonCode').value,
                    dersAdi: document.getElementById('lessonName').value,
                    kredi: document.getElementById('lessonCredit').value
                };

                const res = await fetchApi('/api/teacher/courses/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msg.innerHTML = '<div class="alert alert-success">Ders kataloğa eklendi.</div>';
                    form.reset();
                    // Listeyi güncellemek için sayfayı yeniden yükle
                    setTimeout(() => loadModule('courses'), 1500);
                } else {
                    msg.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }
    }

    // 5. DERS ATAMA
    function setupAssignCourses() {
        const form = document.getElementById('assignCourseForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = document.getElementById('assignMessage');
                const data = { dersKodu: document.getElementById('selectAllCourses').value };

                const res = await fetchApi('/api/teacher/assign-course', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msg.innerHTML = '<div class="alert alert-success">Ders başarıyla atandı.</div>';
                    setTimeout(() => loadModule('assign_courses'), 1500);
                } else {
                    msg.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }
    }

    // 6. ÖDEV EKLEME
    function setupHomework() {
        const form = document.getElementById('homeworkForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = document.getElementById('homeworkMessage');
                const data = {
                    dersKodu: document.getElementById('homeworkCourse').value,
                    baslik: document.getElementById('homeworkTitle').value,
                    icerik: document.getElementById('homeworkContent').value,
                    teslimTarihi: document.getElementById('homeworkDueDate').value
                };

                const res = await fetchApi('/api/teacher/homework/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    msg.innerHTML = '<div class="alert alert-success">Ödev başarıyla eklendi.</div>';
                    form.reset();
                    setTimeout(() => loadModule('homework'), 1500);
                } else {
                    msg.innerHTML = `<div class="alert alert-danger">${res.message}</div>`;
                }
            });
        }
    }
// ÖDEV LİSTESİ VE EKLEME İŞLEMLERİ (HomeworkList Modülü)
function setupHomeworkList() {
    
    // --- A) Ödev Ekleme Formu Dinleyicisi ---
    const form = document.getElementById('addHomeworkForm');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const msgDiv = document.getElementById('homeworkMessage');
            const submitBtn = form.querySelector('button[type="submit"]');

            // Butonu pasife al (Çift tıklamayı önlemek için)
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Kaydediliyor...';

            // Form verilerini topla
            const data = {
                dersKodu: document.getElementById('selectCourse').value,
                baslik: document.getElementById('homeworkTitle').value,
                icerik: document.getElementById('homeworkContent').value,
                teslimTarihi: document.getElementById('homeworkDueDate').value
            };

            try {
                // API'ye POST isteği at
                const res = await fetchApi('/api/teacher/homework/add', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });

                if (res.success) {
                    // Başarılı Mesajı
                    msgDiv.innerHTML = '<div class="alert alert-success">Ödev başarıyla eklendi. Liste güncelleniyor...</div>';
                    form.reset();

                    // Modalı kapat (Eğer Bootstrap modal içindeyse)
                    const modalEl = document.getElementById('addHomeworkModal');
                    if (modalEl) {
                        const modalInstance = bootstrap.Modal.getInstance(modalEl);
                        if (modalInstance) {
                            setTimeout(() => modalInstance.hide(), 1000);
                        }
                    }

                    // Listeyi güncellemek için sayfayı (modülü) yeniden yükle
                    setTimeout(() => {
                        // Eğer Modal açıksa kapanmasını bekle, sonra yenile
                        loadModule('HomeworkList'); 
                        
                        // NOT: Eğer modal backdrop (siyah perde) takılı kalırsa manuel temizle:
                        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
                        document.body.classList.remove('modal-open');
                        document.body.style = '';
                    }, 1500);

                } else {
                    msgDiv.innerHTML = `<div class="alert alert-danger">${res.message || 'Hata oluştu.'}</div>`;
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Ödevi Kaydet';
                }
            } catch (error) {
                console.error(error);
                msgDiv.innerHTML = '<div class="alert alert-danger">Sunucu hatası oluştu.</div>';
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Ödevi Kaydet';
            }
        });
    }

    // --- B) (Opsiyonel) Listede Silme/Düzenleme Butonları Varsa ---
    // Eğer listedeki "Sil" butonlarına basılınca işlem yapılmasını istersen buraya ekleyebilirsin.
    // Şimdilik sadece listeleme ve ekleme yeterli.
}
    // 7. DUYURU GÖNDERME// BU DEĞİŞKENİ FONKSİYONUN DIŞINA (EN ÜSTE) YAZ
// Editör nesnesini burada tutacağız ki kaydettikten sonra içini temizleyebilelim.
let announcementEditor; 

function setupSendAnnouncement() {
    const form = document.getElementById('sendAnnouncementForm');
    
    // Eğer o an ekranda form yoksa (başka sayfadaysak) fonksiyonu durdur.
    if (!form) return;

    // 1. CKEDITOR KURULUMU (Önemli Kısım)
    // Eğer daha önce açılmış bir editör varsa önce onu yok et (Hata almamak için)
    if (announcementEditor) {
        announcementEditor.destroy().catch(error => console.error(error));
        announcementEditor = null;
    }

    // Editörü id="announcementContent" olan textarea üzerine kur
    ClassicEditor
        .create(document.querySelector('#announcementContent'), {
            // İstersen araç çubuğunu özelleştirebilirsin
            toolbar: [ 'heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', 'undo', 'redo' ],
            language: 'tr',
            placeholder: 'Duyuru içeriğini buraya yazınız...'
        })
        .then(editor => {
            announcementEditor = editor; // Editörü değişkene atadık
        })
        .catch(error => {
            console.error('CKEditor başlatılamadı:', error);
        });

    // 2. FORM GÖNDERME İŞLEMİ
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = document.getElementById('announcementMessage');
        
        // --- KRİTİK DEĞİŞİKLİK BURADA ---
        // Normal textarea.value yerine editörden veriyi alıyoruz
        const icerikVerisi = announcementEditor.getData();

        // Boş veri kontrolü
        if (!icerikVerisi.trim()) {
            msg.innerHTML = '<div class="alert alert-warning">Lütfen duyuru içeriği giriniz.</div>';
            return;
        }

        const data = {
            Baslik: document.getElementById('announcementTitle').value,
            Icerik: icerikVerisi, // CKEditor'dan gelen veri
            HedefBolum: document.getElementById('selectBolum').value
        };

        const res = await fetchApi('/api/teacher/send-announcement', {
            method: 'POST',
            body: JSON.stringify(data)
        });

        // Controller HTML render edip dönüyor olabilir (Senin orijinal kodun)
        if (res.type === 'html') {
            document.getElementById('content').innerHTML = res.content;
            initListeners('send_announcement');
        } 
        else if (res.success) {
            msg.innerHTML = '<div class="alert alert-success">Duyuru başarıyla gönderildi.</div>';
            form.reset(); // Formu temizle
            announcementEditor.setData(''); // Editörün içini de temizle
        } else {
            msg.innerHTML = `<div class="alert alert-danger">${res.message || 'Hata oluştu'}</div>`;
        }
    });
}

    // 8. PROFİL
    function setupProfile() {
        const form = document.getElementById('changePasswordForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = document.getElementById('passwordMessage');
                const p1 = document.getElementById('newPassword').value;
                const p2 = document.getElementById('confirmNewPassword').value;

                if (p1 !== p2) {
                    msg.innerHTML = '<div class="alert alert-danger">Şifreler eşleşmiyor.</div>';
                    return;
                }

                // Profil API rotası
                const res = await fetchApi('/api/profiles/change-password', { // API yolunuza göre düzenleyin
                    method: 'POST',
                    body: JSON.stringify({
                        oldPassword: document.getElementById('currentPassword').value,
                        newPassword: p1
                    })
                });

                if (res && res.success) {
                    msg.innerHTML = '<div class="alert alert-success">Şifre değiştirildi.</div>';
                    form.reset();
                } else {
                    msg.innerHTML = `<div class="alert alert-danger">${res?.message || 'Hata oluştu'}</div>`;
                }
            });
        }
    }
});