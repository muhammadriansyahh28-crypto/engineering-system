// Modal konfirmasi & notifikasi (dari notif-modal.php)
(function() {
    const overlay   = document.getElementById('mantisModalOverlay');
    const iconBox   = document.getElementById('mantisModalIcon');
    const titleEl   = document.getElementById('mantisModalTitle');
    const textEl    = document.getElementById('mantisModalText');
    const btnCancel = document.getElementById('mantisBtnCancel');
    const btnOk     = document.getElementById('mantisBtnOk');

    let targetAction = null;

    function tutupModal() {
        overlay.classList.remove('active');
        targetAction = null;
    }

    // Fungsi global untuk menampilkan modal konfirmasi di tengah layar
    window.tampilKonfirmasiMantis = function(pesan, callback, opsi = {}) {
        const isDanger = (opsi.tipe || 'danger') === 'danger';
        iconBox.className = 'mantis-modal-icon ' + (isDanger ? 'mantis-icon-danger' : 'mantis-icon-info');
        iconBox.innerHTML = isDanger ? '<i class="fa-solid fa-triangle-exclamation"></i>' : '<i class="fa-solid fa-circle-question"></i>';

        titleEl.textContent = opsi.judul || (isDanger ? 'Konfirmasi Penghapusan' : 'Konfirmasi Tindakan');
        textEl.textContent  = pesan || 'Apakah Anda yakin ingin melanjutkan?';

        btnCancel.style.display = 'inline-flex';
        btnOk.className = 'mantis-btn ' + (isDanger ? 'mantis-btn-confirm-danger' : 'mantis-btn-confirm-primary');
        btnOk.innerHTML = isDanger ? '<i class="fa-solid fa-trash-can"></i> Ya, Hapus' : '<i class="fa-solid fa-check"></i> Ya, Lanjutkan';

        targetAction = callback;
        overlay.classList.add('active');
    };

    // Fungsi global untuk notifikasi info / sukses di tengah layar
    window.tampilNotifMantis = function(judul, pesan, tipe = 'success') {
        const cls = tipe === 'danger' ? 'mantis-icon-danger' : (tipe === 'info' ? 'mantis-icon-info' : 'mantis-icon-success');
        const ico = tipe === 'danger' ? 'fa-circle-xmark' : (tipe === 'info' ? 'fa-circle-info' : 'fa-circle-check');
        iconBox.className = 'mantis-modal-icon ' + cls;
        iconBox.innerHTML = '<i class="fa-solid ' + ico + '"></i>';

        titleEl.textContent = judul;
        textEl.textContent  = pesan;

        btnCancel.style.display = 'none';
        btnOk.className = 'mantis-btn mantis-btn-confirm-primary';
        btnOk.innerHTML = '<i class="fa-solid fa-check"></i> Mengerti';

        targetAction = null;
        overlay.classList.add('active');
    };

    // Kirim aksi berbahaya (hapus / nonaktifkan) sebagai POST, bukan sekadar membuka link
    window.kirimAksiPost = function(url) {
        const f = document.createElement('form');
        f.method = 'POST';
        f.action = url;
        f.style.display = 'none';
        const inp = document.createElement('input');
        inp.type = 'hidden';
        inp.name = 'konfirmasi_hapus';
        inp.value = '1';
        f.appendChild(inp);
        document.body.appendChild(f);
        f.submit();
    };

    btnCancel.addEventListener('click', tutupModal);
    btnOk.addEventListener('click', function() {
        const fn = targetAction;
        tutupModal();
        if (typeof fn === 'function') fn();
    });

    // Tutup jika klik area gelap di luar kotak modal atau tekan tombol ESC
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) tutupModal();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) tutupModal();
    });

    // Otomatis ganti semua atribut onclick="return confirm('...')" di seluruh tombol halaman
    document.addEventListener('DOMContentLoaded', function() {
        document.querySelectorAll('[onclick*="confirm("]').forEach(function(el) {
            const rawAttr = el.getAttribute('onclick') || '';
            const match = rawAttr.match(/confirm\((['"`])(.*?)\1\)/);
            const pesanKonfirmasi = match ? match[2] : 'Apakah Anda yakin ingin menghapus data ini?';

            el.removeAttribute('onclick');
            el.addEventListener('click', function(e) {
                e.preventDefault();
                if (el.tagName === 'A' && el.href) {
                    const tujuanUrl = el.href;
                    window.tampilKonfirmasiMantis(pesanKonfirmasi, function() {
                        window.kirimAksiPost(tujuanUrl);
                    });
                } else if (el.form) {
                    const formTarget = el.form;
                    window.tampilKonfirmasiMantis(pesanKonfirmasi, function() {
                        formTarget.submit();
                    });
                }
            });
        });

        // Jika ada alert inline sukses di halaman, otomatis tampilkan juga sebagai modal rapi di tengah
        const alertSukses = document.querySelector('.alert-success, [data-notif-sukses]');
        if (alertSukses && alertSukses.textContent.trim() !== '') {
            window.tampilNotifMantis('Berhasil', alertSukses.textContent.trim(), 'success');
        }
    });
})();
