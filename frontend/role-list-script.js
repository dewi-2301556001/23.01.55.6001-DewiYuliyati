const API_URL = 'http://localhost/simple-crud-app/backend/api/role.php'; // Ganti sesuai path API role Anda
const tableBody = document.getElementById('roles-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchRoles);

// 1. READ: Mengambil dan Menampilkan Roles
function fetchRoles() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data roles dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Tidak ada data role.</td></tr>';
                return;
            }

            data.forEach(role => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = role.id;
                row.insertCell().textContent = role.role_name;
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke role-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `role-form.html?id=${role.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteRole(role.id, role.role_name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching roles:', error);
            displayMessage(`Error saat memuat roles: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Role
function deleteRole(id, name) {
    if (!confirm(`Yakin ingin menghapus role: ${name} (ID: ${id})? Penghapusan akan GAGAL jika role ini masih digunakan oleh pengguna.`)) {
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
        fetchRoles(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting role:', error);
        displayMessage('Terjadi kesalahan saat menghapus role.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}