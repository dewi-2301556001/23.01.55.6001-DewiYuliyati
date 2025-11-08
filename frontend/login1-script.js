document.addEventListener('DOMContentLoaded', checkAuthentication);

function checkAuthentication() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
        // Jika sudah login, arahkan ke menu utama
        console.log("Status: Logged In. Redirecting to menu-utama.html");
        window.location.href = 'menu-utama.html';
    } else {
        // Jika belum login, arahkan ke halaman login
        console.log("Status: Not Logged In. Redirecting to login.html");
        window.location.href = 'login.html';
    }
}

// Catatan: Anda perlu menambahkan pengecekan keamanan
// (seperti yang ada di menu-utama-script.js) di setiap halaman 
// CRUD (misalnya, product-list.html) untuk mencegah akses langsung 
// melalui URL tanpa login.