// Админ-панель JavaScript
class AdminPanel {
    constructor() {
        this.apiUrl = 'admin_api.php';
        this.currentModal = null;
        this.init();
    }
    
    init() {
        this.checkAuth();
        this.loadData();
        this.setupEventListeners();
    }
    
    checkAuth() {
        const isAdminAuthenticated = localStorage.getItem('isAdminAuthenticated');
        if (isAdminAuthenticated !== 'true') {
            window.location.href = 'admin_login.html';
        }
    }
    
    setupEventListeners() {
        // Обработка закрытия модального окна
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
        
        // Обработка клавиши Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }
    
    // API запросы
    async request(action, method = 'GET', data = null) {
        const url = `${this.apiUrl}?action=${action}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'same-origin'
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            
            if (result.error) {
                throw new Error(result.error);
            }
            
            return result;
        } catch (error) {
            console.error('Admin API Error:', error);
            this.showError('Ошибка загрузки данных: ' + error.message);
            throw error;
        }
    }
    
    // Загрузка данных
    async loadData() {
        try {
            // Загружаем общую статистику
            const statsResponse = await this.request('getOverallStats');
            this.updateOverallStats(statsResponse.stats);
            
            // Загружаем клубы
            const clubsResponse = await this.request('getAllClubs');
            this.renderClubs(clubsResponse.clubs);
            
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }
    
    // Обновление общей статистики
    updateOverallStats(stats) {
        document.getElementById('totalClubs').textContent = stats.total_clubs || 0;
        document.getElementById('activeShifts').textContent = stats.active_shifts || 0;
        document.getElementById('totalRevenue').textContent = this.formatMoney(stats.total_revenue || 0);
        document.getElementById('totalAdmins').textContent = stats.total_admins || 0;
    }
    
    // Рендеринг клубов
    renderClubs(clubs) {
        const clubsGrid = document.getElementById('clubsGrid');
        
        if (clubs.length === 0) {
            clubsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-building"></i>
                    <div>Клубы не найдены</div>
                </div>
            `;
            return;
        }
        
        clubsGrid.innerHTML = clubs.map(club => this.renderClubCard(club)).join('');
    }
    
    // Рендеринг карточки клуба
    renderClubCard(club) {
        const lastActivity = club.stats.last_activity ? 
            new Date(club.stats.last_activity).toLocaleString('ru-RU') : 
            'Никогда';
        
        const statusClass = club.is_active ? 'active' : 'inactive';
        const statusText = club.is_active ? 'Активен' : 'Неактивен';
        
        return `
            <div class="club-card" onclick="adminPanel.viewClubData(${club.id})">
                <div class="club-header">
                    <div class="club-name">${club.name}</div>
                    <div class="club-status ${statusClass}">${statusText}</div>
                </div>
                
                <div class="club-info">
                    <div class="club-info-item">
                        <div class="club-info-label">Город</div>
                        <div class="club-info-value">${club.city}</div>
                    </div>
                    <div class="club-info-item">
                        <div class="club-info-label">Логин</div>
                        <div class="club-info-value">${club.login}</div>
                    </div>
                    <div class="club-info-item">
                        <div class="club-info-label">Активные смены</div>
                        <div class="club-info-value">${club.stats.active_shifts}</div>
                    </div>
                    <div class="club-info-item">
                        <div class="club-info-label">Выручка</div>
                        <div class="club-info-value">${this.formatMoney(club.stats.total_revenue)}</div>
                    </div>
                    <div class="club-info-item">
                        <div class="club-info-label">Админов</div>
                        <div class="club-info-value">${club.stats.admins_count}</div>
                    </div>
                    <div class="club-info-item">
                        <div class="club-info-label">Последняя активность</div>
                        <div class="club-info-value">${lastActivity}</div>
                    </div>
                </div>
                
                <div class="club-actions">
                    <button class="club-btn club-btn-primary" onclick="event.stopPropagation(); adminPanel.viewClubData(${club.id})">
                        <i class="fas fa-eye"></i> Просмотр
                    </button>
                    <button class="club-btn club-btn-success" onclick="event.stopPropagation(); adminPanel.exportClubData(${club.id})">
                        <i class="fas fa-download"></i> Экспорт
                    </button>
                    <button class="club-btn club-btn-warning" onclick="event.stopPropagation(); adminPanel.toggleClubStatus(${club.id}, ${club.is_active})">
                        <i class="fas fa-power-off"></i> ${club.is_active ? 'Деактивировать' : 'Активировать'}
                    </button>
                </div>
            </div>
        `;
    }
    
    // Просмотр данных клуба
    async viewClubData(userId) {
        try {
            this.currentClubId = userId; // Сохраняем ID клуба
            this.showLoading(true);
            
            // Загружаем все данные клуба параллельно
            const [clubResponse, shiftsResponse, journalResponse, inventoryResponse, barResponse, ledgerResponse, adminsResponse] = await Promise.all([
                this.request(`getClubDetailedData&user_id=${userId}`),
                this.request(`getClubShifts&user_id=${userId}&limit=50`),
                this.request(`getClubJournalEntries&user_id=${userId}&limit=100`),
                this.request(`getClubInventory&user_id=${userId}`),
                this.request(`getClubBarItems&user_id=${userId}`),
                this.request(`getClubShiftLedger&user_id=${userId}&limit=50`),
                this.request(`getClubAdmins&user_id=${userId}`)
            ]);
            
            const clubData = {
                club: clubResponse.data.club,
                shifts: shiftsResponse.shifts || [],
                journal_entries: journalResponse.entries || [],
                inventory: inventoryResponse.inventory || [],
                bar_items: barResponse.bar_items || [],
                shift_ledger: ledgerResponse.ledger || [],
                admins: adminsResponse.admins || []
            };
            
            this.showClubModal(clubData);
        } catch (error) {
            console.error('Error loading club data:', error);
            this.showError('Ошибка загрузки данных клуба: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    // Показ модального окна с данными клуба
    showClubModal(data) {
        const modal = document.getElementById('clubModal');
        const modalTitle = document.getElementById('modalTitle');
        const tabContent = document.getElementById('tabContent');
        
        modalTitle.textContent = `Данные клуба: ${data.club.name}`;
        
        // Сохраняем данные клуба для использования в вкладках
        this.currentClubData = data;
        
        // Показываем вкладку "Обзор" по умолчанию
        this.showTabContent('overview', data);
        
        modal.style.display = 'block';
        this.currentModal = modal;
    }
    
    // Рендеринг содержимого вкладок
    renderTabContent(tab, data) {
        switch (tab) {
            case 'shifts':
                return this.renderShiftsTable(data.shifts);
            case 'admins':
                return this.renderAdminsTable(data.admins);
            case 'journal':
                return this.renderJournalTable(data.journal_entries);
            case 'inventory':
                return this.renderInventoryTable(data.inventory);
            case 'bar':
                return this.renderBarItemsTable(data.bar_items);
            case 'ledger':
                return this.renderLedgerTable(data.shift_ledger);
            default:
                return '<p>Данные не найдены</p>';
        }
    }
    
    // Рендеринг таблицы смен
    renderShiftsTable(shifts) {
        if (shifts.length === 0) {
            return '<div class="empty-state"><i class="fas fa-clock"></i><div>Смены не найдены</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Дата</th>
                        <th>Смена</th>
                        <th>Админ</th>
                        <th>Выручка</th>
                        <th>Статус</th>
                        <th>Создана</th>
                    </tr>
                </thead>
                <tbody>
                    ${shifts.map(shift => `
                        <tr>
                            <td>${shift.date}</td>
                            <td>${shift.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                            <td>${shift.admin_name}</td>
                            <td>${this.formatMoney(shift.total_revenue)}</td>
                            <td>${shift.is_closed ? 'Закрыта' : 'Активна'}</td>
                            <td>${new Date(shift.created_at).toLocaleString('ru-RU')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Рендеринг таблицы админов
    renderAdminsTable(admins) {
        if (admins.length === 0) {
            return '<div class="empty-state"><i class="fas fa-users"></i><div>Администраторы не найдены</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Имя</th>
                        <th>Напиток на день</th>
                        <th>Напиток на ночь</th>
                        <th>Создан</th>
                    </tr>
                </thead>
                <tbody>
                    ${admins.map(admin => `
                        <tr>
                            <td>${admin.name}</td>
                            <td>${admin.day_perk || '-'}</td>
                            <td>${admin.night_perk || '-'}</td>
                            <td>${new Date(admin.created_at).toLocaleString('ru-RU')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Рендеринг таблицы журнала приёмки
    renderJournalTable(entries) {
        if (entries.length === 0) {
            return '<div class="empty-state"><i class="fas fa-clipboard-list"></i><div>Записи журнала не найдены</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Дата</th>
                        <th>Смена</th>
                        <th>Админ</th>
                        <th>Товар</th>
                        <th>Количество</th>
                        <th>Цена</th>
                        <th>Создана</th>
                    </tr>
                </thead>
                <tbody>
                    ${entries.map(entry => `
                        <tr>
                            <td>${entry.date}</td>
                            <td>${entry.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                            <td>${entry.admin_name}</td>
                            <td>${entry.product_name}</td>
                            <td>${entry.quantity}</td>
                            <td>${this.formatMoney(entry.price)}</td>
                            <td>${new Date(entry.created_at).toLocaleString('ru-RU')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Рендеринг таблицы инвентаря
    renderInventoryTable(inventory) {
        if (inventory.length === 0) {
            return '<div class="empty-state"><i class="fas fa-boxes"></i><div>Инвентарь не найден</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Товар</th>
                        <th>Остаток на начало</th>
                        <th>Приход</th>
                        <th>Списание</th>
                        <th>Выдача день</th>
                        <th>Выдача ночь</th>
                        <th>Продано</th>
                        <th>Холодильник</th>
                        <th>Склад</th>
                        <th>Ожидаемый</th>
                        <th>Фактический</th>
                        <th>Разница</th>
                        <th>Не хватает</th>
                        <th>Мин. остаток</th>
                    </tr>
                </thead>
                <tbody>
                    ${inventory.map(item => {
                        const expected = (item.opening_stock || 0) + (item.incoming_stock || 0) - (item.writeoff_stock || 0) - (item.give_day_stock || 0) - (item.give_night_stock || 0) - (item.sold_stock || 0);
                        const actual = (item.fridge_stock || 0) + (item.warehouse_stock || 0);
                        const difference = actual - expected;
                        const shortage = Math.max(0, expected - actual);
                        const deficit = Math.max(0, (item.min_stock || 0) - actual);
                        
                        return `
                            <tr>
                                <td>${item.product_name}</td>
                                <td>${item.opening_stock || 0}</td>
                                <td>${item.incoming_stock || 0}</td>
                                <td>${item.writeoff_stock || 0}</td>
                                <td>${item.give_day_stock || 0}</td>
                                <td>${item.give_night_stock || 0}</td>
                                <td>${item.sold_stock || 0}</td>
                                <td>${item.fridge_stock || 0}</td>
                                <td>${item.warehouse_stock || 0}</td>
                                <td>${expected}</td>
                                <td>${actual}</td>
                                <td style="color: ${difference >= 0 ? '#10b981' : '#ef4444'}">${difference >= 0 ? '+' : ''}${difference}</td>
                                <td style="color: ${shortage > 0 ? '#ef4444' : '#10b981'}">${shortage}</td>
                                <td style="color: ${deficit > 0 ? '#ef4444' : '#10b981'}">${deficit}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Рендеринг таблицы товаров бара
    renderBarItemsTable(items) {
        if (items.length === 0) {
            return '<div class="empty-state"><i class="fas fa-wine-bottle"></i><div>Товары бара не найдены</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Название</th>
                        <th>Цена</th>
                        <th>Нал</th>
                        <th>Безнал</th>
                        <th>Общее</th>
                        <th>Обновлен</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${this.formatMoney(item.price)}</td>
                            <td>${item.cash_quantity}</td>
                            <td>${item.cashless_quantity}</td>
                            <td>${item.cash_quantity + item.cashless_quantity}</td>
                            <td>${new Date(item.updated_at).toLocaleString('ru-RU')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Рендеринг таблицы журнала смен
    renderLedgerTable(ledger) {
        if (ledger.length === 0) {
            return '<div class="empty-state"><i class="fas fa-book"></i><div>Записи журнала смен не найдены</div></div>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Дата</th>
                        <th>День недели</th>
                        <th>Смена</th>
                        <th>Админ</th>
                        <th>Начало</th>
                        <th>Выручка</th>
                        <th>На конец</th>
                        <th>Факт</th>
                        <th>Итог</th>
                    </tr>
                </thead>
                <tbody>
                    ${ledger.map(entry => `
                        <tr>
                            <td>${entry.date}</td>
                            <td>${entry.day_of_week}</td>
                            <td>${entry.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                            <td>${entry.admin_name}</td>
                            <td>${this.formatMoney(entry.start_cash)}</td>
                            <td>${this.formatMoney(entry.total_revenue)}</td>
                            <td>${this.formatMoney(entry.end_cash)}</td>
                            <td>${this.formatMoney(entry.fact_cash)}</td>
                            <td>${this.formatMoney(entry.result_cash)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Переключение вкладок
    showTab(tabName) {
        // Убираем активный класс со всех кнопок
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        
        // Добавляем активный класс к текущей кнопке
        event.target.classList.add('active');
        
        // Показываем содержимое вкладки
        if (this.currentClubData) {
            this.showTabContent(tabName, this.currentClubData);
        }
    }
    
    // Показ содержимого вкладки
    showTabContent(tabName, data) {
        const tabContent = document.getElementById('tabContent');
        
        switch (tabName) {
            case 'overview':
                tabContent.innerHTML = this.renderOverviewTab(data);
                break;
            case 'shifts':
                tabContent.innerHTML = this.renderShiftsTable(data.shifts);
                break;
            case 'journal':
                tabContent.innerHTML = this.renderJournalTable(data.journal_entries);
                break;
            case 'inventory':
                tabContent.innerHTML = this.renderInventoryTable(data.inventory);
                break;
            case 'bar':
                tabContent.innerHTML = this.renderBarItemsTable(data.bar_items);
                break;
            case 'ledger':
                tabContent.innerHTML = this.renderLedgerTable(data.shift_ledger);
                break;
            case 'admins':
                tabContent.innerHTML = this.renderAdminsTable(data.admins);
                break;
            default:
                tabContent.innerHTML = '<p>Данные не найдены</p>';
        }
    }
    
    // Рендеринг вкладки "Обзор"
    renderOverviewTab(data) {
        const totalSold = data.journal_entries.reduce((sum, entry) => sum + (entry.quantity * entry.price), 0);
        const totalRevenue = data.shifts.reduce((sum, shift) => sum + shift.total_revenue, 0);
        
        return `
            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-value">${data.shifts.length}</div>
                    <div class="stat-label">Всего смен</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${formatMoney(totalRevenue)}</div>
                    <div class="stat-label">Общая выручка</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${formatMoney(totalSold)}</div>
                    <div class="stat-label">Продано товаров</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${data.admins.length}</div>
                    <div class="stat-label">Администраторов</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${data.journal_entries.length}</div>
                    <div class="stat-label">Записей приёмки</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${data.inventory.length}</div>
                    <div class="stat-label">Товаров в инвентаре</div>
                </div>
            </div>
            
            <h4>Информация о клубе</h4>
            <p><strong>Город:</strong> ${data.club.city}</p>
            <p><strong>Регион:</strong> ${data.club.region}</p>
            <p><strong>Логин:</strong> ${data.club.login}</p>
            <p><strong>Статус:</strong> ${data.club.is_active ? 'Активен' : 'Неактивен'}</p>
            <p><strong>Создан:</strong> ${new Date(data.club.created_at).toLocaleString('ru-RU')}</p>
            <p><strong>Последний вход:</strong> ${data.club.last_login ? new Date(data.club.last_login).toLocaleString('ru-RU') : 'Никогда'}</p>
        `;
    }
    
    // Загрузка данных вкладки
    async loadTabData(tabName, clubId) {
        const tabContent = document.getElementById('tabContent');
        tabContent.innerHTML = '<div class="loading"><i class="fas fa-spinner"></i><div>Загрузка...</div></div>';
        
        try {
            let response;
            switch (tabName) {
                case 'shifts':
                    response = await this.request(`getClubShifts&user_id=${clubId}&limit=50`);
                    tabContent.innerHTML = this.renderShiftsTable(response.shifts);
                    break;
                case 'admins':
                    response = await this.request(`getClubAdmins&user_id=${clubId}`);
                    tabContent.innerHTML = this.renderAdminsTable(response.admins);
                    break;
                case 'journal':
                    response = await this.request(`getClubJournalEntries&user_id=${clubId}&limit=50`);
                    tabContent.innerHTML = this.renderJournalTable(response.entries);
                    break;
                case 'inventory':
                    response = await this.request(`getClubInventory&user_id=${clubId}`);
                    tabContent.innerHTML = this.renderInventoryTable(response.inventory);
                    break;
                case 'bar':
                    response = await this.request(`getClubBarItems&user_id=${clubId}`);
                    tabContent.innerHTML = this.renderBarItemsTable(response.bar_items);
                    break;
                case 'ledger':
                    response = await this.request(`getClubShiftLedger&user_id=${clubId}&limit=50`);
                    tabContent.innerHTML = this.renderLedgerTable(response.ledger);
                    break;
            }
        } catch (error) {
            tabContent.innerHTML = '<p>Ошибка загрузки данных</p>';
        }
    }
    
    // Получение ID текущего клуба из модального окна
    getCurrentClubId() {
        // Это упрощенная версия - в реальном приложении нужно хранить ID клуба
        return this.currentClubId;
    }
    
    // Экспорт данных клуба
    async exportClubData(userId) {
        try {
            const response = await fetch(`${this.apiUrl}?action=exportClubData&user_id=${userId}&format=csv`, {
                credentials: 'same-origin'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `club_data_${userId}_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            this.showError('Ошибка экспорта данных: ' + error.message);
        }
    }
    
    // Переключение статуса клуба
    async toggleClubStatus(userId, currentStatus) {
        try {
            await this.request('toggleClubStatus', 'POST', {
                user_id: userId,
                is_active: !currentStatus
            });
            
            this.loadData(); // Перезагружаем данные
            this.showSuccess(`Клуб ${!currentStatus ? 'активирован' : 'деактивирован'}`);
        } catch (error) {
            this.showError('Ошибка изменения статуса клуба');
        }
    }
    
    // Обновление данных
    async refreshData() {
        await this.loadData();
        this.showSuccess('Данные обновлены');
    }
    
    // Выход
    logout() {
        localStorage.removeItem('isAdminAuthenticated');
        localStorage.removeItem('adminLogin');
        localStorage.removeItem('adminRole');
        window.location.href = 'admin_login.html';
    }
    
    // Закрытие модального окна
    closeModal() {
        if (this.currentModal) {
            this.currentModal.style.display = 'none';
            this.currentModal = null;
        }
    }
    
    // Утилиты
    formatMoney(amount) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB'
        }).format(amount || 0);
    }
    
    showError(message) {
        // Простое уведомление об ошибке
        alert('Ошибка: ' + message);
    }
    
    showSuccess(message) {
        // Простое уведомление об успехе
        alert('Успех: ' + message);
    }
    
    showLoading(show) {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = show ? 'block' : 'none';
        }
    }
}

// Инициализация админ-панели
const adminPanel = new AdminPanel();

// Глобальные функции для HTML
function refreshData() {
    adminPanel.refreshData();
}

function logout() {
    adminPanel.logout();
}

function closeModal() {
    adminPanel.closeModal();
}
