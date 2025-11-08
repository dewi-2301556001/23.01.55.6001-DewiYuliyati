document.addEventListener('DOMContentLoaded', checkAuthAndLoadUser);
document.getElementById('logout-btn').addEventListener('click', handleLogout);

function checkAuthAndLoadUser() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const username = sessionStorage.getItem('username') || 'Pengguna'; // Anda perlu menyimpan username saat login
    
    // Pengecekan keamanan sederhana: Jika tidak ada status login, kembalikan ke halaman login
    if (isLoggedIn !== 'true') {
        alert('Anda belum login. Silakan login terlebih dahulu.');
        window.location.href = 'index.html';
        return;
    }
    
    // Tampilkan pesan selamat datang
    document.getElementById('welcome-message').textContent = `Selamat Datang, ${username}!`;
    
    // Catatan: Di sini, Anda dapat menambahkan logika untuk MENYEMBUNYIKAN
    // modul tertentu (misalnya, Manajemen Pengguna) berdasarkan userRole jika diperlukan.
}

function handleLogout() {
    // Hapus semua status login
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('username'); // Bersihkan semua data sesi
    
    alert('Anda telah logout.');
    // Arahkan kembali ke halaman login
    window.location.href = 'index.html';
}

// Catatan: Anda perlu memastikan endpoint autentikasi (auth.php)
// mengirimkan data username dan role_name saat login berhasil agar script ini berfungsi optimal.