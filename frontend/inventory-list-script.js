const API_URL = 'http://localhost/simple-crud-app/backend/api/inventory.php'; // Ganti sesuai path API inventory Anda
const tableBody = document.getElementById('inventory-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchInventory);

// 1. READ: Mengambil dan Menampilkan Inventaris
function fetchInventory() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data inventaris dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data stok inventaris.</td></tr>';
                return;
            }

            data.forEach(item => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = item.id;
                row.insertCell().textContent = item.product_id;
                row.insertCell().textContent = item.product_name;
                
                // Menandai stok rendah (Contoh: < 10)
                const stockCell = row.insertCell();
                stockCell.textContent = item.stock_quantity;
                if (item.stock_quantity <= 10) {
                    stockCell.classList.add('text-danger', 'fw-bold');
                } else if (item.stock_quantity <= 50) {
                     stockCell.classList.add('text-warning');
                }

                row.insertCell().textContent = new Date(item.last_update).toLocaleString('id-ID'); // Format tanggal
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Edit (Arahkan ke inventory-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit Stok';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `inventory-form.html?id=${item.id}`;
                
                // Tombol Hapus (Untuk menghapus data stok item)
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus Item';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteInventoryItem(item.id, item.product_name);
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching inventory:', error);
            displayMessage(`Error saat memuat inventaris: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Data Stok Item
function deleteInventoryItem(id, productName) {
    if (!confirm(`Yakin ingin menghapus data stok untuk produk: ${productName} (ID Stok: ${id})? Ini akan menghapus riwayat stok item ini.`)) {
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
            displayMessage(data.message, 'alert-warning');
        }
        fetchInventory(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting inventory item:', error);
        displayMessage('Terjadi kesalahan saat menghapus data stok.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}