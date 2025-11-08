const USER_API_URL = 'http://localhost/simple-crud-app/backend/api/user.php'; 
const ROLE_API_URL = 'http://localhost/simple-crud-app/backend/api/role.php'; // API untuk Role (Wajib dibuat!)
const form = document.getElementById('user-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const passwordInput = document.getElementById('password');
const passwordNote = document.getElementById('password-note');
const roleSelect = document.getElementById('role_id');
const messageDiv = document.getElementById('message');

let userId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Ambil data Role terlebih dahulu untuk mengisi dropdown
    fetchRoles();

    // 2. Cek mode (Create atau Edit)
    const urlParams = new URLSearchParams(window.location.search);
    userId = urlParams.get('id');

    if (userId) {
        // Mode Edit
        formTitle.textContent = 'Edit Pengguna';
        submitBtn.textContent = 'Update Pengguna';
        passwordInput.required = false; // Password tidak wajib diisi saat Edit
        passwordNote.textContent = 'Kosongkan jika tidak ingin mengubah password.';
        fetchUserData(userId);
    } else {
        // Mode Create
        passwordInput.required = true; // Password wajib diisi saat Create
    }
});

// Fungsi untuk mengisi dropdown Role
function fetchRoles() {
    fetch(ROLE_API_URL)
        .then(response => response.json())
        .then(roles => {
            roles.forEach(role => {
                const option = document.createElement('option');
                option.value = role.id;
                // Asumsi role.php mengembalikan kolom role_name
                option.textContent = role.role_name; 
                roleSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Gagal memuat roles:', error);
            displayMessage('Gagal memuat daftar Role. Pastikan role.php sudah dibuat.', 'alert-danger');
        });
}

// Fungsi untuk mengambil data pengguna spesifik (hanya untuk mode EDIT)
function fetchUserData(id) {
    fetch(`${USER_API_URL}?id=${id}`) 
        .then(response => {
             if (response.status === 404) throw new Error('Pengguna tidak ditemukan.');
             return response.json();
        })
        .then(data => {
            document.getElementById('username').value = data.username;
            // Pilih Role yang sesuai (penting dilakukan setelah fetchRoles selesai)
            document.getElementById('role_id').value = data.role_id;
        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage(`Gagal memuat data pengguna: ${error.message}`, 'alert-danger');
        });
}

// Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const userData = Object.fromEntries(formData.entries());
    
    // Hapus password dari data jika mode Edit DAN password kosong
    if (userId && userData.password === '') {
        delete userData.password;
    }

    const method = userId ? 'PUT' : 'POST';
    const url = userId ? `${USER_API_URL}?id=${userId}` : USER_API_URL; 

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            setTimeout(() => {
                window.location.href = 'user-list.html'; 
            }, 1500);
        } else {
            displayMessage('Operasi gagal. Cek konsol.', 'alert-danger');
        }
    })
    .catch(error => {
        console.error('Error saat submit:', error);
        displayMessage('Terjadi kesalahan koneksi atau server.', 'alert-danger');
    });
});

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}