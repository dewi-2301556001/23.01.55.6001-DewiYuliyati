const API_URL = 'http://localhost/simple-crud-app/backend/api/user.php'; // Ganti sesuai path API user Anda
const tableBody = document.getElementById('users-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchUsers);

// 1. READ: Mengambil dan Menampilkan Pengguna
function fetchUsers() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data pengguna dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data pengguna.</td></tr>';
                return;
            }

            data.forEach(user => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = user.id;
                row.insertCell().textContent = user.username;
                row.insertCell().textContent = user.role_id;
                row.insertCell().textContent = user.role_name || 'N/A'; // Tampilkan nama role
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke user-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `user-form.html?id=${user.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteUser(user.id, user.username);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching users:', error);
            displayMessage(`Error saat memuat pengguna: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Pengguna
function deleteUser(id, username) {
    if (!confirm(`Yakin ingin menghapus pengguna: ${username} (ID: ${id})?`)) {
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
            // Tangani error Foreign Key Constraint atau lainnya
            displayMessage(data.message, 'alert-warning');
        }
        fetchUsers(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting user:', error);
        displayMessage('Terjadi kesalahan saat menghapus pengguna.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}