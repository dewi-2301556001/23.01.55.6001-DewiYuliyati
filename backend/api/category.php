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
        // **READ (Semua Kategori)**
        
        // Cek jika ID diberikan (Untuk GET Kategori Spesifik)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT id, category_name FROM categories WHERE id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Kategori tidak ditemukan."));
            }
            break;
        }

        // GET Semua Kategori
        $query = "SELECT id, category_name FROM categories ORDER BY category_name ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $categories_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $category_item = array(
                "id" => $id,
                "category_name" => $category_name
            );
            array_push($categories_arr, $category_item);
        }
        
        http_response_code(200);
        echo json_encode($categories_arr);
        break;

    case 'POST':
        // **CREATE (Kategori Baru)**
        if (!empty($data->category_name)) {
            $query = "INSERT INTO categories (category_name) VALUES (:category_name)";
            $stmt = $db->prepare($query);
            
            // Bind parameter
            $stmt->bindParam(':category_name', $data->category_name);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Kategori berhasil ditambahkan.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); // 503 Service Unavailable
                echo json_encode(array("message" => "Gagal menambahkan kategori."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Nama kategori tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Kategori)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->category_name)) {
            $query = "UPDATE categories SET category_name = :category_name WHERE id = :id";
            $stmt = $db->prepare($query);
            
            // Bind parameter
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':category_name', $data->category_name);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Kategori berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate kategori."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau nama kategori tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Kategori)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM categories WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Kategori berhasil dihapus."));
            } else {
                // Biasanya gagal jika kategori masih digunakan oleh tabel 'products' (Foreign Key Constraint)
                http_response_code(409); // 409 Conflict
                echo json_encode(array("message" => "Gagal menghapus kategori. Pastikan tidak ada produk yang menggunakan kategori ini."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID kategori tidak ditemukan."));
        }
        break;
        
    case 'OPTIONS':
        // Untuk preflight request CORS
        http_response_code(200);
        break;

    default:
        http_response_code(405); // 405 Method Not Allowed
        echo json_encode(array("message" => "Method not allowed."));
        break;
}
?>