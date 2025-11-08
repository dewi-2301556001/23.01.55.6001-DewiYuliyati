const API_URL = 'http://localhost/simple-crud-app/backend/api/order.php'; // Ganti sesuai path API order Anda
const tableBody = document.getElementById('orders-table-body');
const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchOrders);

// 1. READ: Mengambil dan Menampilkan Pesanan
function fetchOrders() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                 throw new Error('Gagal mengambil data pesanan dari API.');
             }
             return response.json();
        })
        .then(data => {
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data pesanan.</td></tr>';
                return;
            }

            data.forEach(order => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = order.id;
                row.insertCell().textContent = order.customer_name || 'ID: ' + order.customer_id;
                
                // Format tanggal
                const date = new Date(order.order_date);
                row.insertCell().textContent = date.toLocaleDateString('id-ID');

                // Format total jumlah
                const amount = parseFloat(order.total_amount).toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
                row.insertCell().textContent = amount;
                
                // Tombol Aksi (View/Edit dan Delete)
                const actionCell = row.insertCell();
                
                // Tombol Lihat Detail Pesanan (Arahkan ke halaman detail pesanan yang perlu Anda buat)
                const viewBtn = document.createElement('a');
                viewBtn.textContent = 'Detail';
                viewBtn.classList.add('btn', 'btn-info', 'btn-sm', 'me-2');
                // Catatan: Anda perlu membuat order-details.html/php
                viewBtn.href = `order-details.html?id=${order.id}`; 
                
                // Tombol Hapus Pesanan
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteOrder(order.id);
                
                actionCell.appendChild(viewBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => {
            console.error('Error fetching orders:', error);
            displayMessage(`Error saat memuat pesanan: ${error.message}`, 'alert-danger');
        });
}

// 2. DELETE: Menghapus Pesanan (Juga menghapus detail terkait di backend PHP)
function deleteOrder(id) {
    if (!confirm(`Yakin ingin menghapus Pesanan ID: ${id}? Tindakan ini akan menghapus SEMUA detail pesanan dan tidak dapat dibatalkan.`)) {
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
        fetchOrders(); // Muat ulang data
    })
    .catch(error => {
        console.error('Error deleting order:', error);
        displayMessage('Terjadi kesalahan saat menghapus pesanan.', 'alert-danger');
    });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}