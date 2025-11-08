// URL API yang sudah ada
const PRODUCT_API_URL = 'http://localhost/simple-crud-app/backend/api/product.php';
const CUSTOMER_API_URL = 'http://localhost/simple-crud-app/backend/api/customer.php';
const ORDER_API_URL = 'http://localhost/simple-crud-app/backend/api/order.php';
const INVENTORY_API_URL = 'http://localhost/simple-crud-app/backend/api/inventory.php';

const messageDiv = document.getElementById('message');

document.addEventListener('DOMContentLoaded', fetchAllKPIs);

// Fungsi utama untuk memuat semua metrik
async function fetchAllKPIs() {
    try {
        // Menggunakan Promise.all untuk mengambil data dari berbagai endpoint secara paralel
        const [
            productData, 
            customerData, 
            orderData, 
            inventoryData
        ] = await Promise.all([
            fetchData(PRODUCT_API_URL),
            fetchData(CUSTOMER_API_URL),
            fetchData(ORDER_API_URL),
            fetchData(INVENTORY_API_URL)
        ]);

        // 1. Total Produk
        document.getElementById('kpi-products').textContent = productData.length.toLocaleString();

        // 2. Total Pelanggan
        document.getElementById('kpi-customers').textContent = customerData.length.toLocaleString();

        // 3. Total Pesanan
        document.getElementById('kpi-orders').textContent = orderData.length.toLocaleString();

        // 4. Stok Rendah (Dihitung dari data Inventory)
        const lowStockCount = inventoryData.filter(item => item.stock_quantity <= 10).length;
        document.getElementById('kpi-low-stock').textContent = lowStockCount.toLocaleString();
        
        if (lowStockCount > 0) {
             displayMessage(`⚠️ Ada ${lowStockCount} item dengan stok rendah. Segera periksa inventaris!`, 'alert-warning');
        }

    } catch (error) {
        console.error('Gagal memuat dashboard:', error);
        displayMessage(`❌ Gagal memuat data KPI. Pastikan server PHP dan MySQL berjalan.`, 'alert-danger');
        
        // Atur nilai default jika gagal
        document.getElementById('kpi-products').textContent = 'N/A';
        document.getElementById('kpi-customers').textContent = 'N/A';
        document.getElementById('kpi-orders').textContent = 'N/A';
        document.getElementById('kpi-low-stock').textContent = 'N/A';
    }
}

// Fungsi pembantu untuk mengambil dan memparsing JSON
async function fetchData(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Gagal mengambil data dari ${url}`);
    }
    return response.json();
}


function displayMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `mt-4 alert ${type}`;
    messageDiv.classList.remove('d-none');
}