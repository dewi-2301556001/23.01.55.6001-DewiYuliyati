const API_URL = 'http://localhost/simple-crud-app/backend/api/product.php'; // Ganti sesuai path API product Anda
const tableBody = document.getElementById('products-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchProducts);

// 1. READ: Mengambil dan Menampilkan Produk
function fetchProducts() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data produk dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data produk.</td></tr>';
                return;
            }

            data.forEach(product => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = product.id;
                row.insertCell().textContent = product.name;
                // Format harga ke mata uang lokal
                row.insertCell().textContent = `Rp ${parseFloat(product.price).toLocaleString('id-ID')}`;
                row.insertCell().textContent = product.category_name || 'Tidak Ada Kategori';
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke product-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `product-form.html?id=${product.id}`;
                
                // Tombol Hapus
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteProduct(product.id, product.name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching products:', error);
            displayMessage(`Error saat memuat produk: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Produk
function deleteProduct(id, name) {
    if (!confirm(`Yakin ingin menghapus produk: ${name} (ID: ${id})?`)) {
        return;
    }

    fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.message.includes('berhasil dihapus')) {
            displayMessage(data.message, 'alert-success');
        } else {
            // Tangani error Foreign Key Constraint (jika terhubung ke order_details)
            displayMessage(data.message, 'alert-warning');
        }
        fetchProducts(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting product:', error);
        displayMessage('Terjadi kesalahan saat menghapus produk.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}