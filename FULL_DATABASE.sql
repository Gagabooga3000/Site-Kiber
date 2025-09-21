-- =====================================================
-- ПОЛНЫЙ SQL КОД ДЛЯ СИСТЕМЫ УПРАВЛЕНИЯ СМЕНАМИ
-- =====================================================

-- Создание базы данных (если нужно)
-- CREATE DATABASE IF NOT EXISTS u3085178_default;
-- USE u3085178_default;

-- =====================================================
-- 1. ТАБЛИЦА ПОЛЬЗОВАТЕЛЕЙ (КЛУБЫ)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    region VARCHAR(100) NOT NULL,
    login VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_login (login),
    INDEX idx_active (is_active)
);

-- =====================================================
-- 2. ТАБЛИЦА СМЕН
-- =====================================================
CREATE TABLE IF NOT EXISTS shifts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    date DATE NOT NULL,
    shift_type ENUM('day', 'night') NOT NULL,
    admin_name VARCHAR(100) NOT NULL,
    start_cash DECIMAL(10,2) DEFAULT 0,
    cash_revenue DECIMAL(10,2) DEFAULT 0,
    cashless_revenue DECIMAL(10,2) DEFAULT 0,
    yookassa_revenue DECIMAL(10,2) DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0,
    encash DECIMAL(10,2) DEFAULT 0,
    end_cash DECIMAL(10,2) DEFAULT 0,
    fact_cash DECIMAL(10,2) DEFAULT 0,
    result_cash DECIMAL(10,2) DEFAULT 0,
    comment TEXT,
    is_closed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, date),
    INDEX idx_shift_type (shift_type),
    INDEX idx_date (date),
    INDEX idx_closed (is_closed)
);

-- =====================================================
-- 3. ТАБЛИЦА АДМИНИСТРАТОРОВ
-- =====================================================
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    day_perk VARCHAR(100),
    night_perk VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_admin_per_user (user_id, name),
    INDEX idx_user (user_id)
);

-- =====================================================
-- 4. ТАБЛИЦА БОНУСОВ
-- =====================================================
CREATE TABLE IF NOT EXISTS bonuses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shift_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    nickname VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE,
    INDEX idx_shift (shift_id),
    INDEX idx_date (created_at)
);

-- =====================================================
-- 5. ТАБЛИЦА ВОЗВРАТОВ
-- =====================================================
CREATE TABLE IF NOT EXISTS returns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shift_id INT NOT NULL,
    cash_amount DECIMAL(10,2) DEFAULT 0,
    cashless_amount DECIMAL(10,2) DEFAULT 0,
    reason VARCHAR(255) NOT NULL,
    nickname VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE,
    INDEX idx_shift (shift_id),
    INDEX idx_date (created_at)
);

-- =====================================================
-- 6. ТАБЛИЦА ТОВАРОВ БАРА
-- =====================================================
CREATE TABLE IF NOT EXISTS bar_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    cash_quantity INT DEFAULT 0,
    cashless_quantity INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_item_per_user (user_id, name),
    INDEX idx_user (user_id),
    INDEX idx_name (name)
);

-- =====================================================
-- 7. ТАБЛИЦА ПАКЕТОВ
-- =====================================================
CREATE TABLE IF NOT EXISTS packages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shift_id INT NOT NULL,
    hours5_quantity INT DEFAULT 0,
    night_quantity INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE,
    INDEX idx_shift (shift_id)
);

-- =====================================================
-- 8. ТАБЛИЦА ЖУРНАЛА ПРИЁМКИ
-- =====================================================
CREATE TABLE IF NOT EXISTS journal_entries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    date DATE NOT NULL,
    shift_type ENUM('day', 'night') NOT NULL,
    admin_name VARCHAR(100) NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, date),
    INDEX idx_date (date),
    INDEX idx_product (product_name)
);

-- =====================================================
-- 9. ТАБЛИЦА ИНВЕНТАРЯ
-- =====================================================
CREATE TABLE IF NOT EXISTS inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    opening_stock INT DEFAULT 0,
    incoming_stock INT DEFAULT 0,
    writeoff_stock INT DEFAULT 0,
    give_day_stock INT DEFAULT 0,
    give_night_stock INT DEFAULT 0,
    sold_stock INT DEFAULT 0,
    fridge_stock INT DEFAULT 0,
    warehouse_stock INT DEFAULT 0,
    min_stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_per_user (user_id, product_name),
    INDEX idx_user (user_id),
    INDEX idx_product (product_name)
);

-- =====================================================
-- 10. ТАБЛИЦА ЖУРНАЛА СМЕН
-- =====================================================
CREATE TABLE IF NOT EXISTS shift_ledger (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    date DATE NOT NULL,
    day_of_week VARCHAR(20) NOT NULL,
    shift_type ENUM('day', 'night') NOT NULL,
    admin_name VARCHAR(100) NOT NULL,
    start_cash DECIMAL(10,2) DEFAULT 0,
    cash_revenue DECIMAL(10,2) DEFAULT 0,
    cashless_revenue DECIMAL(10,2) DEFAULT 0,
    yookassa_revenue DECIMAL(10,2) DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0,
    encash DECIMAL(10,2) DEFAULT 0,
    end_cash DECIMAL(10,2) DEFAULT 0,
    fact_cash DECIMAL(10,2) DEFAULT 0,
    result_cash DECIMAL(10,2) DEFAULT 0,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, date),
    INDEX idx_date (date),
    INDEX idx_shift_type (shift_type)
);

-- =====================================================
-- ДОПОЛНИТЕЛЬНЫЕ ИНДЕКСЫ ДЛЯ ПРОИЗВОДИТЕЛЬНОСТИ
-- =====================================================
CREATE INDEX idx_bonuses_shift ON bonuses(shift_id);
CREATE INDEX idx_returns_shift ON returns(shift_id);
CREATE INDEX idx_packages_shift ON packages(shift_id);
CREATE INDEX idx_journal_date ON journal_entries(date);
CREATE INDEX idx_ledger_date ON shift_ledger(date);

-- =====================================================
-- ТЕСТОВЫЕ ДАННЫЕ
-- =====================================================

-- Добавление клубов
INSERT INTO users (name, city, region, login, password, is_active, last_login) VALUES
('Тюмень', 'Тюмень', 'Тюменская область', 'tumgol', 'TumGol2024!', TRUE, '2024-01-15 14:30:00'),
('Белгород', 'Белгород', 'Белгородская область', 'belkost', 'BelKost2024!', TRUE, '2024-01-15 12:15:00'),
('Златоуст', 'Златоуст', 'Челябинская область', 'zlatoust', 'Zlatoust2024!', FALSE, '2024-01-10 09:45:00');

-- Добавление администраторов
INSERT INTO admins (user_id, name, day_perk, night_perk) VALUES
(1, 'Иван Петров', 'Кола 0.5л', 'Пиво Балтика 0.5л'),
(1, 'Мария Сидорова', 'Пиво Балтика 0.5л', 'Водка 0.5л'),
(1, 'Алексей Козлов', 'Кола 0.5л', 'Кола 0.5л'),
(2, 'Ольга Новикова', 'Кола 0.5л', 'Пиво Балтика 0.5л'),
(2, 'Дмитрий Волков', 'Пиво Балтика 0.5л', 'Кола 0.5л'),
(3, 'Сергей Морозов', 'Кола 0.5л', 'Кола 0.5л');

-- Добавление товаров бара
INSERT INTO bar_items (user_id, name, price, cash_quantity, cashless_quantity) VALUES
(1, 'Кола 0.5л', 80.00, 30, 10),
(1, 'Пиво Балтика 0.5л', 120.00, 20, 5),
(1, 'Водка 0.5л', 300.00, 15, 3),
(1, 'Сок апельсиновый 0.5л', 60.00, 25, 8),
(1, 'Энергетик Red Bull 0.25л', 150.00, 12, 4),
(2, 'Кола 0.5л', 80.00, 25, 8),
(2, 'Пиво Балтика 0.5л', 120.00, 18, 4),
(2, 'Сок яблочный 0.5л', 55.00, 20, 6),
(3, 'Кола 0.5л', 80.00, 15, 5),
(3, 'Сок апельсиновый 0.5л', 60.00, 10, 3);

-- Добавление инвентаря
INSERT INTO inventory (user_id, product_name, opening_stock, incoming_stock, writeoff_stock, give_day_stock, give_night_stock, sold_stock, fridge_stock, warehouse_stock, min_stock) VALUES
(1, 'Кола 0.5л', 100, 50, 5, 10, 5, 40, 60, 30, 20),
(1, 'Пиво Балтика 0.5л', 80, 30, 2, 8, 3, 25, 45, 15, 15),
(1, 'Водка 0.5л', 50, 20, 1, 5, 2, 15, 25, 22, 10),
(1, 'Сок апельсиновый 0.5л', 60, 25, 1, 5, 2, 18, 30, 20, 12),
(1, 'Энергетик Red Bull 0.25л', 40, 15, 0, 3, 1, 12, 20, 15, 8),
(2, 'Кола 0.5л', 80, 40, 3, 8, 4, 30, 50, 25, 15),
(2, 'Пиво Балтика 0.5л', 60, 25, 1, 6, 2, 20, 35, 12, 10),
(2, 'Сок яблочный 0.5л', 50, 20, 1, 4, 2, 15, 25, 18, 10),
(3, 'Кола 0.5л', 50, 30, 2, 5, 2, 20, 30, 15, 10),
(3, 'Сок апельсиновый 0.5л', 40, 15, 1, 3, 1, 12, 20, 12, 8);

-- Добавление записей журнала приёмки
INSERT INTO journal_entries (user_id, date, shift_type, admin_name, product_name, quantity, price) VALUES
(1, '2024-01-15', 'day', 'Иван Петров', 'Кола 0.5л', 50, 80.00),
(1, '2024-01-15', 'day', 'Иван Петров', 'Пиво Балтика 0.5л', 30, 120.00),
(1, '2024-01-15', 'day', 'Иван Петров', 'Сок апельсиновый 0.5л', 25, 60.00),
(1, '2024-01-15', 'night', 'Мария Сидорова', 'Водка 0.5л', 20, 300.00),
(1, '2024-01-15', 'night', 'Мария Сидорова', 'Энергетик Red Bull 0.25л', 15, 150.00),
(2, '2024-01-15', 'day', 'Ольга Новикова', 'Кола 0.5л', 40, 80.00),
(2, '2024-01-15', 'day', 'Ольга Новикова', 'Пиво Балтика 0.5л', 25, 120.00),
(2, '2024-01-15', 'day', 'Ольга Новикова', 'Сок яблочный 0.5л', 20, 55.00),
(3, '2024-01-10', 'day', 'Сергей Морозов', 'Кола 0.5л', 30, 80.00),
(3, '2024-01-10', 'day', 'Сергей Морозов', 'Сок апельсиновый 0.5л', 15, 60.00);

-- Добавление смен
INSERT INTO shifts (user_id, date, shift_type, admin_name, start_cash, cash_revenue, cashless_revenue, yookassa_revenue, total_revenue, end_cash, fact_cash, result_cash, is_closed) VALUES
(1, '2024-01-15', 'day', 'Иван Петров', 5000.00, 25000.00, 15000.00, 5000.00, 45000.00, 50000.00, 50000.00, 0.00, FALSE),
(1, '2024-01-15', 'night', 'Мария Сидорова', 50000.00, 20000.00, 10000.00, 8000.00, 38000.00, 88000.00, 88000.00, 0.00, TRUE),
(2, '2024-01-15', 'day', 'Ольга Новикова', 3000.00, 18000.00, 12000.00, 5000.00, 35000.00, 38000.00, 38000.00, 0.00, FALSE),
(3, '2024-01-10', 'day', 'Сергей Морозов', 2000.00, 15000.00, 8000.00, 2000.00, 25000.00, 27000.00, 27000.00, 0.00, TRUE);

-- Добавление записей журнала смен
INSERT INTO shift_ledger (user_id, date, day_of_week, shift_type, admin_name, start_cash, cash_revenue, cashless_revenue, yookassa_revenue, total_revenue, end_cash, fact_cash, result_cash) VALUES
(1, '2024-01-14', 'Воскресенье', 'day', 'Иван Петров', 5000.00, 20000.00, 15000.00, 7000.00, 42000.00, 47000.00, 47000.00, 0.00),
(1, '2024-01-14', 'Воскресенье', 'night', 'Мария Сидорова', 47000.00, 18000.00, 12000.00, 5000.00, 35000.00, 82000.00, 82000.00, 0.00),
(2, '2024-01-14', 'Воскресенье', 'day', 'Ольга Новикова', 3000.00, 15000.00, 10000.00, 7000.00, 32000.00, 35000.00, 35000.00, 0.00),
(3, '2024-01-09', 'Понедельник', 'day', 'Сергей Морозов', 2000.00, 12000.00, 8000.00, 5000.00, 25000.00, 27000.00, 27000.00, 0.00);

-- Добавление бонусов (привязаны к сменам)
INSERT INTO bonuses (shift_id, amount, reason, nickname) VALUES
(1, 500.00, 'За хорошую работу', 'Иван Петров'),
(1, 300.00, 'Премия за продажи', 'Иван Петров'),
(2, 400.00, 'Ночная смена', 'Мария Сидорова'),
(3, 250.00, 'Дневная смена', 'Ольга Новикова'),
(4, 200.00, 'Работа в выходной', 'Сергей Морозов');

-- Добавление возвратов (привязаны к сменам)
INSERT INTO returns (shift_id, cash_amount, cashless_amount, reason, nickname) VALUES
(1, 100.00, 0.00, 'Возврат за некачественный товар', 'Клиент 1'),
(1, 0.00, 150.00, 'Отмена заказа', 'Клиент 2'),
(2, 200.00, 100.00, 'Возврат по гарантии', 'Клиент 3'),
(3, 50.00, 0.00, 'Возврат наличными', 'Клиент 4'),
(4, 0.00, 75.00, 'Отмена безналом', 'Клиент 5');

-- Добавление пакетов (привязаны к сменам)
INSERT INTO packages (shift_id, hours5_quantity, night_quantity) VALUES
(1, 5, 2),
(2, 3, 4),
(3, 4, 1),
(4, 2, 3);

-- =====================================================
-- ПРОВЕРКА СОЗДАННЫХ ДАННЫХ
-- =====================================================

-- Проверка количества записей в каждой таблице
SELECT 'users' as table_name, COUNT(*) as records FROM users
UNION ALL
SELECT 'shifts', COUNT(*) FROM shifts
UNION ALL
SELECT 'admins', COUNT(*) FROM admins
UNION ALL
SELECT 'bar_items', COUNT(*) FROM bar_items
UNION ALL
SELECT 'inventory', COUNT(*) FROM inventory
UNION ALL
SELECT 'journal_entries', COUNT(*) FROM journal_entries
UNION ALL
SELECT 'shift_ledger', COUNT(*) FROM shift_ledger
UNION ALL
SELECT 'bonuses', COUNT(*) FROM bonuses
UNION ALL
SELECT 'returns', COUNT(*) FROM returns
UNION ALL
SELECT 'packages', COUNT(*) FROM packages;

-- =====================================================
-- ГОТОВО! БАЗА ДАННЫХ СОЗДАНА С ТЕСТОВЫМИ ДАННЫМИ
-- =====================================================
