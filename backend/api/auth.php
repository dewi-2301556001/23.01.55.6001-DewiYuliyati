<?php
// Sertakan koneksi database dan setup CORS
include_once '../config/database.php';

// Atur header
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Periksa jika metode request adalah OPTIONS (untuk CORS preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Hanya proses jika metode adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("success" => false, "message" => "Method not allowed."));
    exit();
}

$database = new Database();
$db = $database->getConnection();

// Mendapatkan data yang dikirimkan melalui POST
$data = json_decode(file_get_contents("php://input"));

if (empty($data->username) || empty($data->password)) {
    http_response_code(400);
    echo json_encode(array("success" => false, "message" => "Harap masukkan username dan password."));
    exit();
}

$username = $data->username;
$password = $data->password;

// 1. Query untuk mengambil pengguna berdasarkan username
// PENTING: Ambil kolom 'password' yang ter-hash untuk diverifikasi!
$query = "SELECT u.id, u.username, u.password, r.role_name, r.id as role_id 
          FROM users u 
          JOIN roles r ON u.role_id = r.id 
          WHERE u.username = :username 
          LIMIT 1";

$stmt = $db->prepare($query);
$stmt->bindParam(':username', $username);
$stmt->execute();

if ($stmt->rowCount() > 0) {
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    $hashed_password = $row['password'];

    // 2. Verifikasi password menggunakan password_verify()
    if (password_verify($password, $hashed_password)) {
        
        // Login Sukses!
        http_response_code(200);
        echo json_encode(array(
            "success" => true,
            "message" => "Login berhasil.",
            "user_id" => $row['id'],
            "username" => $row['username'],
            "role_id" => $row['role_id'],
            "role_name" => $row['role_name']
        ));

    } else {
        // Password salah
        http_response_code(401); // 401 Unauthorized
        echo json_encode(array("success" => false, "message" => "Password salah."));
    }
} else {
    // Username tidak ditemukan
    http_response_code(401); // 401 Unauthorized
    echo json_encode(array("success" => false, "message" => "Username tidak ditemukan."));
}
?>