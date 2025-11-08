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
        // **READ (Semua Role atau Role Spesifik)**
        
        // Cek jika ID diberikan (Untuk GET Role Spesifik)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT id, role_name FROM roles WHERE id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Role tidak ditemukan."));
            }
            break;
        }

        // GET Semua Role
        $query = "SELECT id, role_name FROM roles ORDER BY role_name ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $roles_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $role_item = array(
                "id" => $id,
                "role_name" => $role_name
            );
            array_push($roles_arr, $role_item);
        }
        
        http_response_code(200);
        // Penting: Data ini akan digunakan oleh user-form.html untuk mengisi dropdown
        echo json_encode($roles_arr); 
        break;

    case 'POST':
        // **CREATE (Role Baru)**
        if (!empty($data->role_name)) {
            $query = "INSERT INTO roles (role_name) VALUES (:role_name)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':role_name', $data->role_name);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Role berhasil ditambahkan.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal menambahkan role."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Nama role tidak boleh kosong."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Role)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->role_name)) {
            $query = "UPDATE roles SET role_name = :role_name WHERE id = :id";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':role_name', $data->role_name);

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Role berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate role."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID atau nama role tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Role)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM roles WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Role berhasil dihapus."));
            } else {
                // Biasanya gagal jika role masih digunakan oleh tabel 'users' (Foreign Key Constraint)
                http_response_code(409); // 409 Conflict
                echo json_encode(array("message" => "Gagal menghapus role. Role masih terhubung dengan pengguna (Foreign Key Constraint)."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID role tidak ditemukan."));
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