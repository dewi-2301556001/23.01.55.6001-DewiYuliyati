const API_URL = 'http://localhost/simple-crud-app/backend/api/category.php'; // Ganti sesuai path Anda
const tableBody = document.getElementById('categories-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchCategories);

// 1. READ: Mengambil dan Menampilkan Kategori
function fetchCategories() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Tidak ada data kategori.</td></tr>';
                return;
            }

            data.forEach(category => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = category.id;
                row.insertCell().textContent = category.category_name;
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke category-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `category-form.html?id=${category.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteCategory(category.id, category.category_name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching categories:', error);
            displayMessage(`Error saat memuat kategori: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Kategori
function deleteCategory(id, name) {
    if (!confirm(`Yakin ingin menghapus kategori: ${name} (ID: ${id})? Penghapusan mungkin gagal jika ada produk yang terhubung.`)) {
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
        fetchCategories(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting category:', error);
        displayMessage('Terjadi kesalahan saat menghapus kategori.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}