const API_URL = 'http://localhost/simple-crud-app/backend/api/customer.php'; // Ganti sesuai path API customer Anda
const tableBody = document.getElementById('customers-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchCustomers);

// 1. READ: Mengambil dan Menampilkan Pelanggan
function fetchCustomers() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data pelanggan dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data pelanggan.</td></tr>';
                return;
            }

            data.forEach(customer => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = customer.id;
                row.insertCell().textContent = customer.name;
                row.insertCell().textContent = customer.email;
                row.insertCell().textContent = customer.phone || 'N/A'; // Tampilkan N/A jika telepon kosong
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke customer-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `customer-form.html?id=${customer.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteCustomer(customer.id, customer.name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching customers:', error);
            displayMessage(`Error saat memuat pelanggan: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Pelanggan
function deleteCustomer(id, name) {
    if (!confirm(`Yakin ingin menghapus pelanggan: ${name} (ID: ${id})? Penghapusan mungkin gagal jika pelanggan ini memiliki pesanan.`)) {
        return;
    }

    fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        // Cek respons dari PHP
        if (data.message.includes('berhasil dihapus')) {
            displayMessage(data.message, 'alert-success');
        } else {
            // Tangani error Foreign Key Constraint (jika terhubung ke orders)
            displayMessage(data.message, 'alert-warning');
        }
        fetchCustomers(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting customer:', error);
        displayMessage('Terjadi kesalahan saat menghapus pelanggan.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}