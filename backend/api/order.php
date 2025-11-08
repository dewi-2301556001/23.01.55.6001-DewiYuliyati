<?php
// Mengambil konfigurasi database dan CORS
include_once '../config/database.php';

// Inisialisasi koneksi
$database = new Database();
$db = $database->getConnection();

// Mendapatkan metode request HTTP
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input")); // Data POST/PUT dari frontend

switch ($method) {
    case 'GET':
        // **READ (Semua Pesanan atau Pesanan Spesifik)**
        
        // Cek jika ID diberikan (Untuk GET Pesanan Spesifik)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            // Mengambil detail pesanan dan nama pelanggan
            $query = "SELECT o.id, o.customer_id, c.name as customer_name, o.order_date, o.total_amount 
                      FROM orders o 
                      JOIN customers c ON o.customer_id = c.id 
                      WHERE o.id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Pesanan tidak ditemukan."));
            }
            break;
        }

        // GET Semua Pesanan (Menampilkan Nama Pelanggan)
        $query = "SELECT o.id, o.customer_id, c.name as customer_name, o.order_date, o.total_amount 
                  FROM orders o 
                  JOIN customers c ON o.customer_id = c.id 
                  ORDER BY o.order_date DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $orders_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $order_item = array(
                "id" => $id,
                "customer_id" => $customer_id,
                "customer_name" => $customer_name,
                "order_date" => $order_date,
                "total_amount" => $total_amount
            );
            array_push($orders_arr, $order_item);
        }
        
        http_response_code(200);
        echo json_encode($orders_arr);
        break;

    case 'POST':
        // **CREATE (Membuat Pesanan Baru)**
        // Catatan: Ini adalah operasi kompleks. Untuk contoh CRUD sederhana,
        // kita hanya membuat entri di tabel 'orders' dan memerlukan API terpisah 
        // untuk menangani 'order_details' dan logika pengurangan stok.
        
        if (!empty($data->customer_id) && !empty($data->total_amount)) {
            $query = "INSERT INTO orders (customer_id, order_date, total_amount) 
                      VALUES (:customer_id, NOW(), :total_amount)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':customer_id', $data->customer_id);
            $stmt->bindParam(':total_amount', $data->total_amount);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Pesanan berhasil dibuat.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal membuat pesanan. Pastikan Customer ID valid."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Data pelanggan atau total pesanan tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Pesanan)**
        // Umumnya, total_amount atau customer_id jarang diubah secara langsung
        // tanpa mengubah detailnya. Kita hanya memungkinkan update total_amount untuk contoh.
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->total_amount)) {
            $query = "UPDATE orders SET total_amount = :total_amount WHERE id = :id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':total_amount', $data->total_amount);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Pesanan berhasil diupdate (Total Amount)."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate pesanan."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau total pesanan tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Pesanan)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            // PENTING: Untuk menghapus pesanan, Anda harus MENGHAPUS order_details terkait DULU.
            // Jika Anda tidak mengimplementasikan cascade delete di MySQL, Anda harus melakukannya di sini.
            
            // Hapus Detail Pesanan Terkait (Wajib, sebelum menghapus pesanan utama)
            $db->exec("DELETE FROM order_details WHERE order_id = " . $id);

            $query = "DELETE FROM orders WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Pesanan dan detail terkait berhasil dihapus."));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menghapus pesanan."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID pesanan tidak ditemukan."));
        }
        break;
        
    case 'OPTIONS':
        http_response_code(200);
        break;

    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed."));
        break;
}
?>