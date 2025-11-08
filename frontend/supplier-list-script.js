const API_URL = 'http://localhost/simple-crud-app/backend/api/supplier.php'; // Ganti sesuai path API supplier Anda
const tableBody = document.getElementById('suppliers-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchSuppliers);

// 1. READ: Mengambil dan Menampilkan Pemasok
function fetchSuppliers() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data pemasok dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Tidak ada data pemasok.</td></tr>';
                return;
            }

            data.forEach(supplier => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = supplier.id;
                row.insertCell().textContent = supplier.supplier_name;
                row.insertCell().textContent = supplier.contact_name || 'N/A';
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke supplier-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `supplier-form.html?id=${supplier.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteSupplier(supplier.id, supplier.supplier_name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching suppliers:', error);
            displayMessage(`Error saat memuat pemasok: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Pemasok
function deleteSupplier(id, name) {
    if (!confirm(`Yakin ingin menghapus pemasok: ${name} (ID: ${id})?`)) {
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
            // Tangani error Foreign Key Constraint
            displayMessage(data.message, 'alert-warning');
        }
        fetchSuppliers(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting supplier:', error);
        displayMessage('Terjadi kesalahan saat menghapus pemasok.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}