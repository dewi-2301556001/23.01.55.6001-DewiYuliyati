const ORDER_API_URL = 'http://localhost/simple-crud-app/backend/api/order.php';
const CUSTOMER_API_URL = 'http://localhost/simple-crud-app/backend/api/customer.php';
const PRODUCT_API_URL = 'http://localhost/simple-crud-app/backend/api/product.php';
// API untuk Detail Pesanan harus dibuat terpisah (misalnya, order-detail-create.php)
const DETAIL_API_URL = 'http://localhost/simple-crud-app/backend/api/order_detail.php'; 

const form = document.getElementById('order-form');
const customerSelect = document.getElementById('customer_id');
const productSelect = document.getElementById('product_select');
const quantityInput = document.getElementById('quantity');
const addItemBtn = document.getElementById('add-item-btn');
const cartTableBody = document.getElementById('cart-table-body');
const totalAmountInput = document.getElementById('total_amount');
const totalAmountDisplay = document.getElementById('total-amount-display');
const submitBtn = document.getElementById('submit-btn');
const messageDiv = document.getElementById('message');

let cart = []; // Array untuk menyimpan item keranjang
let productsCache = []; // Cache produk dengan harga

document.addEventListener('DOMContentLoaded', () => {
    // Muat data yang dibutuhkan
    fetchCustomers();
    fetchProductsForCart();

    // Event listener untuk tombol "Tambah ke Keranjang"
    addItemBtn.addEventListener('click', addItemToCart);

    // Event listener untuk submit formulir utama
    form.addEventListener('submit', handleOrderSubmission);
});

// --- Fungsi Pengambilan Data ---

function fetchCustomers() {
    fetch(CUSTOMER_API_URL)
        .then(res => res.json())
        .then(customers => {
            customerSelect.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
            customers.forEach(cust => {
                const option = document.createElement('option');
                option.value = cust.id;
                option.textContent = `${cust.name} (${cust.email})`;
                customerSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Gagal memuat pelanggan:', error);
            displayMessage('Gagal memuat daftar pelanggan.', 'alert-danger');
        });
}

function fetchProductsForCart() {
    fetch(PRODUCT_API_URL)
        .then(res => res.json())
        .then(products => {
            productsCache = products;
            productSelect.innerHTML = '<option value="">-- Pilih Produk --</option>';
            products.forEach(prod => {
                const option = document.createElement('option');
                option.value = prod.id;
                // Simpan harga dalam atribut data untuk akses mudah
                option.setAttribute('data-price', prod.price); 
                option.textContent = `${prod.name} (Rp ${parseFloat(prod.price).toLocaleString('id-ID')})`;
                productSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Gagal memuat produk:', error);
            displayMessage('Gagal memuat daftar produk.', 'alert-danger');
        });
}

// --- Fungsi Keranjang (Cart) ---

function addItemToCart() {
    const productId = productSelect.value;
    const quantity = parseInt(quantityInput.value);

    if (!productId || quantity < 1) {
        displayMessage('Pilih produk dan masukkan kuantitas yang valid.', 'alert-warning');
        return;
    }

    const selectedOption = productSelect.options[productSelect.selectedIndex];
    const price = parseFloat(selectedOption.getAttribute('data-price'));
    const productName = selectedOption.textContent.split('(')[0].trim();
    const subTotal = price * quantity;

    // Cek jika item sudah ada di keranjang, tambahkan kuantitasnya
    const existingItemIndex = cart.findIndex(item => item.product_id == productId);

    if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity += quantity;
        cart[existingItemIndex].sub_total += subTotal;
    } else {
        cart.push({
            product_id: productId,
            product_name: productName,
            price: price,
            quantity: quantity,
            sub_total: subTotal
        });
    }

    renderCart();
    // Reset input setelah penambahan
    quantityInput.value = 1; 
    productSelect.value = '';
}

function removeItemFromCart(productId) {
    cart = cart.filter(item => item.product_id != productId);
    renderCart();
}

function renderCart() {
    cartTableBody.innerHTML = '';
    let grandTotal = 0;

    if (cart.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Keranjang kosong.</td></tr>';
        submitBtn.disabled = true;
    } else {
        cart.forEach(item => {
            grandTotal += item.sub_total;
            const row = cartTableBody.insertRow();
            
            row.insertCell().textContent = item.product_name;
            row.insertCell().textContent = item.price.toLocaleString('id-ID');
            row.insertCell().textContent = item.quantity;
            row.insertCell().textContent = item.sub_total.toLocaleString('id-ID');
            
            const deleteCell = row.insertCell();
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'X';
            deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm');
            deleteBtn.type = 'button';
            deleteBtn.onclick = () => removeItemFromCart(item.product_id);
            deleteCell.appendChild(deleteBtn);
        });
        submitBtn.disabled = false;
    }

    // Update total di input tersembunyi dan tampilan footer
    totalAmountInput.value = grandTotal.toFixed(2);
    totalAmountDisplay.textContent = grandTotal.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
}

// --- Fungsi Finalisasi Transaksi ---

async function handleOrderSubmission(e) {
    e.preventDefault();

    if (cart.length === 0) {
        displayMessage('Keranjang tidak boleh kosong.', 'alert-warning');
        return;
    }

    const customerId = customerSelect.value;
    const totalAmount = totalAmountInput.value;

    if (!customerId) {
        displayMessage('Harap pilih pelanggan.', 'alert-warning');
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.textContent = 'Memproses...';
    
    // 1. POST Header Pesanan (Ke tabel `orders`)
    const orderHeaderData = {
        customer_id: customerId,
        total_amount: parseFloat(totalAmount)
    };
    
    let orderId = null;
    
    try {
        const orderResponse = await fetch(ORDER_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderHeaderData)
        });

        const orderResult = await orderResponse.json();
        
        if (orderResponse.status !== 201) {
            throw new Error(orderResult.message || 'Gagal membuat header pesanan.');
        }
        orderId = orderResult.id;
        
        // 2. POST Detail Pesanan (Ke tabel `order_details`)
        const detailPromises = cart.map(item => {
            const detailData = {
                order_id: orderId,
                product_id: item.product_id,
                quantity: item.quantity,
                sub_total: item.sub_total
            };
            
            return fetch(DETAIL_API_URL, { // Gunakan API Detail Pesanan
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(detailData)
            });
        });
        
        // Tunggu semua detail pesanan selesai
        const detailResponses = await Promise.all(detailPromises);
        
        const failedDetails = detailResponses.filter(res => res.status !== 201);
        
        if (failedDetails.length > 0) {
            // Catatan: Dalam sistem nyata, jika detail gagal, Anda harus membatalkan
            // header pesanan yang sudah dibuat (Rollback/DELETE orders/order_details).
            throw new Error(`Pesanan dibuat (ID: ${orderId}), tetapi ${failedDetails.length} item detail gagal dicatat.`);
        }

        // --- Transaksi Selesai ---
        
        displayMessage(`✅ Pesanan berhasil dibuat! ID: ${orderId}.`, 'alert-success');
        cart = []; // Kosongkan keranjang
        renderCart();
        
        setTimeout(() => {
            window.location.href = 'order-list.html';
        }, 3000);

    } catch (error) {
        console.error('Transaksi Gagal:', error);
        displayMessage(`❌ Transaksi Gagal Total: ${error.message}`, 'alert-danger');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Finalisasi & Simpan Pesanan';
    }
}

function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-3 alert ${type}`;
    messageDiv.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning');
    messageDiv.classList.add(type);
}