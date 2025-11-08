<?php
// Sertakan koneksi database dan setup CORS dari file database.php
include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Mendapatkan metode request
$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input")); // Data dari frontend

switch ($method) {
    case 'GET':
        // **READ** - Mengambil semua data
        $query = "SELECT p.id, p.name, p.price, c.category_name FROM products p JOIN categories c ON p.category_id = c.id";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $products_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $product_item = array(
                "id" => $id,
                "name" => $name,
                "price" => $price,
                "category_name" => $category_name
            );
            array_push($products_arr, $product_item);
        }
        http_response_code(200);
        echo json_encode($products_arr);
        break;

    case 'POST':
        // **CREATE** - Menambah data
        if (!empty($data->name) && !empty($data->price) && !empty($data->category_id)) {
            $query = "INSERT INTO products (name, price, category_id) VALUES (:name, :price, :category_id)";
            $stmt = $db->prepare($query);
            // Membersihkan dan bind parameter
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':price', $data->price);
            $stmt->bindParam(':category_id', $data->category_id);

            if ($stmt->execute()) {
                http_response_code(201);
                echo json_encode(array("message" => "Product berhasil dibuat."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal membuat product."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Data tidak lengkap."));
        }
        break;

    case 'PUT':
    case 'PATCH':
        // **UPDATE** - Mengubah data
        // Ambil ID dari URL atau data PUT
        $id = isset($_GET['id']) ? $_GET['id'] : $data->id; 
        
        if (!empty($id) && !empty($data->name) && !empty($data->price)) {
            $query = "UPDATE products SET name = :name, price = :price, category_id = :category_id WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':price', $data->price);
            $stmt->bindParam(':category_id', $data->category_id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Product berhasil diupdate."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal mengupdate product."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Data atau ID tidak lengkap."));
        }
        break;

    case 'DELETE':
        // **DELETE** - Menghapus data
        // Ambil ID dari URL
        $id = isset($_GET['id']) ? $_GET['id'] : null;

        if ($id) {
            $query = "DELETE FROM products WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                http_response_code(200);
                echo json_encode(array("message" => "Product berhasil dihapus."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Gagal menghapus product."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID tidak ditemukan."));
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