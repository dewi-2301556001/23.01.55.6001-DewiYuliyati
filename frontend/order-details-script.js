const ORDER_API_URL = 'http://localhost/simple-crud-app/backend/api/order.php';
const DETAIL_API_URL = 'http://localhost/simple-crud-app/backend/api/order_detail.php'; 
const detailsTableBody = document.getElementById('details-table-body');
const messageDiv = document.getElementById('message');
const orderIdDisplay = document.getElementById('order-id-display');
const customerNameDisplay = document.getElementById('customer-name');
const orderDateDisplay = document.getElementById('order-date');
const grandTotalDisplay = document.getElementById('grand-total');

let currentOrderId = null;

document.addEventListener('DOMContentLoaded', initializePage);

// Fungsi utama untuk memuat data
function initializePage() {
    const urlParams = new URLSearchParams(window.location.search);
    currentOrderId = urlParams.get('id');

    if (!currentOrderId) {
        displayMessage('ID Pesanan tidak ditemukan di URL.', 'alert-danger');
        return;
    }
    
    // Tampilkan ID Pesanan di Judul
    orderIdDisplay.textContent = currentOrderId;

    // Ambil data header dan detail secara paralel
    fetchOrderHeader(currentOrderId);
    fetchOrderDetails(currentOrderId);
}

// 1. Ambil data Header Pesanan (dari order.php)
function fetchOrderHeader(id) {
    fetch(`${ORDER_API_URL}?id=${id}`)
        .then(response => {
            if (response.status === 404) throw new Error('Pesanan tidak ditemukan.');
            return response.json();
        })
        .then(data => {
            const date = new Date(data.order_date);
            customerNameDisplay.textContent = `${data.customer_name} (ID: ${data.customer_id})`;
            orderDateDisplay.textContent = date.toLocaleDateString('id-ID');
        })
        .catch(error => {
            console.error('Error fetching header:', error);
            customerNameDisplay.textContent = 'Gagal memuat data header.';
        });
}

// 2. Ambil data Detail Item (dari order_detail.php)
function fetchOrderDetails(id) {
    detailsTableBody.innerHTML = '<tr><td colspan="5" class="text-center">Memuat item...</td></tr>';
    
    // Gunakan parameter order_id
    fetch(`${DETAIL_API_URL}?order_id=${id}`)
        .then(response => response.json())
        .then(details => {
            detailsTableBody.innerHTML = ''; // Kosongkan
            let calculatedGrandTotal = 0;

            if (details.length === 0) {
                detailsTableBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada item dalam pesanan ini.</td></tr>';
                grandTotalDisplay.textContent = 'Rp 0';
                return;
            }

            details.forEach(item => {
                const subTotal = parseFloat(item.sub_total);
                calculatedGrandTotal += subTotal;
                
                // Asumsi harga satuan = subtotal / kuantitas (untuk tampilan)
                const unitPrice = item.quantity > 0 ? (subTotal / item.quantity) : 0;

                const row = detailsTableBody.insertRow();
                row.insertCell().textContent = item.product_id;
                row.insertCell().textContent = item.product_name;
                row.insertCell().textContent = unitPrice.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
                row.insertCell().textContent = item.quantity.toLocaleString();
                row.insertCell().textContent = subTotal.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
            });
            
            // Tampilkan Grand Total yang dihitung
            grandTotalDisplay.textContent = calculatedGrandTotal.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });

        })
        .catch(error => {
            console.error('Error fetching details:', error);
            detailsTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Gagal memuat detail item.</td></tr>';
        });
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none');
}