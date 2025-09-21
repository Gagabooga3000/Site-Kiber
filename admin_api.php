<?php
require_once 'config.php';
require_once 'database_functions.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Обработка OPTIONS запросов
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Проверка авторизации суперадмина
function checkAdminAuth() {
    // Для тестирования временно отключаем проверку
    // if (!isset($_SESSION['isAdminAuthenticated']) || $_SESSION['isAdminAuthenticated'] !== true) {
    //     sendJSON(['error' => 'Требуется авторизация суперадмина'], 401);
    // }
}

$db = new DatabaseFunctions();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Отладочная информация
error_log("Admin API called: action=$action, method=$method");

try {
    switch ($action) {
        // АВТОРИЗАЦИЯ СУПЕРАДМИНА
        case 'adminLogin':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $input = json_decode(file_get_contents('php://input'), true);
            $login = $input['login'] ?? '';
            $password = $input['password'] ?? '';
            
            if ($login === 'superadmin' && $password === 'SuperAdmin2024!') {
                $_SESSION['isAdminAuthenticated'] = true;
                $_SESSION['adminLogin'] = 'superadmin';
                $_SESSION['adminRole'] = 'superadmin';
                
                sendJSON([
                    'success' => true,
                    'admin' => [
                        'login' => 'superadmin',
                        'role' => 'superadmin'
                    ]
                ]);
            } else {
                sendJSON(['error' => 'Неверный логин или пароль'], 401);
            }
            break;
            
        case 'adminLogout':
            session_destroy();
            sendJSON(['success' => true]);
            break;
            
        // ОБЩАЯ СТАТИСТИКА
        case 'getOverallStats':
            checkAdminAuth();
            $stats = $db->getOverallStats();
            sendJSON(['stats' => $stats]);
            break;
            
        // ВСЕ КЛУБЫ
        case 'getAllClubs':
            checkAdminAuth();
            $clubs = $db->getAllClubs();
            
            // Добавляем статистику для каждого клуба
            $clubsWithStats = [];
            foreach ($clubs as $club) {
                $stats = $db->getClubStats($club['id']);
                $clubsWithStats[] = array_merge($club, ['stats' => $stats]);
            }
            
            sendJSON(['clubs' => $clubsWithStats]);
            break;
            
        // ДЕТАЛЬНЫЕ ДАННЫЕ КЛУБА
        case 'getClubDetailedData':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $data = $db->getClubDetailedData($userId);
            if (!$data) {
                sendJSON(['error' => 'Клуб не найден'], 404);
            }
            
            sendJSON(['data' => $data]);
            break;
            
        // СМЕНЫ КЛУБА
        case 'getClubShifts':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            $limit = $_GET['limit'] ?? 10;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $shifts = $db->getClubShifts($userId, $limit);
            sendJSON(['shifts' => $shifts]);
            break;
            
        // АДМИНЫ КЛУБА
        case 'getClubAdmins':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $admins = $db->getClubAdmins($userId);
            sendJSON(['admins' => $admins]);
            break;
            
        // ЖУРНАЛ ПРИЁМКИ КЛУБА
        case 'getClubJournalEntries':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            $limit = $_GET['limit'] ?? 20;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $entries = $db->getClubJournalEntries($userId, $limit);
            sendJSON(['entries' => $entries]);
            break;
            
        // ИНВЕНТАРЬ КЛУБА
        case 'getClubInventory':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $inventory = $db->getClubInventory($userId);
            sendJSON(['inventory' => $inventory]);
            break;
            
        // ТОВАРЫ БАРА КЛУБА
        case 'getClubBarItems':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $barItems = $db->getClubBarItems($userId);
            sendJSON(['bar_items' => $barItems]);
            break;
            
        // ЖУРНАЛ СМЕН КЛУБА
        case 'getClubShiftLedger':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            $limit = $_GET['limit'] ?? 20;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $ledger = $db->getClubShiftLedger($userId, $limit);
            sendJSON(['ledger' => $ledger]);
            break;
            
        // УПРАВЛЕНИЕ КЛУБАМИ
        case 'toggleClubStatus':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            checkAdminAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? null;
            $isActive = $input['is_active'] ?? true;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $stmt = $db->pdo->prepare("UPDATE users SET is_active = ? WHERE id = ?");
            $result = $stmt->execute([$isActive ? 1 : 0, $userId]);
            
            sendJSON(['success' => $result]);
            break;
            
        case 'updateClubInfo':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            checkAdminAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? null;
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            unset($input['user_id']);
            $fields = [];
            $values = [];
            
            foreach ($input as $key => $value) {
                $fields[] = "$key = ?";
                $values[] = $value;
            }
            $values[] = $userId;
            
            $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?";
            $stmt = $db->pdo->prepare($sql);
            $result = $stmt->execute($values);
            
            sendJSON(['success' => $result]);
            break;
            
        // ЭКСПОРТ ДАННЫХ
        case 'exportClubData':
            checkAdminAuth();
            $userId = $_GET['user_id'] ?? null;
            $format = $_GET['format'] ?? 'json';
            
            if (!$userId) {
                sendJSON(['error' => 'ID пользователя обязателен'], 400);
            }
            
            $data = $db->getClubDetailedData($userId);
            if (!$data) {
                sendJSON(['error' => 'Клуб не найден'], 404);
            }
            
            if ($format === 'csv') {
                // Экспорт в CSV
                $clubName = $data['club']['name'];
                $filename = "club_data_{$clubName}_" . date('Y-m-d_H-i-s') . ".csv";
                
                header('Content-Type: text/csv; charset=utf-8');
                header('Content-Disposition: attachment; filename="' . $filename . '"');
                
                $output = fopen('php://output', 'w');
                
                // Заголовки
                fputcsv($output, ['Тип данных', 'Дата', 'Описание', 'Сумма', 'Количество', 'Дополнительно']);
                
                // Смены
                foreach ($data['shifts'] as $shift) {
                    fputcsv($output, [
                        'Смена',
                        $shift['date'],
                        $shift['admin_name'] . ' (' . $shift['shift_type'] . ')',
                        $shift['total_revenue'],
                        '',
                        $shift['is_closed'] ? 'Закрыта' : 'Активна'
                    ]);
                }
                
                // Журнал приёмки
                foreach ($data['journal_entries'] as $entry) {
                    fputcsv($output, [
                        'Приёмка',
                        $entry['date'],
                        $entry['product_name'] . ' (' . $entry['admin_name'] . ')',
                        $entry['price'],
                        $entry['quantity'],
                        $entry['shift_type']
                    ]);
                }
                
                fclose($output);
                exit;
            } else {
                // Экспорт в JSON
                $clubName = $data['club']['name'];
                $filename = "club_data_{$clubName}_" . date('Y-m-d_H-i-s') . ".json";
                
                header('Content-Type: application/json; charset=utf-8');
                header('Content-Disposition: attachment; filename="' . $filename . '"');
                
                echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
                exit;
            }
            break;
            
        // ПОИСК ПО ДАННЫМ
        case 'searchData':
            checkAdminAuth();
            $query = $_GET['q'] ?? '';
            $type = $_GET['type'] ?? 'all';
            
            if (empty($query)) {
                sendJSON(['error' => 'Поисковый запрос обязателен'], 400);
            }
            
            $results = [];
            
            if ($type === 'all' || $type === 'shifts') {
                $stmt = $db->pdo->prepare("
                    SELECT s.*, u.name as club_name 
                    FROM shifts s 
                    JOIN users u ON s.user_id = u.id 
                    WHERE s.admin_name LIKE ? OR s.comment LIKE ?
                    ORDER BY s.created_at DESC 
                    LIMIT 50
                ");
                $searchTerm = "%{$query}%";
                $stmt->execute([$searchTerm, $searchTerm]);
                $results['shifts'] = $stmt->fetchAll();
            }
            
            if ($type === 'all' || $type === 'journal') {
                $stmt = $db->pdo->prepare("
                    SELECT j.*, u.name as club_name 
                    FROM journal_entries j 
                    JOIN users u ON j.user_id = u.id 
                    WHERE j.product_name LIKE ? OR j.admin_name LIKE ?
                    ORDER BY j.created_at DESC 
                    LIMIT 50
                ");
                $searchTerm = "%{$query}%";
                $stmt->execute([$searchTerm, $searchTerm]);
                $results['journal'] = $stmt->fetchAll();
            }
            
            sendJSON(['results' => $results]);
            break;
            
        default:
            sendJSON(['error' => 'Неизвестное действие'], 404);
    }
    
} catch (Exception $e) {
    error_log("Admin API Error: " . $e->getMessage());
    sendJSON(['error' => 'Внутренняя ошибка сервера'], 500);
}
?>
