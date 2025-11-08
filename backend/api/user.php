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
        // **READ (Semua Pengguna)**
        
        // Cek jika ID diberikan (Untuk GET Pengguna Spesifik)
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            // HINDARI mengambil kolom 'password' saat READ!
            $query = "SELECT u.id, u.username, u.role_id, r.role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = :id LIMIT 0,1";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($row) {
                http_response_code(200);
                echo json_encode($row);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Pengguna tidak ditemukan."));
            }
            break;
        }

        // GET Semua Pengguna (HINDARI Password)
        $query = "SELECT u.id, u.username, u.role_id, r.role_name FROM users u JOIN roles r ON u.role_id = r.id ORDER BY u.username ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $users_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $user_item = array(
                "id" => $id,
                "username" => $username,
                "role_id" => $role_id,
                "role_name" => $role_name
            );
            array_push($users_arr, $user_item);
        }
        
        http_response_code(200);
        echo json_encode($users_arr);
        break;

    case 'POST':
        // **CREATE (Pengguna Baru)**
        if (!empty($data->username) && !empty($data->password) && !empty($data->role_id)) {
            $query = "INSERT INTO users (username, password, role_id) VALUES (:username, :password, :role_id)";
            $stmt = $db->prepare($query);
            
            // 1. HASH PASSWORD untuk keamanan
            $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
            
            // Bind parameter
            $stmt->bindParam(':username', $data->username);
            $stmt->bindParam(':password', $hashed_password); // Simpan password yang sudah di-hash
            $stmt->bindParam(':role_id', $data->role_id);

            if ($stmt->execute()) {
                http_response_code(201); // 201 Created
                echo json_encode(array("message" => "Pengguna berhasil dibuat.", "id" => $db->lastInsertId()));
            } else {
                http_response_code(503); 
                echo json_encode(array("message" => "Gagal membuat pengguna. Pastikan Role ID valid."));
            }
        } else {
            http_response_code(400); // 400 Bad Request
            echo json_encode(array("message" => "Data pengguna (username, password, role_id) tidak lengkap."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE (Mengubah Pengguna)**
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->username) && !empty($data->role_id)) {
            
            // Cek apakah password baru dikirimkan
            $password_update = "";
            $params = [
                ':id' => $id,
                ':username' => $data->username,
                ':role_id' => $data->role_id
            ];

            if (!empty($data->password)) {
                // Jika password diisi, lakukan hashing dan tambahkan ke query/params
                $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
                $password_update = ", password = :password";
                $params[':password'] = $hashed_password;
            }
            
            $query = "UPDATE users SET username = :username, role_id = :role_id" . $password_update . " WHERE id = :id";
            $stmt = $db->prepare($query);
            
            // Bind semua parameter secara dinamis
            foreach($params as $key => &$val) {
                $stmt->bindParam($key, $val);
            }

            if ($stmt->execute()) {
                http_response_code(200); // 200 OK
                echo json_encode(array("message" => "Pengguna berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate pengguna. Pastikan Role ID valid."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID, username, atau role_id tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE (Menghapus Pengguna)**
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM users WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Pengguna berhasil dihapus."));
            } else {
                // Biasanya gagal jika pengguna terhubung ke tabel 'logs' atau 'orders'
                http_response_code(409); 
                echo json_encode(array("message" => "Gagal menghapus pengguna. Pengguna masih memiliki riwayat atau terhubung dengan tabel lain."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID pengguna tidak ditemukan."));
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