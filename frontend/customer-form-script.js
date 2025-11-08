const API_URL = 'http://localhost/simple-crud-app/backend/api/customer.php'; // Ganti sesuai path API customer Anda
const form = document.getElementById('customer-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let customerId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cek mode (Create atau Edit)
    const urlParams = new URLSearchParams(window.location.search);
    customerId = urlParams.get('id');

    if (customerId) {
        // Mode Edit: Ganti judul dan ambil data
        formTitle.textContent = 'Edit Data Pelanggan';
        submitBtn.textContent = 'Update Pelanggan';
        fetchCustomerData(customerId);
    }
});

// 2. Fungsi Ambil Data Pelanggan Spesifik (Untuk mode EDIT)
function fetchCustomerData(id) {
    // Menggunakan endpoint GET dengan ID
    fetch(`${API_URL}?id=${id}`) 
        .then(response => {
             if (response.status === 404) {
                 throw new Error('Pelanggan tidak ditemukan.');
             }
             return response.json();
        })
        .then(data => {
            document.getElementById('name').value = data.name;
            document.getElementById('email').value = data.email;
            document.getElementById('phone').value = data.phone;
        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage(`Gagal memuat data pelanggan: ${error.message}`, 'alert-danger');
        });
}

// 3. Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const customerData = Object.fromEntries(formData.entries());
    
    // Tentukan URL dan Method berdasarkan mode Create atau Edit
    const method = customerId ? 'PUT' : 'POST';
    const url = customerId ? `${API_URL}?id=${customerId}` : API_URL; 

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(customerData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            // Arahkan kembali ke halaman daftar setelah 1.5 detik
            setTimeout(() => {
                window.location.href = 'customer-list.html'; 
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