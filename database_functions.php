<?php
require_once 'config.php';

class DatabaseFunctions {
    private $pdo;
    
    public function __construct() {
        $this->pdo = getDBConnection();
    }
    
    // АВТОРИЗАЦИЯ
    public function authenticateUser($login, $password) {
        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE login = ? AND password = ? AND is_active = 1");
        $stmt->execute([$login, $password]);
        $user = $stmt->fetch();
        
        if ($user) {
            // Обновляем время последнего входа
            $updateStmt = $this->pdo->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
            $updateStmt->execute([$user['id']]);
            
            // Сохраняем в сессию
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_login'] = $user['login'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_role'] = $user['role'];
            
            return $user;
        }
        return false;
    }
    
    // СМЕНЫ
    public function getCurrentShift($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM shifts WHERE user_id = ? AND is_closed = 0 ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$userId]);
        return $stmt->fetch();
    }
    
    public function createShift($userId, $date, $shiftType, $adminName, $startCash = 0) {
        $stmt = $this->pdo->prepare("INSERT INTO shifts (user_id, date, shift_type, admin_name, start_cash) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$userId, $date, $shiftType, $adminName, $startCash]);
        return $this->pdo->lastInsertId();
    }
    
    public function updateShift($shiftId, $data) {
        $fields = [];
        $values = [];
        
        foreach ($data as $key => $value) {
            $fields[] = "$key = ?";
            $values[] = $value;
        }
        $values[] = $shiftId;
        
        $sql = "UPDATE shifts SET " . implode(', ', $fields) . " WHERE id = ?";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($values);
    }
    
    public function closeShift($shiftId, $comment = '') {
        $stmt = $this->pdo->prepare("UPDATE shifts SET is_closed = 1, comment = ? WHERE id = ?");
        return $stmt->execute([$comment, $shiftId]);
    }
    
    // АДМИНЫ
    public function getAdmins($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM admins WHERE user_id = ? ORDER BY name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function addAdmin($userId, $name, $dayPerk = null, $nightPerk = null) {
        $stmt = $this->pdo->prepare("INSERT INTO admins (user_id, name, day_perk, night_perk) VALUES (?, ?, ?, ?)");
        return $stmt->execute([$userId, $name, $dayPerk, $nightPerk]);
    }
    
    public function deleteAdmin($adminId, $userId) {
        $stmt = $this->pdo->prepare("DELETE FROM admins WHERE id = ? AND user_id = ?");
        return $stmt->execute([$adminId, $userId]);
    }
    
    // БОНУСЫ
    public function getBonuses($shiftId) {
        $stmt = $this->pdo->prepare("SELECT * FROM bonuses WHERE shift_id = ? ORDER BY created_at DESC");
        $stmt->execute([$shiftId]);
        return $stmt->fetchAll();
    }
    
    public function addBonus($shiftId, $amount, $reason, $nickname) {
        $stmt = $this->pdo->prepare("INSERT INTO bonuses (shift_id, amount, reason, nickname) VALUES (?, ?, ?, ?)");
        return $stmt->execute([$shiftId, $amount, $reason, $nickname]);
    }
    
    public function deleteBonus($bonusId, $shiftId) {
        $stmt = $this->pdo->prepare("DELETE FROM bonuses WHERE id = ? AND shift_id = ?");
        return $stmt->execute([$bonusId, $shiftId]);
    }
    
    // ВОЗВРАТЫ
    public function getReturns($shiftId) {
        $stmt = $this->pdo->prepare("SELECT * FROM returns WHERE shift_id = ? ORDER BY created_at DESC");
        $stmt->execute([$shiftId]);
        return $stmt->fetchAll();
    }
    
    public function addReturn($shiftId, $cashAmount, $cashlessAmount, $reason, $nickname) {
        $stmt = $this->pdo->prepare("INSERT INTO returns (shift_id, cash_amount, cashless_amount, reason, nickname) VALUES (?, ?, ?, ?, ?)");
        return $stmt->execute([$shiftId, $cashAmount, $cashlessAmount, $reason, $nickname]);
    }
    
    public function deleteReturn($returnId, $shiftId) {
        $stmt = $this->pdo->prepare("DELETE FROM returns WHERE id = ? AND shift_id = ?");
        return $stmt->execute([$returnId, $shiftId]);
    }
    
    // ТОВАРЫ БАРА
    public function getBarItems($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM bar_items WHERE user_id = ? ORDER BY name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function addBarItem($userId, $name, $price, $cashQuantity = 0, $cashlessQuantity = 0) {
        $stmt = $this->pdo->prepare("INSERT INTO bar_items (user_id, name, price, cash_quantity, cashless_quantity) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE price = VALUES(price), cash_quantity = cash_quantity + VALUES(cash_quantity), cashless_quantity = cashless_quantity + VALUES(cashless_quantity)");
        return $stmt->execute([$userId, $name, $price, $cashQuantity, $cashlessQuantity]);
    }
    
    public function updateBarItemQuantity($itemId, $cashQuantity, $cashlessQuantity) {
        $stmt = $this->pdo->prepare("UPDATE bar_items SET cash_quantity = ?, cashless_quantity = ? WHERE id = ?");
        return $stmt->execute([$cashQuantity, $cashlessQuantity, $itemId]);
    }
    
    public function deleteBarItem($itemId, $userId) {
        $stmt = $this->pdo->prepare("DELETE FROM bar_items WHERE id = ? AND user_id = ?");
        return $stmt->execute([$itemId, $userId]);
    }
    
    // ПАКЕТЫ
    public function getPackages($shiftId) {
        $stmt = $this->pdo->prepare("SELECT * FROM packages WHERE shift_id = ?");
        $stmt->execute([$shiftId]);
        return $stmt->fetch();
    }
    
    public function updatePackages($shiftId, $hours5Quantity, $nightQuantity) {
        $stmt = $this->pdo->prepare("INSERT INTO packages (shift_id, hours5_quantity, night_quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE hours5_quantity = VALUES(hours5_quantity), night_quantity = VALUES(night_quantity)");
        return $stmt->execute([$shiftId, $hours5Quantity, $nightQuantity]);
    }
    
    // ЖУРНАЛ ПРИЁМКИ
    public function getJournalEntries($userId, $date = null, $shiftType = null) {
        $sql = "SELECT * FROM journal_entries WHERE user_id = ?";
        $params = [$userId];
        
        if ($date) {
            $sql .= " AND date = ?";
            $params[] = $date;
        }
        
        if ($shiftType) {
            $sql .= " AND shift_type = ?";
            $params[] = $shiftType;
        }
        
        $sql .= " ORDER BY created_at DESC";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }
    
    public function addJournalEntry($userId, $date, $shiftType, $adminName, $productName, $quantity, $price = 0) {
        $stmt = $this->pdo->prepare("INSERT INTO journal_entries (user_id, date, shift_type, admin_name, product_name, quantity, price) VALUES (?, ?, ?, ?, ?, ?, ?)");
        return $stmt->execute([$userId, $date, $shiftType, $adminName, $productName, $quantity, $price]);
    }
    
    public function updateJournalEntry($entryId, $quantity, $price) {
        $stmt = $this->pdo->prepare("UPDATE journal_entries SET quantity = ?, price = ? WHERE id = ?");
        return $stmt->execute([$quantity, $price, $entryId]);
    }
    
    public function deleteJournalEntry($entryId, $userId) {
        $stmt = $this->pdo->prepare("DELETE FROM journal_entries WHERE id = ? AND user_id = ?");
        return $stmt->execute([$entryId, $userId]);
    }
    
    // ИНВЕНТАРЬ
    public function getInventory($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM inventory WHERE user_id = ? ORDER BY product_name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function updateInventoryItem($userId, $productName, $data) {
        $fields = [];
        $values = [];
        
        foreach ($data as $key => $value) {
            $fields[] = "$key = ?";
            $values[] = $value;
        }
        $values[] = $userId;
        $values[] = $productName;
        
        $sql = "INSERT INTO inventory (user_id, product_name, " . implode(', ', array_keys($data)) . ") VALUES (?, ?, " . str_repeat('?, ', count($data) - 1) . "?) ON DUPLICATE KEY UPDATE " . implode(', ', $fields);
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($values);
    }
    
    // ЖУРНАЛ СМЕН (LEDGER)
    public function getShiftLedger($userId, $dateFrom = null, $dateTo = null) {
        $sql = "SELECT * FROM shift_ledger WHERE user_id = ?";
        $params = [$userId];
        
        if ($dateFrom) {
            $sql .= " AND date >= ?";
            $params[] = $dateFrom;
        }
        
        if ($dateTo) {
            $sql .= " AND date <= ?";
            $params[] = $dateTo;
        }
        
        $sql .= " ORDER BY date DESC, shift_type";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }
    
    public function addShiftLedgerEntry($userId, $date, $dayOfWeek, $shiftType, $adminName, $data) {
        $fields = ['user_id', 'date', 'day_of_week', 'shift_type', 'admin_name'];
        $values = [$userId, $date, $dayOfWeek, $shiftType, $adminName];
        $placeholders = ['?', '?', '?', '?', '?'];
        
        foreach ($data as $key => $value) {
            $fields[] = $key;
            $values[] = $value;
            $placeholders[] = '?';
        }
        
        $sql = "INSERT INTO shift_ledger (" . implode(', ', $fields) . ") VALUES (" . implode(', ', $placeholders) . ")";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($values);
    }
    
    // ОТЧЁТЫ
    public function getShiftReport($shiftId) {
        $shift = $this->pdo->prepare("SELECT * FROM shifts WHERE id = ?");
        $shift->execute([$shiftId]);
        $shiftData = $shift->fetch();
        
        if (!$shiftData) return null;
        
        $bonuses = $this->getBonuses($shiftId);
        $returns = $this->getReturns($shiftId);
        $packages = $this->getPackages($shiftId);
        $barItems = $this->getBarItems($shiftData['user_id']);
        
        return [
            'shift' => $shiftData,
            'bonuses' => $bonuses,
            'returns' => $returns,
            'packages' => $packages,
            'barItems' => $barItems
        ];
    }
    
    // АДМИНСКИЕ ФУНКЦИИ
    public function getAllClubs() {
        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY name");
        $stmt->execute();
        return $stmt->fetchAll();
    }
    
    public function getClubStats($userId) {
        // Активные смены
        $activeShifts = $this->pdo->prepare("SELECT COUNT(*) as count FROM shifts WHERE user_id = ? AND is_closed = 0");
        $activeShifts->execute([$userId]);
        $activeShiftsCount = $activeShifts->fetch()['count'];
        
        // Общая выручка
        $totalRevenue = $this->pdo->prepare("SELECT SUM(total_revenue) as total FROM shifts WHERE user_id = ? AND is_closed = 1");
        $totalRevenue->execute([$userId]);
        $totalRevenueAmount = $totalRevenue->fetch()['total'] ?? 0;
        
        // Количество админов
        $adminsCount = $this->pdo->prepare("SELECT COUNT(*) as count FROM admins WHERE user_id = ?");
        $adminsCount->execute([$userId]);
        $adminsCountResult = $adminsCount->fetch()['count'];
        
        // Последняя активность
        $lastActivity = $this->pdo->prepare("SELECT MAX(updated_at) as last_activity FROM shifts WHERE user_id = ?");
        $lastActivity->execute([$userId]);
        $lastActivityResult = $lastActivity->fetch()['last_activity'];
        
        return [
            'active_shifts' => $activeShiftsCount,
            'total_revenue' => $totalRevenueAmount,
            'admins_count' => $adminsCountResult,
            'last_activity' => $lastActivityResult
        ];
    }
    
    public function getClubShifts($userId, $limit = 10) {
        $stmt = $this->pdo->prepare("SELECT * FROM shifts WHERE user_id = ? ORDER BY created_at DESC LIMIT ?");
        $stmt->execute([$userId, $limit]);
        return $stmt->fetchAll();
    }
    
    public function getClubAdmins($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM admins WHERE user_id = ? ORDER BY name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function getClubJournalEntries($userId, $limit = 20) {
        $stmt = $this->pdo->prepare("SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT ?");
        $stmt->execute([$userId, $limit]);
        return $stmt->fetchAll();
    }
    
    public function getClubInventory($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM inventory WHERE user_id = ? ORDER BY product_name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function getClubBarItems($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM bar_items WHERE user_id = ? ORDER BY name");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    public function getClubShiftLedger($userId, $limit = 20) {
        $stmt = $this->pdo->prepare("SELECT * FROM shift_ledger WHERE user_id = ? ORDER BY date DESC LIMIT ?");
        $stmt->execute([$userId, $limit]);
        return $stmt->fetchAll();
    }
    
    public function getOverallStats() {
        // Общее количество клубов
        $totalClubs = $this->pdo->prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
        $totalClubs->execute();
        $totalClubsCount = $totalClubs->fetch()['count'];
        
        // Активные смены
        $activeShifts = $this->pdo->prepare("SELECT COUNT(*) as count FROM shifts WHERE is_closed = 0");
        $activeShifts->execute();
        $activeShiftsCount = $activeShifts->fetch()['count'];
        
        // Общая выручка
        $totalRevenue = $this->pdo->prepare("SELECT SUM(total_revenue) as total FROM shifts WHERE is_closed = 1");
        $totalRevenue->execute();
        $totalRevenueAmount = $totalRevenue->fetch()['total'] ?? 0;
        
        // Общее количество админов
        $totalAdmins = $this->pdo->prepare("SELECT COUNT(*) as count FROM admins");
        $totalAdmins->execute();
        $totalAdminsCount = $totalAdmins->fetch()['count'];
        
        return [
            'total_clubs' => $totalClubsCount,
            'active_shifts' => $activeShiftsCount,
            'total_revenue' => $totalRevenueAmount,
            'total_admins' => $totalAdminsCount
        ];
    }
    
    public function getClubDetailedData($userId) {
        $club = $this->pdo->prepare("SELECT * FROM users WHERE id = ?");
        $club->execute([$userId]);
        $clubData = $club->fetch();
        
        if (!$clubData) return null;
        
        $stats = $this->getClubStats($userId);
        $shifts = $this->getClubShifts($userId, 50);
        $admins = $this->getClubAdmins($userId);
        $journalEntries = $this->getClubJournalEntries($userId, 50);
        $inventory = $this->getClubInventory($userId);
        $barItems = $this->getClubBarItems($userId);
        $shiftLedger = $this->getClubShiftLedger($userId, 50);
        
        return [
            'club' => $clubData,
            'stats' => $stats,
            'shifts' => $shifts,
            'admins' => $admins,
            'journal_entries' => $journalEntries,
            'inventory' => $inventory,
            'bar_items' => $barItems,
            'shift_ledger' => $shiftLedger
        ];
    }
    
    // АДМИНИСТРАТОРЫ
    public function getAdmins($userId) {
        $stmt = $this->pdo->prepare("SELECT * FROM admins WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function saveAdmin($userId, $name, $dayPerk = null, $nightPerk = null) {
        try {
            $stmt = $this->pdo->prepare("
                INSERT INTO admins (user_id, name, day_perk, night_perk) 
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                day_perk = VALUES(day_perk), 
                night_perk = VALUES(night_perk)
            ");
            return $stmt->execute([$userId, $name, $dayPerk, $nightPerk]);
        } catch (Exception $e) {
            error_log("Error saving admin: " . $e->getMessage());
            return false;
        }
    }
    
    public function deleteAdmin($userId, $name) {
        try {
            $stmt = $this->pdo->prepare("DELETE FROM admins WHERE user_id = ? AND name = ?");
            return $stmt->execute([$userId, $name]);
        } catch (Exception $e) {
            error_log("Error deleting admin: " . $e->getMessage());
            return false;
        }
    }
    
    // СМЕНЫ
    public function saveShift($shiftData) {
        try {
            $stmt = $this->pdo->prepare("
                INSERT INTO shifts (
                    user_id, date, shift_type, admin_name, start_cash, 
                    cash_revenue, cashless_revenue, yookassa_revenue, 
                    total_revenue, end_cash, fact_cash, result_cash, 
                    comment, is_closed
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            return $stmt->execute([
                $shiftData['user_id'],
                $shiftData['date'],
                $shiftData['shift_type'],
                $shiftData['admin_name'],
                $shiftData['start_cash'],
                $shiftData['cash_revenue'],
                $shiftData['cashless_revenue'],
                $shiftData['yookassa_revenue'],
                $shiftData['total_revenue'],
                $shiftData['end_cash'],
                $shiftData['fact_cash'],
                $shiftData['result_cash'],
                $shiftData['comment'],
                $shiftData['is_closed']
            ]);
        } catch (Exception $e) {
            error_log("Error saving shift: " . $e->getMessage());
            return false;
        }
    }
}
?>
