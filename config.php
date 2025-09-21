<?php
// Конфигурация базы данных
define('DB_HOST', 'localhost');
define('DB_NAME', 'u3085178_default');
define('DB_USER', 'u3085178_default');
define('DB_PASS', '0Q8e9sD8lWYFrwg6');
define('DB_CHARSET', 'utf8mb4');

// Настройки сессии
ini_set('session.cookie_httponly', 1);
ini_set('session.use_only_cookies', 1);
session_start();

// Функция подключения к базе данных
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $e) {
        error_log("Database connection error: " . $e->getMessage());
        die("Ошибка подключения к базе данных");
    }
}

// Функция для безопасного вывода JSON
function sendJSON($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// Функция для проверки авторизации
function checkAuth() {
    if (!isset($_SESSION['user_id']) || !isset($_SESSION['user_login'])) {
        sendJSON(['error' => 'Не авторизован'], 401);
    }
    return $_SESSION['user_id'];
}

// Функция для логирования
function logActivity($userId, $action, $details = '') {
    try {
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("INSERT INTO activity_log (user_id, action, details, created_at) VALUES (?, ?, ?, NOW())");
        $stmt->execute([$userId, $action, $details]);
    } catch (Exception $e) {
        error_log("Log activity error: " . $e->getMessage());
    }
}
?>

