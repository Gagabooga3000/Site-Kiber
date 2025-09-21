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

$db = new DatabaseFunctions();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        // АВТОРИЗАЦИЯ
        case 'login':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $input = json_decode(file_get_contents('php://input'), true);
            $login = $input['login'] ?? '';
            $password = $input['password'] ?? '';
            
            if (empty($login) || empty($password)) {
                sendJSON(['error' => 'Логин и пароль обязательны'], 400);
            }
            
            try {
                $user = $db->authenticateUser($login, $password);
                if ($user) {
                    sendJSON([
                        'success' => true,
                        'user' => [
                            'id' => $user['id'],
                            'login' => $user['login'],
                            'name' => $user['name'],
                            'role' => $user['role']
                        ]
                    ]);
                } else {
                    sendJSON(['error' => 'Неверный логин или пароль'], 401);
                }
            } catch (Exception $e) {
                error_log("Login error: " . $e->getMessage());
                sendJSON(['error' => 'Ошибка авторизации'], 500);
            }
            break;
            
        case 'logout':
            session_destroy();
            sendJSON(['success' => true]);
            break;
            
        // СМЕНЫ
        case 'getCurrentShift':
            $userId = checkAuth();
            $shift = $db->getCurrentShift($userId);
            sendJSON(['shift' => $shift]);
            break;
            
        case 'createShift':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $shiftId = $db->createShift(
                $userId,
                $input['date'],
                $input['shift_type'],
                $input['admin_name'],
                $input['start_cash'] ?? 0
            );
            
            sendJSON(['success' => true, 'shift_id' => $shiftId]);
            break;
            
        case 'updateShift':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            $shiftId = $input['shift_id'];
            
            unset($input['shift_id']);
            $result = $db->updateShift($shiftId, $input);
            
            sendJSON(['success' => $result]);
            break;
            
        case 'closeShift':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->closeShift($input['shift_id'], $input['comment'] ?? '');
            sendJSON(['success' => $result]);
            break;
            
        // АДМИНЫ
        case 'getAdmins':
            $userId = checkAuth();
            $admins = $db->getAdmins($userId);
            sendJSON(['admins' => $admins]);
            break;
            
        case 'addAdmin':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addAdmin(
                $userId,
                $input['name'],
                $input['day_perk'] ?? null,
                $input['night_perk'] ?? null
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteAdmin':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteAdmin($input['admin_id'], $userId);
            sendJSON(['success' => $result]);
            break;
            
        // БОНУСЫ
        case 'getBonuses':
            $userId = checkAuth();
            $shiftId = $_GET['shift_id'] ?? null;
            
            if (!$shiftId) {
                sendJSON(['error' => 'ID смены обязателен'], 400);
            }
            
            $bonuses = $db->getBonuses($shiftId);
            sendJSON(['bonuses' => $bonuses]);
            break;
            
        case 'addBonus':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addBonus(
                $input['shift_id'],
                $input['amount'],
                $input['reason'],
                $input['nickname']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteBonus':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteBonus($input['bonus_id'], $input['shift_id']);
            sendJSON(['success' => $result]);
            break;
            
        // ВОЗВРАТЫ
        case 'getReturns':
            $userId = checkAuth();
            $shiftId = $_GET['shift_id'] ?? null;
            
            if (!$shiftId) {
                sendJSON(['error' => 'ID смены обязателен'], 400);
            }
            
            $returns = $db->getReturns($shiftId);
            sendJSON(['returns' => $returns]);
            break;
            
        case 'addReturn':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addReturn(
                $input['shift_id'],
                $input['cash_amount'] ?? 0,
                $input['cashless_amount'] ?? 0,
                $input['reason'],
                $input['nickname']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteReturn':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteReturn($input['return_id'], $input['shift_id']);
            sendJSON(['success' => $result]);
            break;
            
        // ТОВАРЫ БАРА
        case 'getBarItems':
            $userId = checkAuth();
            $items = $db->getBarItems($userId);
            sendJSON(['items' => $items]);
            break;
            
        case 'addBarItem':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addBarItem(
                $userId,
                $input['name'],
                $input['price'],
                $input['cash_quantity'] ?? 0,
                $input['cashless_quantity'] ?? 0
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'updateBarItemQuantity':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->updateBarItemQuantity(
                $input['item_id'],
                $input['cash_quantity'],
                $input['cashless_quantity']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteBarItem':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteBarItem($input['item_id'], $userId);
            sendJSON(['success' => $result]);
            break;
            
        // ПАКЕТЫ
        case 'getPackages':
            $userId = checkAuth();
            $shiftId = $_GET['shift_id'] ?? null;
            
            if (!$shiftId) {
                sendJSON(['error' => 'ID смены обязателен'], 400);
            }
            
            $packages = $db->getPackages($shiftId);
            sendJSON(['packages' => $packages]);
            break;
            
        case 'updatePackages':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->updatePackages(
                $input['shift_id'],
                $input['hours5_quantity'] ?? 0,
                $input['night_quantity'] ?? 0
            );
            
            sendJSON(['success' => $result]);
            break;
            
        // ЖУРНАЛ ПРИЁМКИ
        case 'getJournalEntries':
            $userId = checkAuth();
            $date = $_GET['date'] ?? null;
            $shiftType = $_GET['shift_type'] ?? null;
            
            $entries = $db->getJournalEntries($userId, $date, $shiftType);
            sendJSON(['entries' => $entries]);
            break;
            
        case 'addJournalEntry':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addJournalEntry(
                $userId,
                $input['date'],
                $input['shift_type'],
                $input['admin_name'],
                $input['product_name'],
                $input['quantity'],
                $input['price'] ?? 0
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'updateJournalEntry':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->updateJournalEntry(
                $input['entry_id'],
                $input['quantity'],
                $input['price']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteJournalEntry':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteJournalEntry($input['entry_id'], $userId);
            sendJSON(['success' => $result]);
            break;
            
        // ИНВЕНТАРЬ
        case 'getInventory':
            $userId = checkAuth();
            $inventory = $db->getInventory($userId);
            sendJSON(['inventory' => $inventory]);
            break;
            
        case 'updateInventoryItem':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->updateInventoryItem(
                $userId,
                $input['product_name'],
                $input['data']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        // ЖУРНАЛ СМЕН
        case 'getShiftLedger':
            $userId = checkAuth();
            $dateFrom = $_GET['date_from'] ?? null;
            $dateTo = $_GET['date_to'] ?? null;
            
            $ledger = $db->getShiftLedger($userId, $dateFrom, $dateTo);
            sendJSON(['ledger' => $ledger]);
            break;
            
        case 'addShiftLedgerEntry':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->addShiftLedgerEntry(
                $userId,
                $input['date'],
                $input['day_of_week'],
                $input['shift_type'],
                $input['admin_name'],
                $input['data']
            );
            
            sendJSON(['success' => $result]);
            break;
            
        // ОТЧЁТЫ
        case 'getShiftReport':
            $userId = checkAuth();
            $shiftId = $_GET['shift_id'] ?? null;
            
            if (!$shiftId) {
                sendJSON(['error' => 'ID смены обязателен'], 400);
            }
            
            $report = $db->getShiftReport($shiftId);
            sendJSON(['report' => $report]);
            break;
            
        // АДМИНИСТРАТОРЫ
        case 'getAdmins':
            $userId = checkAuth();
            $admins = $db->getAdmins($userId);
            sendJSON(['admins' => $admins]);
            break;
            
        case 'saveAdmin':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->saveAdmin(
                $userId,
                $input['name'],
                $input['day_perk'] ?? null,
                $input['night_perk'] ?? null
            );
            
            sendJSON(['success' => $result]);
            break;
            
        case 'deleteAdmin':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $userId = checkAuth();
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->deleteAdmin($userId, $input['name']);
            sendJSON(['success' => $result]);
            break;
            
        // СМЕНЫ
        case 'saveShift':
            if ($method !== 'POST') {
                sendJSON(['error' => 'Метод не поддерживается'], 405);
            }
            
            $input = json_decode(file_get_contents('php://input'), true);
            
            $result = $db->saveShift($input['data']);
            sendJSON(['success' => $result]);
            break;
            
        default:
            sendJSON(['error' => 'Неизвестное действие'], 404);
    }
    
} catch (Exception $e) {
    error_log("API Error: " . $e->getMessage());
    sendJSON(['error' => 'Внутренняя ошибка сервера'], 500);
}
?>

