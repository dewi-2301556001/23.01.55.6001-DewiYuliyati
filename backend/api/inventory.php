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
        // **READ (Semua Stok atau Stok Spesifik)**
        
        // Cek jika ID diberikan (Untuk GET Stok Spesifik berdasarkan ID Inventory)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT i.id, i.product_id, p.name as product_name, i.stock_quantity, i.last_update 
                      FROM inventory i 
                      JOIN products p ON i.product_id = p.id 
                      WHERE i.id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Stok item tidak ditemukan."));
            }
            break;
        }

        // GET Semua Stok (Menampilkan Nama Produk)
        $query = "SELECT i.id, i.product_id, p.name as product_name, i.stock_quantity, i.last_update 
                  FROM inventory i 
                  JOIN products p ON i.product_id = p.id 
                  ORDER BY p.name ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $inventory_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $inventory_item = array(
                "id" => $id,
                "product_id" => $product_id,
                "product_name" => $product_name,
                "stock_quantity" => (int)$stock_quantity,
                "last_update" => $last_update
            );
            array_push($inventory_arr, $inventory_item);
        }
        
        http_response_code(200);
        echo json_encode($inventory_arr);
        break;

    case 'POST':
        // **CREATE (Stok Awal/Penerimaan Barang Baru)**
        if (!empty($data->product_id) && isset($data->stock_quantity)) {
            $query = "INSERT INTO inventory (product_id, stock_quantity, last_update) 
                      VALUES (:product_id, :stock_quantity, NOW())";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':product_id', $data->product_id);
            $stmt->bindParam(':stock_quantity', $data->stock_quantity);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Stok awal berhasil ditambahkan.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menambahkan stok. Pastikan Product ID valid."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Product ID atau jumlah stok tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Jumlah Stok)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && isset($data->stock_quantity)) {
            $query = "UPDATE inventory SET stock_quantity = :stock_quantity, last_update = NOW() WHERE id = :id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':stock_quantity', $data->stock_quantity);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Jumlah stok berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate jumlah stok."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau jumlah stok tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Data Stok Item)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM inventory WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Data stok item berhasil dihapus."));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menghapus data stok."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID stok tidak ditemukan."));
        }
        break;
        
    case 'OPTIONS':
        // Untuk preflight request CORS
        http_response_code(200);
        break;

    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed."));
        break;
}
?>