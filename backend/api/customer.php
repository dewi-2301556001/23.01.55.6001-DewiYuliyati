<?php
// Mengambil konfigurasi database dan CORS
include_once '../config/database.php';

// Atur header CORS
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Penanganan preflight request CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$database = new Database();
$db = $database->getConnection();

// Mendapatkan metode request HTTP
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input")); // Data POST/PUT dari frontend

switch ($method) {
    case 'GET':
        // **READ (Semua Pelanggan atau Pelanggan Spesifik)**
        
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT id, name, email, phone FROM customers WHERE id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Pelanggan tidak ditemukan."));
            }
            break;
        }

        // GET Semua Pelanggan
        $query = "SELECT id, name, email, phone FROM customers ORDER BY name ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $customers_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $customer_item = array(
                "id" => $id,
                "name" => $name,
                "email" => $email,
                "phone" => $phone
            );
            array_push($customers_arr, $customer_item);
        }
        
        http_response_code(200);
        echo json_encode($customers_arr);
        break;

    case 'POST':
        // **CREATE (Pelanggan Baru) dengan Error Handling**
        if (!empty($data->name) && !empty($data->email)) {
            
            $query = "INSERT INTO customers (name, email, phone) VALUES (:name, :email, :phone)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':email', $data->email);
            $stmt->bindParam(':phone', $data->phone); 

            try {
                if ($stmt->execute()) {
                    http_response_code(201); // 201 Created
                    echo json_encode(array("message" => "Pelanggan berhasil ditambahkan.", "id" => $db->lastInsertId()));
                } else {
                    http_response_code(503); 
                    echo json_encode(array("message" => "Gagal menambahkan pelanggan karena masalah layanan."));
                }
            } catch (PDOException $e) {
                // Kode 23000 adalah kode SQLSTATE umum untuk Integrity constraint violation (misalnya UNIQUE/NOT NULL)
                if ($e->getCode() == 23000 || strpos($e->getMessage(), 'Duplicate entry') !== false) {
                    http_response_code(409); // 409 Conflict
                    echo json_encode(array("message" => "Gagal: Email sudah terdaftar di database (Data duplikat)."));
                } else {
                    // Error database tak terduga (Hapus detail error di lingkungan produksi)
                    http_response_code(500); 
                    echo json_encode(array("message" => "Error database tak terduga.", "details" => $e->getMessage()));
                }
            }

        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Data nama atau email pelanggan tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Pelanggan)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->name) && !empty($data->email)) {
            $query = "UPDATE customers SET name = :name, email = :email, phone = :phone WHERE id = :id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':email', $data->email);
            $stmt->bindParam(':phone', $data->phone);

            try {
                 if ($stmt->execute()) {
                    http_response_code(200); // 200 OK
                    echo json_encode(array("message" => "Pelanggan berhasil diupdate."));
                } else {
                    http_response_code(503);
                    echo json_encode(array("message" => "Gagal mengupdate pelanggan."));
                }
            } catch (PDOException $e) {
                 if ($e->getCode() == 23000 || strpos($e->getMessage(), 'Duplicate entry') !== false) {
                    http_response_code(409); // 409 Conflict
                    echo json_encode(array("message" => "Gagal: Email yang diupdate sudah digunakan oleh pelanggan lain."));
                } else {
                    http_response_code(500); 
                    echo json_encode(array("message" => "Error database tak terduga saat update.", "details" => $e->getMessage()));
                }
            }

        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau data pelanggan (nama/email) tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Pelanggan)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM customers WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            try {
                if ($stmt->execute()) {
                    http_response_code(200);
                    echo json_encode(array("message" => "Pelanggan berhasil dihapus."));
                } else {
                    http_response_code(503);
                    echo json_encode(array("message" => "Gagal menghapus pelanggan."));
                }
            } catch (PDOException $e) {
                // Tangani Foreign Key Constraint Violation (Kode 23000 atau pesan spesifik)
                if (strpos($e->getMessage(), 'a foreign key constraint fails') !== false || $e->getCode() == 23000) {
                     http_response_code(409); // 409 Conflict
                     echo json_encode(array("message" => "Gagal menghapus pelanggan. Pelanggan ini masih memiliki pesanan yang terhubung."));
                } else {
                     http_response_code(500); 
                     echo json_encode(array("message" => "Error database saat delete.", "details" => $e->getMessage()));
                }
            }

        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID pelanggan tidak ditemukan."));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed."));
        break;
}
?>