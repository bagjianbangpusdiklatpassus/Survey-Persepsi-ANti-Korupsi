// ==========================================
// KONFIGURASI SUPABASE & ADMIN (SPAK)
// ==========================================
const SUPABASE_URL = 'https://tuegabmbuihfbgesprng.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_louxiS-E_NW7Ms3xe2Jnew_HNKdyP7w';
const ADMIN_PASSWORD = 'admin'; // Ganti password admin sesuai kebutuhan

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 6 Unsur SPAK (Sesuai Pedoman KemenPAN-RB & TNI AD)
const QUESTIONS = [
    {
        key: 'q1',
        unsur: 'Diskriminasi Pelayanan',
        text: 'Tidak adanya perlakuan diskriminatif atau istimewa dalam pelayanan kepada pengguna layanan (Organik/Siswa/ASN/Umum).'
    },
    {
        key: 'q2',
        unsur: 'Kecurangan Pelayanan',
        text: 'Tidak adanya kecurangan, manipulasi, atau pelayanan di luar prosedur/aturan resmi yang telah ditetapkan.'
    },
    {
        key: 'q3',
        unsur: 'Penerimaan Imbalan',
        text: 'Petugas pelayanan tidak meminta maupun menerima imbalan uang, barang, atau fasilitas apa pun di luar ketentuan.'
    },
    {
        key: 'q4',
        unsur: 'Pungutan Liar (Pungli)',
        text: 'Tidak adanya pungutan liar atau biaya tambahan tidak resmi dalam proses pengurusan pelayanan.'
    },
    {
        key: 'q5',
        unsur: 'Percaloan / Perantara',
        text: 'Tidak adanya praktik percaloan atau keterlibatan perantara tidak resmi dalam mendapatkan pelayanan.'
    },
    {
        key: 'q6',
        unsur: 'Transparansi & Keadilan',
        text: 'Kejelasan informasi prosedur serta kesetaraan hak dan akses pelayanan bagi seluruh pihak tanpa memandang pangkat/status.'
    }
];

const OPTIONS = [
    { letter: 'A', val: 1, label: 'Sangat Tidak Setuju' },
    { letter: 'B', val: 2, label: 'Tidak Setuju' },
    { letter: 'C', val: 3, label: 'Cukup Setuju' },
    { letter: 'D', val: 4, label: 'Setuju' },
    { letter: 'E', val: 5, label: 'Sangat Setuju' }
];

let cachedData = [];

// Render Pertanyaan Survei
function renderQuestions() {
    const container = document.getElementById('questions-container');
    if (!container) return;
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
document.getElementById('tab-survey')?.addEventListener('click', () => {
    document.getElementById('survey-section')?.classList.remove('hidden');
    document.getElementById('admin-section')?.classList.add('hidden');
    document.getElementById('tab-survey')?.classList.add('active');
    document.getElementById('tab-admin')?.classList.remove('active');
});

document.getElementById('tab-admin')?.addEventListener('click', () => {
    document.getElementById('admin-section')?.classList.remove('hidden');
    document.getElementById('survey-section')?.classList.add('hidden');
    document.getElementById('tab-admin')?.classList.add('active');
    document.getElementById('tab-survey')?.classList.remove('active');
});

// Kirim Survei ke Supabase (tabel: spak_responses)
const formEl = document.getElementById('spak-form') || document.getElementById('spkp-form');
formEl?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    const status = document.getElementById('form-status');
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Mengirim data...';
    }
    if (status) status.textContent = '';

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

    const { error } = await db.from('spak_responses').insert([payload]);

    if (error) {
        if (status) {
            status.style.color = '#dc2626';
            status.textContent = 'Gagal mengirim: ' + error.message;
        }
    } else {
        if (status) {
            status.style.color = '#16a34a';
            status.textContent = 'Terima kasih! Jawaban survei SPAK Anda berhasil tersimpan.';
        }
        e.target.reset();
    }
    if (btn) {
        btn.disabled = false;
        btn.textContent = 'Kirim Jawaban Survei';
    }
});

// Login Admin
document.getElementById('login-btn')?.addEventListener('click', () => {
    const pin = document.getElementById('admin-pin').value;
    if (pin === ADMIN_PASSWORD) {
        document.getElementById('admin-login-box')?.classList.add('hidden');
        document.getElementById('admin-dashboard')?.classList.remove('hidden');
        const errEl = document.getElementById('login-error');
        if (errEl) errEl.textContent = '';
        loadAdminRecap();
    } else {
        const errEl = document.getElementById('login-error');
        if (errEl) errEl.textContent = 'Password salah!';
    }
});

document.getElementById('logout-btn')?.addEventListener('click', () => {
    document.getElementById('admin-login-box')?.classList.remove('hidden');
    document.getElementById('admin-dashboard')?.classList.add('hidden');
    const pinEl = document.getElementById('admin-pin');
    if (pinEl) pinEl.value = '';
});

document.getElementById('refresh-btn')?.addEventListener('click', loadAdminRecap);

// Hitung Mutu Integritas (Konversi 100)
function getMutu(nilai100) {
    if (nilai100 >= 88.31) return 'A (Sangat Baik)';
    if (nilai100 >= 76.61) return 'B (Baik)';
    if (nilai100 >= 65.00) return 'C (Kurang Baik)';
    return 'D (Tidak Baik)';
}

// Muat & Hitung Rekapitulasi Admin
async function loadAdminRecap() {
    const syncEl = document.getElementById('sync-status');
    if (syncEl) syncEl.textContent = 'Memuat data dari Supabase...';
    const { data, error } = await db.from('spak_responses').select('*').order('created_at', { ascending: false });

    if (error) {
        if (syncEl) syncEl.textContent = 'Gagal memuat data: ' + error.message;
        return;
    }

    cachedData = data || [];
    const total = cachedData.length;
    document.getElementById('kpi-total').textContent = total;
    if (syncEl) syncEl.textContent = `Terakhir diperbarui: ${new Date().toLocaleTimeString('id-ID')}`;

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
        const conv100 = avg * 20;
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
    const overallIPK = overallAvg5 * 20;

    document.getElementById('kpi-avg5').textContent = overallAvg5.toFixed(2);
    document.getElementById('kpi-ipk').textContent = overallIPK.toFixed(2);
    document.getElementById('kpi-mutu').textContent = total > 0 ? getMutu(overallIPK) : '-';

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

// Helper escape CSV
function csvCell(value, delimiter = ';') {
    const str = String(value ?? '')
        .replace(/\r\n|\r|\n/g, ' ')
        .trim();
    const needsQuote = str.includes(delimiter) || str.includes('"') || str.includes('\n');
    const escaped = str.replace(/"/g, '""');
    return needsQuote ? `"${escaped}"` : escaped;
}

function formatTanggalId(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Export ke CSV (UTF-8 BOM + delimiter ';')
document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    if (!cachedData.length) return alert('Belum ada data untuk diexport.');

    const delimiter = ';';
    const headers = [
        'No', 'Waktu', 'Nama', 'Pendidikan', 'Usia', 'No HP', 'Kategori',
        'Q1 (Diskriminasi)', 'Q2 (Kecurangan)', 'Q3 (Imbalan)',
        'Q4 (Pungli)', 'Q5 (Percaloan)', 'Q6 (Transparansi)',
        'Rata-rata', 'Kritik & Saran'
    ];

    const lines = [`sep=${delimiter}`];
    lines.push(headers.map(h => csvCell(h, delimiter)).join(delimiter));

    cachedData.forEach((r, i) => {
        const scores = [r.q1, r.q2, r.q3, r.q4, r.q5, r.q6].map(n => Number(n) || 0);
        const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2);
        const hpFormula = r.no_hp ? `="${String(r.no_hp).replace(/"/g, '')}"` : '';

        const row = [
            i + 1, formatTanggalId(r.created_at), r.nama, r.pendidikan, r.usia,
            hpFormula, r.kategori, ...scores, avg, r.kritik_saran || ''
        ];

        lines.push(row.map((cell, idx) => (idx === 5 ? cell : csvCell(cell, delimiter))).join(delimiter));
    });

    const csvContent = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_SPAK_Pusdiklatpassus_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
});

renderQuestions();
