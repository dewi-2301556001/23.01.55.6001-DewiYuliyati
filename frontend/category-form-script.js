const API_URL = 'http://localhost/simple-crud-app/backend/api/category.php'; // Ganti dengan path API kategori Anda
const form = document.getElementById('category-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let categoryId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cek mode (Create atau Edit)
    const urlParams = new URLSearchParams(window.location.search);
    categoryId = urlParams.get('id');

    if (categoryId) {
        // Mode Edit: Ganti judul dan ambil data
        formTitle.textContent = 'Edit Kategori';
        submitBtn.textContent = 'Update Kategori';
        fetchCategoryData(categoryId);
    }
});

// 2. Fungsi Ambil Data Kategori Spesifik (Untuk mode EDIT)
function fetchCategoryData(id) {
    // Menggunakan endpoint GET dengan ID yang kita implementasikan di category.php
    fetch(`${API_URL}?id=${id}`) 
        .then(response => {
             if (response.status === 404) {
                 throw new Error('Kategori tidak ditemukan.');
             }
             return response.json();
        })
        .then(data => {
            document.getElementById('category_name').value = data.category_name;
        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage(`Gagal memuat data kategori: ${error.message}`, 'alert-danger');
        });
}

// 3. Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const categoryData = Object.fromEntries(formData.entries());
    
    // Tentukan URL dan Method berdasarkan mode Create atau Edit
    const method = categoryId ? 'PUT' : 'POST';
    // Kirim ID melalui query string untuk metode PUT/PATCH/DELETE
    const url = categoryId ? `${API_URL}?id=${categoryId}` : API_URL; 

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(categoryData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            // Arahkan kembali ke halaman daftar setelah 1.5 detik
            setTimeout(() => {
                // Catatan: Jika Anda membuat halaman daftar kategori terpisah (misalnya category-list.html), ganti tujuan redirect di sini.
                window.location.href = 'index.html'; 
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
    // Hapus kelas lama dan tambahkan kelas baru
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none');
}