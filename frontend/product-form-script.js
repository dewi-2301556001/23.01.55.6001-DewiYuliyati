const API_URL = 'http://localhost/simple-crud-app/backend/api/product.php'; // Pastikan URL ini benar
const form = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let productId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // Cek apakah ada ID di URL (mode EDIT)
    const urlParams = new URLSearchParams(window.location.search);
    productId = urlParams.get('id');

    if (productId) {
        // Mode Edit: Ganti judul dan tombol
        formTitle.textContent = 'Edit Produk';
        submitBtn.textContent = 'Update Produk';
        // Ambil data produk lama untuk diisi ke form
        fetchProductData(productId);
    }
});

// Fungsi untuk mengambil data produk spesifik (hanya untuk mode EDIT)
function fetchProductData(id) {
    // Tambahkan GET parameter id ke API (optional, tergantung implementasi backend)
    fetch(`${API_URL}?id=${id}`) 
        .then(response => {
             if (!response.ok) {
                 throw new Error('Gagal mengambil data produk.');
             }
             return response.json();
        })
        .then(data => {
            // Asumsi backend mengembalikan objek tunggal saat ID diberikan
            // Kita akan buat request baru ke GET dengan id
            return fetch(`${API_URL}?id=${id}`);
        })
        .then(response => response.json())
        .then(data => {
             // Karena endpoint GET tunggal tidak dibuat, 
             // kita akan menggunakan array pertama dari fetch all data jika perlu, 
             // tapi idealnya kita butuh endpoint spesifik. 
             // Untuk kemudahan, kita akan fetch semua dan filter.
             
             // Ganti logika ini dengan Fetch ke endpoint READ spesifik ID jika Anda membuatnya!
             // Saat ini, kita asumsikan Anda perlu endpoint terpisah
             // Jika API Anda tidak mendukung GET /product.php?id=X, Anda harus membuat endpoint tersebut.
             
             // Logika Sederhana (Jika API GET/ tidak spesifik ID)
             fetch(API_URL) // Fetch semua data
                .then(res => res.json())
                .then(allProducts => {
                    const product = allProducts.find(p => p.id == id);
                    if (product) {
                        document.getElementById('name').value = product.name;
                        document.getElementById('price').value = parseFloat(product.price);
                        // Perlu diingat, category_id tidak ada di output API product.php karena di JOIN.
                        // Anda perlu endpoint terpisah untuk READ 1 ID yang mengembalikan semua data mentah.
                        // Untuk saat ini, kita akan asumsikan Anda mendapatkan semua kolom.
                        // document.getElementById('category_id').value = product.category_id; 
                    } else {
                        displayMessage('Produk tidak ditemukan.', 'alert-danger');
                    }
                });

        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage('Gagal memuat data produk.', 'alert-danger');
        });
}

// Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const productData = Object.fromEntries(formData.entries());
    
    // Tentukan URL dan Method berdasarkan mode Create atau Edit
    const method = productId ? 'PUT' : 'POST';
    const url = productId ? `${API_URL}?id=${productId}` : API_URL; // Untuk PUT, kirim ID via query

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(productData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            // Redirect kembali ke halaman daftar setelah 1.5 detik
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            // Tangani error dari API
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
    messageDiv.classList.remove('d-none');
}