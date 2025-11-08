const API_URL = 'http://localhost/simple-crud-app/backend/api/supplier.php'; // Ganti sesuai path API supplier Anda
const form = document.getElementById('supplier-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let supplierId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cek mode (Create atau Edit)
    const urlParams = new URLSearchParams(window.location.search);
    supplierId = urlParams.get('id');

    if (supplierId) {
        // Mode Edit: Ganti judul dan ambil data
        formTitle.textContent = 'Edit Data Pemasok';
        submitBtn.textContent = 'Update Pemasok';
        fetchSupplierData(supplierId);
    }
});

// 2. Fungsi Ambil Data Pemasok Spesifik (Untuk mode EDIT)
function fetchSupplierData(id) {
    // Menggunakan endpoint GET dengan ID
    fetch(`${API_URL}?id=${id}`) 
        .then(response => {
             if (response.status === 404) {
                 throw new Error('Pemasok tidak ditemukan.');
             }
             return response.json();
        })
        .then(data => {
            document.getElementById('supplier_name').value = data.supplier_name;
            document.getElementById('contact_name').value = data.contact_name;
        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage(`Gagal memuat data pemasok: ${error.message}`, 'alert-danger');
        });
}

// 3. Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const supplierData = Object.fromEntries(formData.entries());
    
    // Tentukan URL dan Method berdasarkan mode Create atau Edit
    const method = supplierId ? 'PUT' : 'POST';
    const url = supplierId ? `${API_URL}?id=${supplierId}` : API_URL; 

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(supplierData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            // Arahkan kembali ke halaman daftar setelah 1.5 detik
            setTimeout(() => {
                window.location.href = 'supplier-list.html'; 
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