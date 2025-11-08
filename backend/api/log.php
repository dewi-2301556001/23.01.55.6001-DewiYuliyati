<?php
// Mengambil konfigurasi database dan CORS
include_once '../config/database.php';

// Inisialisasi koneksi
$database = new Database();
$db = $database->getConnection();

// Mendapatkan metode request HTTP
$method = $_SERVER['REQUEST_METHOD'];
// Data POST/PUT tidak diperlukan untuk tabel ini

switch ($method) {
    case 'GET':
        // **READ (Semua Catatan Aktivitas)**
        
        // Mengambil log dan nama pengguna yang melakukan aktivitas
        $query = "SELECT l.id, l.user_id, u.username, l.activity, l.timestamp 
                  FROM logs l 
                  LEFT JOIN users u ON l.user_id = u.id 
                  ORDER BY l.timestamp DESC 
                  LIMIT 200"; // Batasi hingga 200 log terbaru untuk kinerja
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $logs_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $log_item = array(
                "id" => $id,
                "user_id" => $user_id,
                "username" => $username ?? 'System/N/A', // Jika user_id NULL, asumsikan Sistem
                "activity" => $activity,
                "timestamp" => $timestamp
            );
            array_push($logs_arr, $log_item);
        }
        
        http_response_code(200);
        echo json_encode($logs_arr);
        break;

    case 'OPTIONS':
        // Untuk preflight request CORS
        http_response_code(200);
        break;

    // Kami secara eksplisit memblokir POST, PUT, DELETE dari frontend
    case 'POST':
    case 'PUT':
    case 'PATCH':
    case 'DELETE':
        http_response_code(405); // 405 Method Not Allowed
        echo json_encode(array("message" => "Operasi CREATE/UPDATE/DELETE tidak diizinkan untuk log aktivitas."));
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed."));
        break;
}
?>