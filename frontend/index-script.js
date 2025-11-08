const LOGIN_API_URL = 'http://localhost/simple-crud-app/backend/api/auth.php'; // Ganti ke endpoint autentikasi Anda
const form = document.getElementById('login-form');
const messageDiv = document.getElementById('message');
const loginBtn = document.getElementById('login-btn');

form.addEventListener('submit', handleLogin);

async function handleLogin(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const credentials = Object.fromEntries(formData.entries());
    
    loginBtn.disabled = true;
    loginBtn.textContent = 'Memproses...';

    try {
        const response = await fetch(LOGIN_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            // Asumsi API mengembalikan status sukses dan mungkin token/ID pengguna
            displayMessage('Login berhasil! Mengarahkan...', 'alert-success');
            
            // Simpan status login (misalnya ID pengguna atau token)
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('userId', result.user_id); 
            sessionStorage.setItem('userRole', result.role_name); // Penting untuk otorisasi
            
            // Arahkan ke Menu Utama
            setTimeout(() => {
                window.location.href = 'menu-utama.html';
            }, 1000);

        } else {
            // Tangani kegagalan login
            const msg = result.message || 'Username atau password salah.';
            displayMessage(msg, 'alert-danger');
            loginBtn.disabled = false;
            loginBtn.textContent = 'Login';
        }

    } catch (error) {
        console.error('Error login:', error);
        displayMessage('Terjadi kesalahan koneksi ke server.', 'alert-danger');
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login';
    }
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger');
    messageDiv.classList.add(type);
}