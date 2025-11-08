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
        // **READ (Detail Pesanan Spesifik)**
        
        // Membaca semua detail item dalam SATU pesanan (berdasarkan order_id)
        if (isset($_GET['order_id'])) {
            $order_id = $_GET['order_id'];
            
            // Mengambil detail item, termasuk nama produk
            $query = "SELECT od.order_id, od.product_id, p.name as product_name, od.quantity, od.sub_total 
                      FROM order_details od 
                      JOIN products p ON od.product_id = p.id 
                      WHERE od.order_id = :order_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':order_id', $order_id);
            $stmt->execute();
            
            $details_arr = array();
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $details_item = array(
                    "order_id" => $order_id,
                    "product_id" => $product_id,
                    "product_name" => $product_name,
                    "quantity" => (int)$quantity,
                    "sub_total" => $sub_total
                );
                array_push($details_arr, $details_item);
            }
            
            http_response_code(200);
            echo json_encode($details_arr);
            break;
        }

        // Jika tidak ada order_id yang diberikan, kembalikan error 400
        http_response_code(400); 
        echo json_encode(array("message" => "Harap berikan Order ID (order_id) untuk melihat detail."));
        break;

    case 'POST':
        // **CREATE (Menambah Item ke Pesanan)**
        // Digunakan oleh order-form-script.js
        if (!empty($data->order_id) && !empty($data->product_id) && !empty($data->quantity) && !empty($data->sub_total)) {
            
            // Query: Memasukkan item detail baru
            $query = "INSERT INTO order_details (order_id, product_id, quantity, sub_total) 
                      VALUES (:order_id, :product_id, :quantity, :sub_total)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':order_id', $data->order_id);
            $stmt->bindParam(':product_id', $data->product_id);
            $stmt->bindParam(':quantity', $data->quantity);
            $stmt->bindParam(':sub_total', $data->sub_total);
            
            // ************ LOGIKA PENGURANGAN STOK DAPAT DITAMBAHKAN DI SINI ************
            // (Lanjutan untuk skenario nyata)

            if ($stmt->execute()) {
                // Catatan: Setelah berhasil, Anda juga harus mengupdate total_amount di tabel 'orders'
                
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Detail item pesanan berhasil ditambahkan."));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menambahkan detail pesanan. Pastikan Order ID dan Product ID valid."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Data detail item tidak lengkap."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Kuantitas Item)**
        // Memerlukan order_id dan product_id karena keduanya adalah PRIMARY KEY gabungan
        if (!empty($data->order_id) && !empty($data->product_id) && !empty($data->quantity) && !empty($data->sub_total)) {
            $query = "UPDATE order_details SET quantity = :quantity, sub_total = :sub_total 
                      WHERE order_id = :order_id AND product_id = :product_id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':order_id', $data->order_id);
            $stmt->bindParam(':product_id', $data->product_id);
            $stmt->bindParam(':quantity', $data->quantity);
            $stmt->bindParam(':sub_total', $data->sub_total);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Detail item pesanan berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate detail pesanan."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Data detail item tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Item dari Pesanan)**
        // Memerlukan order_id dan product_id
        if (isset($_GET['order_id']) && isset($_GET['product_id'])) {
            $order_id = $_GET['order_id'];
            $product_id = $_GET['product_id'];

            $query = "DELETE FROM order_details WHERE order_id = :order_id AND product_id = :product_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':order_id', $order_id);
            $stmt->bindParam(':product_id', $product_id);

            if ($stmt->execute()) {
                // Catatan: Setelah berhasil, Anda juga harus mengupdate total_amount di tabel 'orders'
                
                http_response_code(200);
                echo json_encode(array("message" => "Item pesanan berhasil dihapus."));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menghapus item pesanan."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Harap berikan Order ID dan Product ID untuk menghapus item."));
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