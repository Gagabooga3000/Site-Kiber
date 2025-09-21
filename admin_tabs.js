// Функции рендеринга вкладок для админ-панели

function renderOverviewTab() {
    const totalSold = currentClub.journal_entries.reduce((sum, entry) => sum + (entry.quantity * entry.price), 0);
    const totalRevenue = currentClub.shifts.reduce((sum, shift) => sum + shift.total_revenue, 0);
    
    return `
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-value">${currentClub.stats.active_shifts}</div>
                <div class="stat-label">Активные смены</div>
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
                <div class="stat-value">${currentClub.stats.admins_count}</div>
                <div class="stat-label">Администраторов</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${currentClub.journal_entries.length}</div>
                <div class="stat-label">Записей приёмки</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${currentClub.inventory.length}</div>
                <div class="stat-label">Товаров в инвентаре</div>
            </div>
        </div>
        
        <h4>Информация о клубе</h4>
        <p><strong>Город:</strong> ${currentClub.city}</p>
        <p><strong>Регион:</strong> ${currentClub.region}</p>
        <p><strong>Логин:</strong> ${currentClub.login}</p>
        <p><strong>Статус:</strong> ${currentClub.is_active ? 'Активен' : 'Неактивен'}</p>
        <p><strong>Создан:</strong> ${formatDate(currentClub.created_at)}</p>
        <p><strong>Последний вход:</strong> ${formatDate(currentClub.last_login)}</p>
    `;
}

function renderShiftsTab() {
    if (currentClub.shifts.length === 0) {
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
                ${currentClub.shifts.map(shift => `
                    <tr>
                        <td>${shift.date}</td>
                        <td>${shift.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                        <td>${shift.admin_name}</td>
                        <td>${formatMoney(shift.total_revenue)}</td>
                        <td>${shift.is_closed ? 'Закрыта' : 'Активна'}</td>
                        <td>${formatDate(shift.created_at)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function renderJournalTab() {
    if (currentClub.journal_entries.length === 0) {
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
                    <th>Сумма</th>
                </tr>
            </thead>
            <tbody>
                ${currentClub.journal_entries.map(entry => `
                    <tr>
                        <td>${entry.date}</td>
                        <td>${entry.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                        <td>${entry.admin_name}</td>
                        <td>${entry.product_name}</td>
                        <td>${entry.quantity}</td>
                        <td>${formatMoney(entry.price)}</td>
                        <td>${formatMoney(entry.quantity * entry.price)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function renderInventoryTab() {
    if (currentClub.inventory.length === 0) {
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
                ${currentClub.inventory.map(item => {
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

function renderBarTab() {
    if (currentClub.bar_items.length === 0) {
        return '<div class="empty-state"><i class="fas fa-wine-bottle"></i><div>Товары бара не найдены</div></div>';
    }
    
    return `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Название</th>
                    <th>Цена</th>
                    <th>Наличные</th>
                    <th>Безналичные</th>
                    <th>Общее количество</th>
                    <th>Общая стоимость</th>
                </tr>
            </thead>
            <tbody>
                ${currentClub.bar_items.map(item => {
                    const totalQuantity = (item.cash_quantity || 0) + (item.cashless_quantity || 0);
                    const totalValue = totalQuantity * (item.price || 0);
                    
                    return `
                        <tr>
                            <td>${item.name}</td>
                            <td>${formatMoney(item.price)}</td>
                            <td>${item.cash_quantity || 0}</td>
                            <td>${item.cashless_quantity || 0}</td>
                            <td>${totalQuantity}</td>
                            <td>${formatMoney(totalValue)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

function renderLedgerTab() {
    if (currentClub.shift_ledger.length === 0) {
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
                ${currentClub.shift_ledger.map(entry => `
                    <tr>
                        <td>${entry.date}</td>
                        <td>${entry.day_of_week}</td>
                        <td>${entry.shift_type === 'day' ? 'День' : 'Ночь'}</td>
                        <td>${entry.admin_name}</td>
                        <td>${formatMoney(entry.start_cash)}</td>
                        <td>${formatMoney(entry.total_revenue)}</td>
                        <td>${formatMoney(entry.end_cash)}</td>
                        <td>${formatMoney(entry.fact_cash)}</td>
                        <td>${formatMoney(entry.result_cash)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function renderAdminsTab() {
    if (currentClub.admins.length === 0) {
        return '<div class="empty-state"><i class="fas fa-users"></i><div>Администраторы не найдены</div></div>';
    }
    
    return `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Имя</th>
                    <th>Напиток на день</th>
                    <th>Напиток на ночь</th>
                    <th>Добавлен</th>
                </tr>
            </thead>
            <tbody>
                ${currentClub.admins.map(admin => `
                    <tr>
                        <td>${admin.name}</td>
                        <td>${admin.day_perk || '-'}</td>
                        <td>${admin.night_perk || '-'}</td>
                        <td>${formatDate(admin.created_at)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

