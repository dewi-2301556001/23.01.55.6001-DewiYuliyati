const API_URL = 'http://localhost/simple-crud-app/backend/api/product.php'; // Ganti dengan path API Anda

document.addEventListener('DOMContentLoaded', fetchProducts);

// 1. READ: Mengambil dan Menampilkan Produk
function fetchProducts() {
    fetch(API_URL)
        .then(response => response.json())
        .then(data => {
            const tableBody = document.getElementById('products-table-body');
            tableBody.innerHTML = ''; // Kosongkan tabel
            
            data.forEach(product => {
                const row = tableBody.insertRow();
                row.insertCell().textContent = product.id;
                row.insertCell().textContent = product.name;
                row.insertCell().textContent = `Rp ${parseFloat(product.price).toLocaleString('id-ID')}`;
                row.insertCell().textContent = product.category_name;
                
                // Tombol Aksi (Update dan Delete)
                const actionCell = row.insertCell();
                
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Hapus';
                deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
                deleteBtn.onclick = () => deleteProduct(product.id, product.name);
                
                // Anda bisa membuat form terpisah untuk edit (seperti product-form.html)
                const editBtn = document.createElement('a');
                editBtn.textContent = 'Edit';
                editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'me-2');
                editBtn.href = `product-form.html?id=${product.id}`;
                
                actionCell.appendChild(editBtn);
                actionCell.appendChild(deleteBtn);
            });
        })
        .catch(error => console.error('Error fetching products:', error));
}

// 4. DELETE: Menghapus Produk
function deleteProduct(id, name) {
    if (!confirm(`Yakin ingin menghapus produk: ${name} (ID: ${id})?`)) {
        return;
    }

    fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        fetchProducts(); // Muat ulang data
    })
    .catch(error => console.error('Error deleting product:', error));
}

// Catatan: Fungsi CREATE dan UPDATE biasanya diimplementasikan di file 
// terpisah (product-form.html/js) karena memerlukan data form.