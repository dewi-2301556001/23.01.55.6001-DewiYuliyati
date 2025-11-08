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
        // **READ (Semua Pemasok atau Pemasok Spesifik)**
        
        // Cek jika ID diberikan (Untuk GET Pemasok Spesifik)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT id, supplier_name, contact_name FROM suppliers WHERE id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Pemasok tidak ditemukan."));
            }
            break;
        }

        // GET Semua Pemasok
        $query = "SELECT id, supplier_name, contact_name FROM suppliers ORDER BY supplier_name ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $suppliers_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $supplier_item = array(
                "id" => $id,
                "supplier_name" => $supplier_name,
                "contact_name" => $contact_name
            );
            array_push($suppliers_arr, $supplier_item);
        }
        
        http_response_code(200);
        echo json_encode($suppliers_arr);
        break;

    case 'POST':
        // **CREATE (Pemasok Baru)**
        if (!empty($data->supplier_name)) {
            $query = "INSERT INTO suppliers (supplier_name, contact_name) VALUES (:supplier_name, :contact_name)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':supplier_name', $data->supplier_name);
            $stmt->bindParam(':contact_name', $data->contact_name);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Pemasok berhasil ditambahkan.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menambahkan pemasok."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Nama pemasok tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Pemasok)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->supplier_name)) {
            $query = "UPDATE suppliers SET supplier_name = :supplier_name, contact_name = :contact_name WHERE id = :id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':supplier_name', $data->supplier_name);
            $stmt->bindParam(':contact_name', $data->contact_name);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Pemasok berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate pemasok."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau nama pemasok tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Pemasok)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM suppliers WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Pemasok berhasil dihapus."));
            } else {
                // Gagal jika pemasok terhubung ke tabel lain (misalnya, jika Anda memiliki tabel pembelian)
                http_response_code(409); // 409 Conflict
                echo json_encode(array("message" => "Gagal menghapus pemasok. Mungkin terhubung ke data pembelian atau stok."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID pemasok tidak ditemukan."));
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