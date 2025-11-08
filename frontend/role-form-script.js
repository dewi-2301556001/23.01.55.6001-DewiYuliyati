const API_URL = 'http://localhost/simple-crud-app/backend/api/role.php';
const form = document.getElementById('role-form');
const roleNameInput = document.getElementById('role_name');
const roleIdInput = document.getElementById('role_id');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let isEditMode = false;

document.addEventListener('DOMContentLoaded', initializeForm);

// Fungsi inisialisasi form (menentukan mode Buat atau Edit)
function initializeForm() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (id) {
        isEditMode = true;
        roleIdInput.value = id;
        formTitle.textContent = `Edit Role (ID: ${id})`;
        submitBtn.textContent = 'Update Role';
        fetchRoleData(id);
    } else {
        formTitle.textContent = 'Tambahkan Role Baru';
        submitBtn.textContent = 'Simpan Role';
        isEditMode = false;
    }
}

// Mengambil data role jika dalam mode Edit (READ Spesifik)
function fetchRoleData(id) {
    fetch(`${API_URL}?id=${id}`)
        .then(response => {
            if (response.status === 404) throw new Error('Role tidak ditemukan.');
            return response.json();
        })
        .then(data => {
            roleNameInput.value = data.role_name;
        })
        .catch(error => {
            console.error('Gagal memuat data role:', error);
            displayMessage(`Error: ${error.message}`, 'alert-danger');
            // Menonaktifkan form jika gagal memuat data
            form.querySelector('fieldset').disabled = true; 
        });
}

// Event listener untuk submit form
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const roleName = roleNameInput.value.trim();
    if (!roleName) {
        displayMessage('Nama role tidak boleh kosong.', 'alert-warning');
        return;
    }
    
    // Siapkan data
    const roleData = { role_name: roleName };
    const method = isEditMode ? 'PUT' : 'POST';
    const url = isEditMode ? `${API_URL}?id=${roleIdInput.value}` : API_URL;

    if (isEditMode) {
        roleData.id = roleIdInput.value; // Kirim ID bersama data PUT
    }

    submitBtn.disabled = true;
    submitBtn.textContent = isEditMode ? 'Mengupdate...' : 'Menyimpan...';

    // Kirim request ke API
    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roleData)
    })
    .then(response => {
        if (!response.ok) {
            // Tangani error seperti 400 (Bad Request) atau 500 (Server Error)
            return response.json().then(errorData => {
                throw new Error(errorData.message || `Gagal ${isEditMode ? 'mengupdate' : 'menyimpan'} role.`);
            });
        }
        return response.json();
    })
    .then(data => {
        displayMessage(`✅ Role berhasil ${isEditMode ? 'diupdate' : 'ditambahkan'}!`, 'alert-success');
        
        // Arahkan kembali ke halaman daftar setelah sukses
        setTimeout(() => {
            window.location.href = 'role-list.html';
        }, 1500);
    })
    .catch(error => {
        console.error('Operasi gagal:', error);
        displayMessage(`❌ Gagal: ${error.message}`, 'alert-danger');
        submitBtn.disabled = false;
        submitBtn.textContent = isEditMode ? 'Update Role' : 'Simpan Role';
    });
});

// Fungsi untuk menampilkan pesan
function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}