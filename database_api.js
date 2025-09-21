// API для работы с базой данных
class DatabaseAPI {
    constructor() {
        this.baseURL = '/api';
        this.isOnline = navigator.onLine;
        
        // Обработка изменения состояния сети
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('Соединение восстановлено');
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('Соединение потеряно');
        });
    }
    
    // Базовый метод для API запросов
    async request(action, method = 'GET', data = null) {
        if (!this.isOnline) {
            throw new Error('Нет соединения с интернетом');
        }
        
        const url = `${this.baseURL}/${action}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(url, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Ошибка сервера');
            }
            
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // АВТОРИЗАЦИЯ
    async login(login, password) {
        try {
            const response = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'login',
                    login: login,
                    password: password
                })
            });
            
            if (!response.ok) {
                throw new Error('Ошибка сервера');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Login API error:', error);
            throw error;
        }
    }
    
    async logout() {
        return await this.request('logout', 'POST');
    }
    
    // СМЕНЫ
    async getCurrentShift() {
        return await this.request('getCurrentShift');
    }
    
    async createShift(date, shiftType, adminName, startCash = 0) {
        return await this.request('createShift', 'POST', {
            date, shift_type: shiftType, admin_name: adminName, start_cash: startCash
        });
    }
    
    async updateShift(shiftId, data) {
        return await this.request('updateShift', 'POST', {
            shift_id: shiftId, ...data
        });
    }
    
    async closeShift(shiftId, comment = '') {
        return await this.request('closeShift', 'POST', {
            shift_id: shiftId, comment
        });
    }
    
    // АДМИНЫ
    async getAdmins() {
        return await this.request('getAdmins');
    }
    
    async addAdmin(name, dayPerk = null, nightPerk = null) {
        return await this.request('addAdmin', 'POST', {
            name, day_perk: dayPerk, night_perk: nightPerk
        });
    }
    
    async deleteAdmin(adminId) {
        return await this.request('deleteAdmin', 'POST', {
            admin_id: adminId
        });
    }
    
    // БОНУСЫ
    async getBonuses(shiftId) {
        return await this.request(`getBonuses?shift_id=${shiftId}`);
    }
    
    async addBonus(shiftId, amount, reason, nickname) {
        return await this.request('addBonus', 'POST', {
            shift_id: shiftId, amount, reason, nickname
        });
    }
    
    async deleteBonus(bonusId, shiftId) {
        return await this.request('deleteBonus', 'POST', {
            bonus_id: bonusId, shift_id: shiftId
        });
    }
    
    // ВОЗВРАТЫ
    async getReturns(shiftId) {
        return await this.request(`getReturns?shift_id=${shiftId}`);
    }
    
    async addReturn(shiftId, cashAmount, cashlessAmount, reason, nickname) {
        return await this.request('addReturn', 'POST', {
            shift_id: shiftId,
            cash_amount: cashAmount,
            cashless_amount: cashlessAmount,
            reason,
            nickname
        });
    }
    
    async deleteReturn(returnId, shiftId) {
        return await this.request('deleteReturn', 'POST', {
            return_id: returnId, shift_id: shiftId
        });
    }
    
    // ТОВАРЫ БАРА
    async getBarItems() {
        return await this.request('getBarItems');
    }
    
    async addBarItem(name, price, cashQuantity = 0, cashlessQuantity = 0) {
        return await this.request('addBarItem', 'POST', {
            name, price, cash_quantity: cashQuantity, cashless_quantity: cashlessQuantity
        });
    }
    
    async updateBarItemQuantity(itemId, cashQuantity, cashlessQuantity) {
        return await this.request('updateBarItemQuantity', 'POST', {
            item_id: itemId, cash_quantity: cashQuantity, cashless_quantity: cashlessQuantity
        });
    }
    
    async deleteBarItem(itemId) {
        return await this.request('deleteBarItem', 'POST', {
            item_id: itemId
        });
    }
    
    // ПАКЕТЫ
    async getPackages(shiftId) {
        return await this.request(`getPackages?shift_id=${shiftId}`);
    }
    
    async updatePackages(shiftId, hours5Quantity, nightQuantity) {
        return await this.request('updatePackages', 'POST', {
            shift_id: shiftId, hours5_quantity: hours5Quantity, night_quantity: nightQuantity
        });
    }
    
    // ЖУРНАЛ ПРИЁМКИ
    async getJournalEntries(date = null, shiftType = null) {
        let url = 'getJournalEntries';
        const params = [];
        
        if (date) params.push(`date=${date}`);
        if (shiftType) params.push(`shift_type=${shiftType}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        return await this.request(url);
    }
    
    async addJournalEntry(date, shiftType, adminName, productName, quantity, price = 0) {
        return await this.request('addJournalEntry', 'POST', {
            date, shift_type: shiftType, admin_name: adminName,
            product_name: productName, quantity, price
        });
    }
    
    async updateJournalEntry(entryId, quantity, price) {
        return await this.request('updateJournalEntry', 'POST', {
            entry_id: entryId, quantity, price
        });
    }
    
    async deleteJournalEntry(entryId) {
        return await this.request('deleteJournalEntry', 'POST', {
            entry_id: entryId
        });
    }
    
    // ИНВЕНТАРЬ
    async getInventory() {
        return await this.request('getInventory');
    }
    
    async updateInventoryItem(productName, data) {
        return await this.request('updateInventoryItem', 'POST', {
            product_name: productName, data
        });
    }
    
    // ЖУРНАЛ СМЕН
    async getShiftLedger(dateFrom = null, dateTo = null) {
        let url = 'getShiftLedger';
        const params = [];
        
        if (dateFrom) params.push(`date_from=${dateFrom}`);
        if (dateTo) params.push(`date_to=${dateTo}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        return await this.request(url);
    }
    
    async addShiftLedgerEntry(date, dayOfWeek, shiftType, adminName, data) {
        return await this.request('addShiftLedgerEntry', 'POST', {
            date, day_of_week: dayOfWeek, shift_type: shiftType,
            admin_name: adminName, data
        });
    }
    
    // ОТЧЁТЫ
    async getShiftReport(shiftId) {
        return await this.request(`getShiftReport?shift_id=${shiftId}`);
    }
}

// Создаем глобальный экземпляр API
window.api = new DatabaseAPI();

// Функции для совместимости с существующим кодом
const Database = {
    users: [
        { id: 'tyumen', login: 'tumgol', password: 'Tyumen2024!', name: 'Тюмень', role: 'admin', city: 'Тюмень', region: 'Тюменская область' },
        { id: 'belgorod', login: 'belkost', password: 'Belgorod2024!', name: 'Белгород', role: 'admin', city: 'Белгород', region: 'Белгородская область' },
        { id: 'zlatoust', login: 'zlatoust', password: 'Zlatoust2024!', name: 'Златоуст', role: 'admin', city: 'Златоуст', region: 'Челябинская область' }
    ],
    
    async authenticateUser(login, password) {
        try {
            // Сначала пробуем через API
            const result = await api.login(login, password);
            if (result.success) {
                return result.user;
            }
            return false;
        } catch (error) {
            console.error('API Login error:', error);
            // Если API не работает, используем локальную проверку
            const user = this.users.find(u => u.login === login && u.password === password);
            return user || false;
        }
    },
    
    getUserInfo(login) {
        return this.users.find(user => user.login === login);
    },
    
    getAllUsers() {
        return this.users;
    },
    
    userExists(login) {
        return this.users.some(user => user.login === login);
    },
    
    getClubData(clubId) {
        return this.users.find(user => user.id === clubId);
    }
};

