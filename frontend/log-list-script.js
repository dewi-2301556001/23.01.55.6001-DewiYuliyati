const API_URL = 'http://localhost/simple-crud-app/backend/api/log.php'; // Ganti sesuai path API log Anda
const tableBody = document.getElementById('logs-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchLogs);

// 1. READ: Mengambil dan Menampilkan Log
function fetchLogs() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data log dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Tidak ada catatan aktivitas.</td></tr>';
                return;
            }

            data.forEach(log => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = log.id;
                
                // Format waktu lokal
                const timestamp = new Date(log.timestamp);
                row.insertCell().textContent = timestamp.toLocaleString('id-ID'); 
                
                // Tampilkan username atau "System"
                const userCell = row.insertCell();
                userCell.textContent = log.username;
                if (log.username.includes('System')) {
                    userCell.classList.add('fw-bold', 'text-secondary');
                }
                
                row.insertCell().textContent = log.activity;
            });
        })
        .catch(error => {
            console.error('Error fetching logs:', error);
            displayMessage(`Error saat memuat log: ${error.message}`, 'alert-danger');
        });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}