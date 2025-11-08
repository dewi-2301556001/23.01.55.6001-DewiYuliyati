const INVENTORY_API_URL = 'http://localhost/simple-crud-app/backend/api/inventory.php'; 
const PRODUCT_API_URL = 'http://localhost/simple-crud-app/backend/api/product.php'; // API untuk Produk
const form = document.getElementById('inventory-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const productSelect = document.getElementById('product_id');
const productSelectGroup = document.getElementById('product-select-group');
const messageDiv = document.getElementById('message');

let inventoryId = null; // Variabel untuk menyimpan ID jika mode Edit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Ambil data Produk terlebih dahulu untuk mengisi dropdown
    fetchProducts();

    // 2. Cek mode (Create atau Edit)
    const urlParams = new URLSearchParams(window.location.search);
    inventoryId = urlParams.get('id');

    if (inventoryId) {
        // Mode Edit
        formTitle.textContent = 'Edit Jumlah Stok';
        submitBtn.textContent = 'Update Stok';
        productSelect.required = false; // Product ID tidak bisa diubah saat Update
        productSelectGroup.style.display = 'none'; // Sembunyikan dropdown produk saat Update
        fetchInventoryData(inventoryId);
    }
});

// Fungsi untuk mengisi dropdown Produk
function fetchProducts() {
    fetch(PRODUCT_API_URL)
        .then(response => response.json())
        .then(products => {
            products.forEach(product => {
                const option = document.createElement('option');
                option.value = product.id;
                option.textContent = product.name; 
                productSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Gagal memuat produk:', error);
            displayMessage('Gagal memuat daftar Produk. Pastikan product.php sudah dibuat.', 'alert-danger');
        });
}

// Fungsi untuk mengambil data stok spesifik (hanya untuk mode EDIT)
function fetchInventoryData(id) {
    fetch(`${INVENTORY_API_URL}?id=${id}`) 
        .then(response => {
             if (response.status === 404) throw new Error('Stok item tidak ditemukan.');
             return response.json();
        })
        .then(data => {
            // Kita hanya perlu mengisi quantity di mode Edit
            document.getElementById('stock_quantity').value = data.stock_quantity;
            
            // Tampilkan nama produk yang sedang di edit (karena dropdown disembunyikan)
            formTitle.textContent += ` (Produk: ${data.product_name})`;

            // Tetapkan product_id secara internal untuk dikirim saat UPDATE (walaupun disembunyikan)
            productSelect.value = data.product_id; 
        })
        .catch(error => {
            console.error('Error:', error);
            displayMessage(`Gagal memuat data stok: ${error.message}`, 'alert-danger');
        });
}

// Fungsi Submit Form (CREATE dan UPDATE)
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(form);
    const inventoryData = Object.fromEntries(formData.entries());
    
    // Tentukan URL dan Method berdasarkan mode Create atau Edit
    const method = inventoryId ? 'PUT' : 'POST';
    const url = inventoryId ? `${INVENTORY_API_URL}?id=${inventoryId}` : INVENTORY_API_URL; 

    // Pastikan stock_quantity adalah integer (API PHP sudah menangani, tapi ini untuk memastikan)
    inventoryData.stock_quantity = parseInt(inventoryData.stock_quantity);

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(inventoryData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            displayMessage(data.message, 'alert-success');
            setTimeout(() => {
                window.location.href = 'inventory-list.html'; 
            }, 1500);
        } else {
            displayMessage('Operasi gagal. Cek konsol.', 'alert-danger');
        }
    })
    .catch(error => {
        console.error('Error saat submit:', error);
        displayMessage('Terjadi kesalahan koneksi atau server.', 'alert-danger');
    });
});

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}