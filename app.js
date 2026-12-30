// ==========================================
// KONFIGURASI SUPABASE & ADMIN
// ==========================================
const SUPABASE_URL = 'https://tuegabmbuihfbgesprng.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_louxiS-E_NW7Ms3xe2Jnew_HNKdyP7w';
const ADMIN_PASSWORD = 'admin'; // Ganti password admin sesuai kebutuhan

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 8 Unsur SPKP (Sesuai Pedoman KemenPAN-RB & TNI AD)
const QUESTIONS = [
    { key: 'q1', unsur: 'Persyaratan', text: 'Kesesuaian persyaratan pelayanan yang diinformasikan dengan pelaksanaan di lapangan.' },
    { key: 'q2', unsur: 'Sistem, Mekanisme & Prosedur', text: 'Kemudahan dan kejelasan tahapan/alur prosedur pelayanan yang diberikan.' },
    { key: 'q3', unsur: 'Waktu Penyelesaian', text: 'Kecepatan dan ketepatan waktu dalam penyelesaian pelayanan.' },
    { key: 'q4', unsur: 'Biaya / Tarif', text: 'Kewajaran atau kejelasan biaya/tarif (gratis sesuai ketentuan yang berlaku).' },
    { key: 'q5', unsur: 'Produk Spesifikasi Jenis Pelayanan', text: 'Kesesuaian hasil/produk pelayanan dengan standar yang telah ditetapkan.' },
    { key: 'q6', unsur: 'Kompetensi Pelaksana', text: 'Kemampuan dan keterampilan petugas/pelaksana dalam memberikan pelayanan.' },
    { key: 'q7', unsur: 'Perilaku Pelaksana', text: 'Kesopanan, keramahan, dan sikap profesional petugas selama melayani.' },
    { key: 'q8', unsur: 'Penanganan Pengaduan, Saran & Masukan', text: 'Ketersediaan dan kualitas tindak lanjut sarana pengaduan, saran, dan masukan.' }
];

const OPTIONS = [
    { letter: 'A', val: 1, label: 'Sangat Tidak Baik' },
    { letter: 'B', val: 2, label: 'Tidak Baik' },
    { letter: 'C', val: 3, label: 'Cukup' },
    { letter: 'D', val: 4, label: 'Baik' },
    { letter: 'E', val: 5, label: 'Sangat Baik' }
];

let cachedData = [];

// Render Pertanyaan Survei
function renderQuestions() {
    const container = document.getElementById('questions-container');
    container.innerHTML = QUESTIONS.map((q, idx) => `
        <div class="question-item">
            <div class="question-title">${idx + 1}. [${q.unsur}] ${q.text}</div>
            <div class="options-row">
                ${OPTIONS.map(opt => `
                    <label class="opt-label">
                        <input type="radio" name="${q.key}" value="${opt.val}" required>
                        <div class="opt-box">
                            <strong>${opt.letter}</strong>
                            <span>${opt.label}</span>
                        </div>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Navigasi Tab
document.getElementById('tab-survey').addEventListener('click', () => {
    document.getElementById('survey-section').classList.remove('hidden');
    document.getElementById('admin-section').classList.add('hidden');
    document.getElementById('tab-survey').classList.add('active');
    document.getElementById('tab-admin').classList.remove('active');
});

document.getElementById('tab-admin').addEventListener('click', () => {
    document.getElementById('admin-section').classList.remove('hidden');
    document.getElementById('survey-section').classList.add('hidden');
    document.getElementById('tab-admin').classList.add('active');
    document.getElementById('tab-survey').classList.remove('active');
});

// Kirim Survei ke Supabase
document.getElementById('spkp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    const status = document.getElementById('form-status');
    btn.disabled = true;
    btn.textContent = 'Mengirim data...';
    status.textContent = '';

    const payload = {
        nama: document.getElementById('nama').value.trim(),
        pendidikan: document.getElementById('pendidikan').value,
        usia: parseInt(document.getElementById('usia').value, 10),
        no_hp: document.getElementById('no_hp').value.trim(),
        kategori: document.querySelector('input[name="kategori"]:checked').value,
        kritik_saran: document.getElementById('kritik_saran').value.trim()
    };

    QUESTIONS.forEach(q => {
        payload[q.key] = parseInt(document.querySelector(`input[name="${q.key}"]:checked`).value, 10);
    });

    const { error } = await db.from('spkp_responses').insert([payload]);

    if (error) {
        status.style.color = '#dc2626';
        status.textContent = 'Gagal mengirim: ' + error.message;
    } else {
        status.style.color = '#16a34a';
        status.textContent = 'Terima kasih! Jawaban survei Anda berhasil tersimpan.';
        e.target.reset();
    }
    btn.disabled = false;
    btn.textContent = 'Kirim Jawaban Survei';
});

// Login Admin
document.getElementById('login-btn').addEventListener('click', () => {
    const pin = document.getElementById('admin-pin').value;
    if (pin === ADMIN_PASSWORD) {
        document.getElementById('admin-login-box').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        document.getElementById('login-error').textContent = '';
        loadAdminRecap();
    } else {
        document.getElementById('login-error').textContent = 'Password salah!';
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    document.getElementById('admin-login-box').classList.remove('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
    document.getElementById('admin-pin').value = '';
});

document.getElementById('refresh-btn').addEventListener('click', loadAdminRecap);

// Hitung Mutu Pelayanan (Konversi 100)
function getMutu(nilai100) {
    if (nilai100 >= 88.31) return 'A (Sangat Baik)';
    if (nilai100 >= 76.61) return 'B (Baik)';
    if (nilai100 >= 65.00) return 'C (Kurang Baik)';
    return 'D (Tidak Baik)';
}

// Muat & Hitung Rekapitulasi Admin
async function loadAdminRecap() {
    document.getElementById('sync-status').textContent = 'Memuat data dari Supabase...';
    const { data, error } = await db.from('spkp_responses').select('*').order('created_at', { ascending: false });

    if (error) {
        document.getElementById('sync-status').textContent = 'Gagal memuat data: ' + error.message;
        return;
    }

    cachedData = data || [];
    const total = cachedData.length;
    document.getElementById('kpi-total').textContent = total;
    document.getElementById('sync-status').textContent = `Terakhir diperbarui: ${new Date().toLocaleTimeString('id-ID')}`;

    const tbody = document.getElementById('rekap-tbody');
    tbody.innerHTML = '';

    let totalAvgAll = 0;

    QUESTIONS.forEach((q, idx) => {
        const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let sum = 0;

        cachedData.forEach(row => {
            const val = row[q.key];
            if (counts[val] !== undefined) counts[val]++;
            sum += val || 0;
        });

        const avg = total > 0 ? sum / total : 0;
        const conv100 = avg * 20; // Skala 1-5 dikonversi ke 100
        totalAvgAll += avg;

        tbody.innerHTML += `
            <tr>
                <td>${idx + 1}</td>
                <td>${q.unsur}</td>
                <td>${counts[1]}</td>
                <td>${counts[2]}</td>
                <td>${counts[3]}</td>
                <td>${counts[4]}</td>
                <td>${counts[5]}</td>
                <td><b>${avg.toFixed(2)}</b></td>
                <td><b>${conv100.toFixed(2)}</b></td>
            </tr>
        `;
    });

    const overallAvg5 = total > 0 ? totalAvgAll / QUESTIONS.length : 0;
    const overallIKP = overallAvg5 * 20;

    document.getElementById('kpi-avg5').textContent = overallAvg5.toFixed(2);
    document.getElementById('kpi-ikp').textContent = overallIKP.toFixed(2);
    document.getElementById('kpi-mutu').textContent = total > 0 ? getMutu(overallIKP) : '-';

    // Rekap per Kategori
    const katCounts = { Organik: 0, Siswa: 0, ASN: 0, Umum: 0 };
    cachedData.forEach(row => {
        if (katCounts[row.kategori] !== undefined) katCounts[row.kategori]++;
    });

    document.getElementById('kategori-summary').innerHTML = Object.entries(katCounts).map(([k, v]) => `
        <div class="kpi-card">
            <span class="kpi-label">${k}</span>
            <span class="kpi-value">${v}</span>
        </div>
    `).join('');
}

// Export ke CSV
document.getElementById('export-csv-btn').addEventListener('click', () => {
    if (!cachedData.length) return alert('Belum ada data untuk diexport.');
    const headers = ['Waktu', 'Nama', 'Pendidikan', 'Usia', 'No HP', 'Kategori', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Kritik & Saran'];
    const rows = cachedData.map(r => [
        r.created_at, `"${r.nama}"`, r.pendidikan, r.usia, `'${r.no_hp}`, r.kategori,
        r.q1, r.q2, r.q3, r.q4, r.q5, r.q6, r.q7, r.q8, `"${(r.kritik_saran || '').replace(/"/g, '""')}"`
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_SPKP_Pusdiklatpassus_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
});

renderQuestions();