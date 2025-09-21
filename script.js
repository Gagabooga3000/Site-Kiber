// Глобальные переменные
let admins = [];
let bonuses = [];
let returns = [];
let barItems = [];
let packages = {
    hours5: 0,
    night: 0
};

// Система авторизации
let currentClub = null;
let currentUser = null;

// Тестовая функция
function testFunction() {
    alert('JavaScript работает!');
    console.log('Тестовая функция вызвана');
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, инициализация...');
    try {
        // Проверяем авторизацию клуба
        checkClubAuthorization();
        
        initializeApp();
        setupEventListeners();
        updateDateTime();
        setInterval(updateDateTime, 60000); // Обновление каждую минуту
        console.log('Инициализация завершена успешно');
        
        // Автосохранение каждые 30 секунд
        setInterval(autoSave, 30000);
        
        // Сохранение при изменении данных
        setupAutoSaveOnChange();
        
        // Добавляем тестовую кнопку
        const testBtn = document.createElement('button');
        testBtn.textContent = 'Тест JS';
        testBtn.style.position = 'fixed';
        testBtn.style.top = '10px';
        testBtn.style.right = '10px';
        testBtn.style.zIndex = '9999';
        testBtn.onclick = testFunction;
        document.body.appendChild(testBtn);
        
    } catch (error) {
        console.error('Ошибка при инициализации:', error);
    }
});

// Инициализация приложения
function initializeApp() {
    // Загрузка данных из localStorage
    loadData();
    
    // Обновление всех расчетов
    updateAllCalculations();
    
    // Обновление списка админов в селекте
    updateAdminSelect();
}

// Настройка обработчиков событий
function setupEventListeners() {
    console.log('Настройка обработчиков событий...');
    
    try {
        // Управление админами
        const manageAdminsBtn = document.getElementById('manageAdminsBtn');
        const addAdminBtn = document.getElementById('addAdminBtn');
        
        if (manageAdminsBtn) {
            manageAdminsBtn.addEventListener('click', function() {
                console.log('Кнопка управления админами нажата');
                toggleAdminManagement();
            });
            console.log('Обработчик для manageAdminsBtn добавлен');
        } else {
            console.error('Элемент manageAdminsBtn не найден');
        }
        
        if (addAdminBtn) {
            addAdminBtn.addEventListener('click', function() {
                console.log('Кнопка добавления админа нажата');
                addAdmin();
            });
            console.log('Обработчик для addAdminBtn добавлен');
        } else {
            console.error('Элемент addAdminBtn не найден');
        }
        
        // Финансовые поля
        const cashInput = document.getElementById('cashInput');
        const cashlessInput = document.getElementById('cashlessInput');
        const yookassaInput = document.getElementById('yookassaInput');
        
        if (cashInput) {
            cashInput.addEventListener('input', updateFinancialTotal);
            console.log('Обработчик для cashInput добавлен');
        }
        if (cashlessInput) {
            cashlessInput.addEventListener('input', updateFinancialTotal);
            console.log('Обработчик для cashlessInput добавлен');
        }
        if (yookassaInput) {
            yookassaInput.addEventListener('input', updateFinancialTotal);
            console.log('Обработчик для yookassaInput добавлен');
        }
    
        // Бонусы
        const addBonusBtn = document.getElementById('addBonusBtn');
        if (addBonusBtn) {
            addBonusBtn.addEventListener('click', addBonus);
            console.log('Обработчик для addBonusBtn добавлен');
        }
        
        // Возвраты
        const addReturnBtn = document.getElementById('addReturnBtn');
        if (addReturnBtn) {
            addReturnBtn.addEventListener('click', addReturn);
            console.log('Обработчик для addReturnBtn добавлен');
        }
        
        // Бар
        const addItemBtn = document.getElementById('addItemBtn');
        const saveItemBtn = document.getElementById('saveItemBtn');
        const cancelItemBtn = document.getElementById('cancelItemBtn');
        
        if (addItemBtn) {
            addItemBtn.addEventListener('click', showAddItemModal);
            console.log('Обработчик для addItemBtn добавлен');
        }
        if (saveItemBtn) {
            saveItemBtn.addEventListener('click', saveItem);
            console.log('Обработчик для saveItemBtn добавлен');
        }
        if (cancelItemBtn) {
            cancelItemBtn.addEventListener('click', hideAddItemModal);
            console.log('Обработчик для cancelItemBtn добавлен');
        }
        
        // Пакеты
        const hours5Minus = document.getElementById('hours5Minus');
        const hours5Plus = document.getElementById('hours5Plus');
        const nightMinus = document.getElementById('nightMinus');
        const nightPlus = document.getElementById('nightPlus');
        
        if (hours5Minus) {
            hours5Minus.addEventListener('click', () => changeQuantity('hours5', -1));
            console.log('Обработчик для hours5Minus добавлен');
        }
        if (hours5Plus) {
            hours5Plus.addEventListener('click', () => changeQuantity('hours5', 1));
            console.log('Обработчик для hours5Plus добавлен');
        }
        if (nightMinus) {
            nightMinus.addEventListener('click', () => changeQuantity('night', -1));
            console.log('Обработчик для nightMinus добавлен');
        }
        if (nightPlus) {
            nightPlus.addEventListener('click', () => changeQuantity('night', 1));
            console.log('Обработчик для nightPlus добавлен');
        }
        
        // Отчет и закрытие смены
        const generateReportBtn = document.getElementById('generateReportBtn');
        const closeShiftBtn = document.getElementById('closeShiftBtn');
        
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', generateReport);
            console.log('Обработчик для generateReportBtn добавлен');
        }
        if (closeShiftBtn) {
            closeShiftBtn.addEventListener('click', openCloseShiftModal);
            console.log('Обработчик для closeShiftBtn добавлен');
        }
        
        // Модальное окно
        const addItemModal = document.getElementById('addItemModal');
        if (addItemModal) {
            addItemModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    hideAddItemModal();
                }
            });
            console.log('Обработчик для addItemModal добавлен');
        }

        // Модалка журнала смен
        const closeShiftModal = document.getElementById('closeShiftModal');
        if (closeShiftModal) {
            document.getElementById('cancelLedgerBtn').addEventListener('click', ()=> closeShiftModal.classList.add('hidden'));
            document.getElementById('saveLedgerBtn').addEventListener('click', saveLedgerRecord);
            console.log('Обработчики модалки закрытия смены добавлены');
        }

        
        console.log('Все обработчики событий настроены успешно');
        
    } catch (error) {
        console.error('Ошибка при настройке обработчиков событий:', error);
    }
}

// Обновление даты и времени
function updateDateTime() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU');
    const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    
    // Автоматическое обновление в 9:00
    if (now.getHours() === 9 && now.getMinutes() === 0) {
        // Здесь можно добавить логику для автоматического обновления
        console.log('Время 9:00 - можно добавить автоматические действия');
    }
    
    document.getElementById('currentDate').value = `${dateStr} ${timeStr}`;
}

// Управление админами
function toggleAdminManagement() {
    const adminManagement = document.getElementById('adminManagement');
    adminManagement.classList.toggle('hidden');
}

async function addAdmin() {
    const adminName = document.getElementById('newAdminName').value.trim();
    const dayPerk = document.getElementById('dayPerk').value.trim();
    const nightPerk = document.getElementById('nightPerk').value.trim();
    
    if (!adminName) {
        alert('Введите имя администратора');
        return;
    }
    
    if (!currentUserId) {
        alert('Ошибка: не найден ID пользователя');
        return;
    }
    
    try {
        // Отправляем данные в БД
        const response = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'saveAdmin',
                data: {
                    user_id: currentUserId,
                    name: adminName,
                    day_perk: dayPerk,
                    night_perk: nightPerk
                }
            })
        });

        if (!response.ok) {
            throw new Error('Ошибка сохранения администратора в БД');
        }

        // Добавляем в локальный массив для отображения
        admins.push({
            id: Date.now(),
            name: adminName,
            day_perk: dayPerk,
            night_perk: nightPerk
        });
        
        updateAdminSelect();
        updateAdminList();
        document.getElementById('newAdminName').value = '';
        document.getElementById('dayPerk').value = '';
        document.getElementById('nightPerk').value = '';
        saveData();
        
        alert('Администратор успешно добавлен!');
    } catch (error) {
        console.error('Ошибка при добавлении администратора:', error);
        alert('Ошибка при добавлении администратора: ' + error.message);
    }
}

async function deleteAdmin(adminName) {
    if (!confirm('Вы уверены, что хотите удалить этого администратора?')) {
        return;
    }
    
    if (!currentUserId) {
        alert('Ошибка: не найден ID пользователя');
        return;
    }
    
    try {
        // Отправляем запрос на удаление в БД
        const response = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'deleteAdmin',
                data: {
                    user_id: currentUserId,
                    name: adminName
                }
            })
        });

        if (!response.ok) {
            throw new Error('Ошибка удаления администратора из БД');
        }

        // Удаляем из локального массива
        admins = admins.filter(admin => admin.name !== adminName);
        updateAdminSelect();
        updateAdminList();
        saveData();
        
        alert('Администратор успешно удален!');
    } catch (error) {
        console.error('Ошибка при удалении администратора:', error);
        alert('Ошибка при удалении администратора: ' + error.message);
    }
}

function updateAdminSelect() {
    const select = document.getElementById('adminSelect');
    select.innerHTML = '<option value="">Выберите админа</option>';
    admins.forEach(admin => {
        const option = document.createElement('option');
        option.value = admin.name || admin;
        option.textContent = admin.name || admin;
        select.appendChild(option);
    });
}

function updateAdminList() {
    const adminList = document.getElementById('adminList');
    adminList.innerHTML = '';
    admins.forEach(admin => {
        const adminName = admin.name || admin;
        const adminItem = document.createElement('div');
        adminItem.className = 'admin-item';
        adminItem.innerHTML = `
            <span>${adminName}</span>
            ${admin.day_perk ? `<small>День: ${admin.day_perk}</small>` : ''}
            ${admin.night_perk ? `<small>Ночь: ${admin.night_perk}</small>` : ''}
            <button class="delete-btn" data-admin-name="${adminName}">Удалить</button>
        `;
        adminList.appendChild(adminItem);
    });
    
    // Добавляем обработчики событий для кнопок удаления админов
    const adminDeleteButtons = adminList.querySelectorAll('.delete-btn');
    adminDeleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const adminName = this.getAttribute('data-admin-name');
            deleteAdmin(adminName);
        });
    });
}

// Финансовые расчеты
function updateFinancialTotal() {
    console.log('updateFinancialTotal вызвана');
    const cash = parseFloat(document.getElementById('cashInput').value) || 0;
    const cashless = parseFloat(document.getElementById('cashlessInput').value) || 0;
    const yookassa = parseFloat(document.getElementById('yookassaInput').value) || 0;
    const total = cash + cashless + yookassa;
    
    console.log('Расчеты:', { cash, cashless, yookassa, total });
    
    const totalInput = document.getElementById('totalInput');
    if (totalInput) {
        totalInput.value = Math.round(total);
        console.log('Итог обновлен:', Math.round(total));
    } else {
        console.error('Элемент totalInput не найден');
    }
    // ВАЖНО: не вызывать здесь updateAllCalculations(), чтобы избежать рекурсии
}

// Управление пакетами
function changeQuantity(type, change) {
    console.log('changeQuantity вызвана:', { type, change });
    packages[type] = Math.max(0, packages[type] + change);
    const quantityElement = document.getElementById(`${type}Quantity`);
    if (quantityElement) {
        quantityElement.value = packages[type];
        console.log('Количество обновлено:', packages[type]);
    } else {
        console.error('Элемент не найден:', `${type}Quantity`);
    }
    saveData();
}

// Бонусы
function addBonus() {
    const amount = parseFloat(document.getElementById('bonusAmount').value) || 0;
    const reason = document.getElementById('bonusReason').value.trim();
    const nickname = document.getElementById('bonusNickname').value.trim();
    
    if (amount > 0 && reason && nickname) {
        const bonus = {
            id: Date.now(),
            amount: amount,
            reason: reason,
            nickname: nickname
        };
        bonuses.push(bonus);
        updateBonusList();
        updateBonusTotal();
        clearBonusForm();
        saveData();
    }
}

function deleteBonus(id) {
    bonuses = bonuses.filter(bonus => bonus.id !== id);
    updateBonusList();
    updateBonusTotal();
    saveData();
}

function updateBonusList() {
    const bonusList = document.getElementById('bonusList');
    bonusList.innerHTML = '';
    bonuses.forEach(bonus => {
        const bonusItem = document.createElement('div');
        bonusItem.className = 'list-item';
        bonusItem.innerHTML = `
            <span>${bonus.amount} ${bonus.reason} ${bonus.nickname}</span>
            <button class="delete-btn" data-bonus-id="${bonus.id}">Удалить</button>
        `;
        bonusList.appendChild(bonusItem);
    });
    
    // Добавляем обработчики событий для кнопок удаления бонусов
    const bonusDeleteButtons = bonusList.querySelectorAll('.delete-btn');
    bonusDeleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const bonusId = parseInt(this.getAttribute('data-bonus-id'));
            deleteBonus(bonusId);
        });
    });
}

function updateBonusTotal() {
    const total = bonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
    document.getElementById('bonusTotal').value = Math.round(total);
}

function clearBonusForm() {
    document.getElementById('bonusAmount').value = '';
    document.getElementById('bonusReason').value = '';
    document.getElementById('bonusNickname').value = '';
}

// Возвраты
function addReturn() {
    const cash = parseFloat(document.getElementById('returnCash').value) || 0;
    const cashless = parseFloat(document.getElementById('returnCashless').value) || 0;
    const reason = document.getElementById('returnReason').value.trim();
    const nickname = document.getElementById('returnNickname').value.trim();
    
    if ((cash > 0 || cashless > 0) && reason && nickname) {
        const returnItem = {
            id: Date.now(),
            cash: cash,
            cashless: cashless,
            reason: reason,
            nickname: nickname
        };
        returns.push(returnItem);
        updateReturnList();
        updateReturnTotal();
        clearReturnForm();
        saveData();
    }
}

function deleteReturn(id) {
    returns = returns.filter(returnItem => returnItem.id !== id);
    updateReturnList();
    updateReturnTotal();
    saveData();
}

function updateReturnList() {
    const returnList = document.getElementById('returnList');
    returnList.innerHTML = '';
    returns.forEach(returnItem => {
        const returnItemElement = document.createElement('div');
        returnItemElement.className = 'list-item';
        const cashText = returnItem.cash > 0 ? `${returnItem.cash} нал` : '';
        const cashlessText = returnItem.cashless > 0 ? `${returnItem.cashless} безнал` : '';
        const paymentText = [cashText, cashlessText].filter(text => text).join(' ');
        returnItemElement.innerHTML = `
            <span>${paymentText} ${returnItem.reason} ${returnItem.nickname}</span>
            <button class="delete-btn" data-return-id="${returnItem.id}">Удалить</button>
        `;
        returnList.appendChild(returnItemElement);
    });
    
    // Добавляем обработчики событий для кнопок удаления возвратов
    const returnDeleteButtons = returnList.querySelectorAll('.delete-btn');
    returnDeleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const returnId = parseInt(this.getAttribute('data-return-id'));
            deleteReturn(returnId);
        });
    });
}

function updateReturnTotal() {
    const total = returns.reduce((sum, returnItem) => sum + returnItem.cash + returnItem.cashless, 0);
    document.getElementById('returnTotal').value = Math.round(total);
}

function clearReturnForm() {
    document.getElementById('returnCash').value = '';
    document.getElementById('returnCashless').value = '';
    document.getElementById('returnReason').value = '';
    document.getElementById('returnNickname').value = '';
}

// Бар
function showAddItemModal() {
    document.getElementById('addItemModal').classList.remove('hidden');
}

function hideAddItemModal() {
    document.getElementById('addItemModal').classList.add('hidden');
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';
}

function saveItem() {
    const name = document.getElementById('itemName').value.trim();
    const price = parseFloat(document.getElementById('itemPrice').value) || 0;
    
    if (name && price > 0) {
        const item = {
            id: Date.now(),
            name: name,
            price: price,
            cashQuantity: 0,
            cashlessQuantity: 0
        };
        barItems.push(item);
        updateBarItemsList();
        updateBarTotals();
        hideAddItemModal();
        saveData();
    }
}

function deleteItem(id) {
    barItems = barItems.filter(item => item.id !== id);
    updateBarItemsList();
    updateBarTotals();
    saveData();
}

function updateBarItemsList() {
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = '';
    barItems.forEach(item => {
        const itemRow = document.createElement('div');
        itemRow.className = 'item-row';
        itemRow.innerHTML = `
            <div class="item-name">${item.name} (${item.price})</div>
            <div class="item-controls">
                <label>Нал:</label>
                <button class="btn btn-quantity" data-item-id="${item.id}" data-type="cash" data-change="-1">-</button>
                <input type="number" class="quantity-input" value="${item.cashQuantity}" readonly>
                <button class="btn btn-quantity" data-item-id="${item.id}" data-type="cash" data-change="1">+</button>
            </div>
            <div class="item-controls">
                <label>Безнал:</label>
                <button class="btn btn-quantity" data-item-id="${item.id}" data-type="cashless" data-change="-1">-</button>
                <input type="number" class="quantity-input" value="${item.cashlessQuantity}" readonly>
                <button class="btn btn-quantity" data-item-id="${item.id}" data-type="cashless" data-change="1">+</button>
            </div>
            <button class="delete-btn" data-item-id="${item.id}">Удалить</button>
        `;
        itemsList.appendChild(itemRow);
    });
    
    // Добавляем обработчики событий для кнопок товаров
    const quantityButtons = itemsList.querySelectorAll('.btn-quantity');
    quantityButtons.forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-item-id'));
            const type = this.getAttribute('data-type');
            const change = parseInt(this.getAttribute('data-change'));
            changeItemQuantity(itemId, type, change);
        });
    });
    
    // Добавляем обработчики событий для кнопок удаления
    const deleteButtons = itemsList.querySelectorAll('.delete-btn');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-item-id'));
            deleteItem(itemId);
        });
    });
}

function changeItemQuantity(itemId, type, change) {
    const item = barItems.find(item => item.id === itemId);
    if (item) {
        item[`${type}Quantity`] = Math.max(0, item[`${type}Quantity`] + change);
        updateBarItemsList();
        updateBarTotals();
        saveData();
    }
}

function updateBarTotals() {
    let cashTotal = 0;
    let cashlessTotal = 0;
    
    barItems.forEach(item => {
        cashTotal += item.cashQuantity * item.price;
        cashlessTotal += item.cashlessQuantity * item.price;
    });
    
    const grandTotal = cashTotal + cashlessTotal;
    
    document.getElementById('barCashTotal').value = Math.round(cashTotal);
    document.getElementById('barCashlessTotal').value = Math.round(cashlessTotal);
    document.getElementById('barGrandTotal').value = Math.round(grandTotal);
    document.getElementById('barTotalInput').value = Math.round(grandTotal);
    // ВАЖНО: не вызывать здесь updateAllCalculations(), чтобы избежать рекурсии
}

// Обновление всех расчетов
function updateAllCalculations() {
    updateFinancialTotal();
    updateBarTotals();
    updateBonusTotal();
    updateReturnTotal();
}

// Генерация отчета (удалена дублирующая функция)

// Закрытие смены
const LEDGER_KEY = 'shiftLedgerV1';

function openCloseShiftModal() {
    // Дата и день недели
    const now = new Date();
    const date = now.toISOString().slice(0,10);
    const weekday = now.toLocaleDateString('ru-RU', { weekday: 'long' });
    document.getElementById('ledgerDateInfo').value = `${date} · ${weekday}`;

    // Текущая смена/админ
    const shift = document.getElementById('shiftSelect').value === 'day' ? 'День' : 'Ночь';
    document.getElementById('ledgerShift').value = shift;
    const admin = document.getElementById('adminSelect').value || 'Не выбран';
    document.getElementById('ledgerAdmin').value = admin;

    // На начало: для Дня берём предыдущее поле "Итог" ночи, для Ночи — предыдущее Итог дня
    const prev = getLastLedgerForOppositeShift(shift);
    const start = prev ? Number(prev.end || 0) : 0; // старт = конец предыдущей противоположной смены
    document.getElementById('ledgerStart').value = Math.round(start);

    // Выручка нал: перенос из Финансов (наличные), если пусто — из Бара нал
    const financeCash = parseFloat(document.getElementById('cashInput').value) || 0;
    const barCash = parseFloat(document.getElementById('barCashTotal').value) || 0;
    const cashRevenue = financeCash > 0 ? financeCash : barCash;
    document.getElementById('ledgerCashRevenue').value = Math.round(cashRevenue);

    // Инкасс по умолчанию 0
    document.getElementById('ledgerEncash').value = '';

    // На конец = На начало + Выручка нал - Инкасс
    const end = start + barCash;
    document.getElementById('ledgerEnd').value = Math.round(end);

    // Факт: подставим прошлое значение этого типа смены (если есть)
    const lastSame = getLastLedgerForOppositeShift(shift==='День'?'Ночь':'День') ? null : null; // no-op to keep function used above
    const lastForSameShift = getLastLedgerForSameShift(shift);
    const defaultFact = lastForSameShift ? Number(lastForSameShift.fact||0) : 0;
    document.getElementById('ledgerFact').value = defaultFact ? Math.round(defaultFact) : '';
    // Итог = Факт - На конец
    const initialResult = (defaultFact - end);
    document.getElementById('ledgerResult').value = Math.round(initialResult);

    // Слушатели пересчёта
    ['ledgerEncash','ledgerFact'].forEach(id=>{
        document.getElementById(id).oninput = recomputeLedgerModal;
    });

    document.getElementById('closeShiftModal').classList.remove('hidden');
}

function recomputeLedgerModal(){
    const start = parseFloat(document.getElementById('ledgerStart').value) || 0;
    const cash = parseFloat(document.getElementById('ledgerCashRevenue').value) || 0;
    const encash = parseFloat(document.getElementById('ledgerEncash').value) || 0;
    const fact = parseFloat(document.getElementById('ledgerFact').value) || 0;
    const end = start + cash - encash; // На конец
    const result = fact - end;         // Итог
    document.getElementById('ledgerEnd').value = Math.round(end);
    document.getElementById('ledgerResult').value = Math.round(result);
}

function getLastLedgerForOppositeShift(currentShift){
    try {
        const all = JSON.parse(localStorage.getItem(LEDGER_KEY)) || [];
        const target = currentShift === 'День' ? 'Ночь' : 'День';
        const filtered = all.filter(r=>r.shift===target);
        filtered.sort((a,b)=> a.date<b.date?1:-1);
        return filtered[0] || null;
    } catch { return null; }
}

function getLastLedgerForSameShift(currentShift){
    try {
        const all = JSON.parse(localStorage.getItem(LEDGER_KEY)) || [];
        const filtered = all.filter(r=>r.shift===currentShift);
        filtered.sort((a,b)=> a.date<b.date?1:-1);
        return filtered[0] || null;
    } catch { return null; }
}

function saveLedgerRecord(){
    const [date, weekday] = (document.getElementById('ledgerDateInfo').value || '').split(' · ');
    const shift = document.getElementById('ledgerShift').value;
    const admin = document.getElementById('ledgerAdmin').value;
    const start = parseFloat(document.getElementById('ledgerStart').value) || 0;
    const cashRevenue = parseFloat(document.getElementById('ledgerCashRevenue').value) || 0;
    const encash = parseFloat(document.getElementById('ledgerEncash').value) || 0;
    const end = parseFloat(document.getElementById('ledgerEnd').value) || 0;
    const fact = parseFloat(document.getElementById('ledgerFact').value) || 0;
    const result = parseFloat(document.getElementById('ledgerResult').value) || 0;
    const comment = (document.getElementById('ledgerComment')?document.getElementById('ledgerComment').value.trim():'');

    const rec = { id: Date.now(), date, weekday, shift, admin, start, cashRevenue, end, fact, encash, result, comment, history: [] };
    let all = [];
    try { all = JSON.parse(localStorage.getItem(LEDGER_KEY)) || []; } catch { all = []; }
    // защита от дублей по дате+смене
    if (all.some(r=> r.date===date && r.shift===shift)) {
        alert('Запись на эту дату и смену уже существует. Отменено.');
        return;
    }
    all.push(rec);
    localStorage.setItem(LEDGER_KEY, JSON.stringify(all));

    // Запись продаж по бар-товарам в инвентарь (journal.html читает inventoryV1)
    try {
        const invKey = 'inventoryV1';
        const invOpsKey = 'inventoryOpsV1';
        const data = JSON.parse(localStorage.getItem('shiftData')) || {}; const items = data.barItems || [];
        let inventory = JSON.parse(localStorage.getItem(invKey)) || [];
        let ops = JSON.parse(localStorage.getItem(invOpsKey)) || [];
        items.forEach(it=>{
            const soldQty = (Number(it.cashQuantity)||0) + (Number(it.cashlessQuantity)||0);
            if(soldQty>0){
                let row = inventory.find(x=>x.name===it.name);
                if(!row){ row = {name:it.name, opening:0, fridge:0, stock:0, incoming:0, writeoff:0, give_day:0, give_night:0, sold:0, lost:0}; inventory.push(row); }
                row.sold = (row.sold||0) + soldQty;
                ops.push({id:Date.now(), date, name:it.name, qty:soldQty, type:'sold', shift});
            }
        });
        localStorage.setItem(invKey, JSON.stringify(inventory));
        localStorage.setItem(invOpsKey, JSON.stringify(ops));
    } catch(e) { console.warn('Inventory write failed', e); }

    document.getElementById('closeShiftModal').classList.add('hidden');
    alert('Запись смены сохранена в журнал.');
}

// Сохранение и загрузка данных
function saveData() {
    const data = {
        admins: admins,
        bonuses: bonuses,
        returns: returns,
        barItems: barItems,
        packages: packages
    };
    localStorage.setItem('shiftData', JSON.stringify(data));
}

function loadData() {
    const data = localStorage.getItem('shiftData');
    if (data) {
        const parsedData = JSON.parse(data);
        admins = parsedData.admins || [];
        bonuses = parsedData.bonuses || [];
        returns = parsedData.returns || [];
        barItems = parsedData.barItems || [];
        packages = parsedData.packages || { hours5: 0, night: 0 };
        
        // Миграция старых данных: конвертируем quantity в cashQuantity и cashlessQuantity
        let needsSave = false;
        barItems.forEach(item => {
            if (item.hasOwnProperty('quantity') && !item.hasOwnProperty('cashQuantity')) {
                item.cashQuantity = item.quantity || 0;
                item.cashlessQuantity = 0;
                delete item.quantity;
                needsSave = true;
            }
        });
        
        // Сохраняем обновленные данные, если была миграция
        if (needsSave) {
            saveData();
        }
        
        // Обновление интерфейса
        updateAdminList();
        updateBonusList();
        updateReturnList();
        updateBarItemsList();
        
        // Обновление количеств пакетов
        document.getElementById('hours5Quantity').value = packages.hours5;
        document.getElementById('nightQuantity').value = packages.night;
    }
}

// Автосохранение и восстановление данных
function autoSave() {
    try {
        saveData();
        console.log('Автосохранение выполнено:', new Date().toLocaleTimeString());
        
        // Показываем индикатор автосохранения
        showAutoSaveIndicator();
    } catch (error) {
        console.error('Ошибка автосохранения:', error);
    }
}

function setupAutoSaveOnChange() {
    // Сохранение при изменении полей ввода
    const inputs = document.querySelectorAll('input[type="number"], input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('change', () => {
            setTimeout(autoSave, 1000); // Сохраняем через секунду после изменения
        });
    });
    
    // Сохранение при закрытии страницы
    window.addEventListener('beforeunload', function(e) {
        saveData();
        console.log('Данные сохранены при закрытии страницы');
    });
    
    // Сохранение при потере фокуса
    window.addEventListener('blur', function() {
        saveData();
        console.log('Данные сохранены при потере фокуса');
    });
}

function showAutoSaveIndicator() {
    // Создаем или обновляем индикатор автосохранения
    let indicator = document.getElementById('autoSaveIndicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'autoSaveIndicator';
        indicator.style.cssText = `
            position: fixed;
            top: 10px;
            left: 10px;
            background: #22C55E;
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s;
        `;
        document.body.appendChild(indicator);
    }
    
    indicator.textContent = `✓ Автосохранение: ${new Date().toLocaleTimeString()}`;
    indicator.style.opacity = '1';
    
    // Скрываем через 3 секунды
    setTimeout(() => {
        if (indicator) {
            indicator.style.opacity = '0';
        }
    }, 3000);
}

// Восстановление данных при загрузке страницы
function restoreData() {
    try {
        const data = localStorage.getItem('shiftData');
        if (data) {
            const parsedData = JSON.parse(data);
            console.log('Данные восстановлены из localStorage');
            return parsedData;
        }
    } catch (error) {
        console.error('Ошибка восстановления данных:', error);
    }
    return null;
}

// Проверка целостности данных
function validateData() {
    try {
        const data = localStorage.getItem('shiftData');
        if (data) {
            JSON.parse(data);
            return true;
        }
    } catch (error) {
        console.error('Данные повреждены:', error);
        return false;
    }
    return false;
}

// Система авторизации
let currentClub = null;
let currentUser = null;
let currentUserId = null; // ID пользователя в БД

function checkClubAuthorization() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const currentClubKey = localStorage.getItem('currentClub');
    const clubName = localStorage.getItem('clubName');
    const userLogin = localStorage.getItem('userLogin');
    const userId = localStorage.getItem('userId');
    
    if (isAuthenticated !== 'true' || !currentClubKey || !clubName || !userLogin || !userId) {
        // Если нет авторизации, перенаправляем на страницу входа
        window.location.href = 'login.html';
        return;
    }
    
    // Устанавливаем текущий клуб и пользователя
    currentClub = currentClubKey;
    currentUserId = parseInt(userId);
    currentUser = {
        id: currentUserId,
        login: userLogin,
        name: clubName,
        role: localStorage.getItem('userRole') || 'admin'
    };
    
    console.log('Авторизован пользователь:', userLogin, 'клуб:', clubName, 'ID:', currentUserId);
    
    // Отображаем информацию о клубе
    updateClubInfo();
    
    // Загружаем админов из БД
    loadAdminsFromDB();
}

// Функция обновления информации о клубе
function updateClubInfo() {
    const clubNameElement = document.getElementById('currentClubName');
    const userLoginElement = document.getElementById('currentUserLogin');
    
    if (clubNameElement) {
        clubNameElement.textContent = `Клуб: ${localStorage.getItem('clubName') || 'Неизвестно'}`;
    }
    
    if (userLoginElement) {
        userLoginElement.textContent = `Пользователь: ${localStorage.getItem('userLogin') || 'Неизвестно'}`;
    }
}

// Функция загрузки админов из БД
async function loadAdminsFromDB() {
    try {
        if (!currentUserId) return;
        
        const response = await fetch(`api.php?action=getAdmins&user_id=${currentUserId}`);
        if (!response.ok) {
            throw new Error('Ошибка загрузки администраторов');
        }
        
        const data = await response.json();
        if (data.admins) {
            admins = data.admins;
            updateAdminSelect();
            updateAdminList();
            console.log('Администраторы загружены из БД:', admins);
        }
    } catch (error) {
        console.error('Ошибка при загрузке администраторов:', error);
        // Продолжаем работу с локальными данными
    }
}

// Функция выхода из системы
function logout() {
    if (confirm('Вы уверены, что хотите выйти из системы?')) {
        // Сохраняем текущие данные смены перед выходом
        saveData();
        
        // Очищаем данные авторизации
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('currentClub');
        localStorage.removeItem('clubName');
        localStorage.removeItem('userLogin');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userId');
        
        // Перенаправляем на страницу входа
        window.location.href = 'login.html';
    }
}



function getClubDataKey() {
    const currentClubKey = localStorage.getItem('currentClub');
    const userId = localStorage.getItem('userId');
    return currentClubKey && userId ? `clubData_${currentClubKey}_${userId}` : 'shiftData';
}

// Функции расчёта итогов
function calculateCashTotal() {
    return barItems.reduce((sum, item) => sum + (item.cashQuantity * item.price), 0);
}

function calculateCashlessTotal() {
    return barItems.reduce((sum, item) => sum + (item.cashlessQuantity * item.price), 0);
}

function calculateFinancialTotal() {
    return calculateCashTotal() + calculateCashlessTotal();
}

// Функция генерации отчёта
function generateReport() {
    try {
        // Собираем данные для отчёта
        const reportData = {
            date: new Date().toLocaleDateString('ru-RU'),
            time: new Date().toLocaleTimeString('ru-RU'),
            club: localStorage.getItem('clubName'),
            user: localStorage.getItem('userLogin'),
            admins: admins.length,
            bonuses: bonuses.reduce((sum, bonus) => sum + bonus.amount, 0),
            returns: returns.reduce((sum, ret) => sum + ret.amount, 0),
            barItems: barItems.length,
            packages: packages,
            barTotal: calculateBarTotal()
        };

        // Создаём отчёт
        const reportText = `
ОТЧЁТ ПО СМЕНЕ
================
Дата: ${reportData.date}
Время: ${reportData.time}
Клуб: ${reportData.club}
Пользователь: ${reportData.user}

СТАТИСТИКА:
- Администраторов: ${reportData.admins}
- Бонусов выдано: ${reportData.bonuses} ₽
- Возвратов: ${reportData.returns} ₽
- Товаров в баре: ${reportData.barItems}
- Пакетов 5ч: ${reportData.packages.hours5}
- Пакетов ночь: ${reportData.packages.night}
- Итого по бару: ${reportData.barTotal} ₽

ДЕТАЛИ ПО АДМИНИСТРАТОРАМ:
${admins.map(admin => `- ${admin.name}: ${admin.cash} ₽ (нал) + ${admin.cashless} ₽ (безнал)`).join('\n')}

ДЕТАЛИ ПО БОНУСАМ:
${bonuses.map(bonus => `- ${bonus.description}: ${bonus.amount} ₽`).join('\n')}

ДЕТАЛИ ПО ВОЗВРАТАМ:
${returns.map(ret => `- ${ret.description}: ${ret.amount} ₽`).join('\n')}
        `;

        // Открываем отчёт в новом окне
        const reportWindow = window.open('', '_blank', 'width=800,height=600');
        reportWindow.document.write(`
            <html>
                <head>
                    <title>Отчёт по смене - ${reportData.club}</title>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
                        h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
                        pre { background: #f5f5f5; padding: 15px; border-radius: 5px; white-space: pre-wrap; }
                        .header { text-align: center; margin-bottom: 30px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Отчёт по смене</h1>
                        <p>Клуб: ${reportData.club} | Дата: ${reportData.date} ${reportData.time}</p>
                    </div>
                    <pre>${reportText}</pre>
                    <script>
                        window.onload = function() {
                            window.print();
                        }
                    </script>
                </body>
            </html>
        `);
        reportWindow.document.close();

        console.log('Отчёт сгенерирован:', reportData);
    } catch (error) {
        console.error('Ошибка при генерации отчёта:', error);
        alert('Ошибка при генерации отчёта');
    }
}

// Функция закрытия смены
function openCloseShiftModal() {
    // Создаём модальное окно
    const modal = document.createElement('div');
    modal.id = 'closeShiftModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
            <h2 style="margin: 0 0 20px 0; color: #333; text-align: center;">
                <i class="fas fa-door-closed"></i> Закрытие смены
            </h2>
            
            <div style="margin-bottom: 20px;">
                <h3 style="color: #666; margin-bottom: 10px;">Итоговая информация:</h3>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <p><strong>Клуб:</strong> ${localStorage.getItem('clubName')}</p>
                    <p><strong>Пользователь:</strong> ${localStorage.getItem('userLogin')}</p>
                    <p><strong>Дата:</strong> ${new Date().toLocaleDateString('ru-RU')}</p>
                    <p><strong>Время:</strong> ${new Date().toLocaleTimeString('ru-RU')}</p>
                </div>
                
                <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h4 style="margin: 0 0 10px 0; color: #2d5a2d;">Финансовые итоги:</h4>
                    <p><strong>Наличные:</strong> ${calculateCashTotal()} ₽</p>
                    <p><strong>Безналичные:</strong> ${calculateCashlessTotal()} ₽</p>
                    <p><strong>Общий итог:</strong> ${calculateFinancialTotal()} ₽</p>
                </div>
            </div>
            
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button id="confirmCloseShift" style="background: #dc3545; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-size: 16px;">
                    <i class="fas fa-check"></i> Закрыть смену
                </button>
                <button id="cancelCloseShift" style="background: #6c757d; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-size: 16px;">
                    <i class="fas fa-times"></i> Отмена
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Обработчики событий
    document.getElementById('confirmCloseShift').addEventListener('click', function() {
        closeShift();
        document.body.removeChild(modal);
    });

    document.getElementById('cancelCloseShift').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    // Закрытие по клику на фон
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Функция закрытия смены
async function closeShift() {
    try {
        if (!currentUserId) {
            alert('Ошибка: не найден ID пользователя');
            return;
        }

        // Создаём запись о закрытии смены для БД
        const shiftData = {
            user_id: currentUserId,
            date: new Date().toISOString().slice(0,10),
            shift_type: document.getElementById('shiftSelect').value || 'day',
            admin_name: document.getElementById('adminSelect').value || 'Не выбран',
            start_cash: parseFloat(document.getElementById('cashInput').value) || 0,
            cash_revenue: calculateCashTotal(),
            cashless_revenue: calculateCashlessTotal(),
            yookassa_revenue: parseFloat(document.getElementById('yookassaInput').value) || 0,
            total_revenue: calculateFinancialTotal(),
            end_cash: parseFloat(document.getElementById('endCashInput').value) || 0,
            fact_cash: parseFloat(document.getElementById('factCashInput').value) || 0,
            result_cash: 0, // Рассчитывается автоматически
            comment: document.getElementById('commentInput').value || '',
            is_closed: true
        };

        // Отправляем данные в БД
        const response = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'saveShift',
                data: shiftData
            })
        });

        if (!response.ok) {
            throw new Error('Ошибка сохранения смены в БД');
        }

        // Сохраняем в локальный журнал смен для отображения
        const ledgerRecord = {
            id: Date.now(),
            date: shiftData.date,
            time: new Date().toLocaleTimeString('ru-RU'),
            club: localStorage.getItem('clubName'),
            user: localStorage.getItem('userLogin'),
            admins: [...admins],
            bonuses: [...bonuses],
            returns: [...returns],
            barItems: [...barItems],
            packages: {...packages},
            cashTotal: calculateCashTotal(),
            cashlessTotal: calculateCashlessTotal(),
            financialTotal: calculateFinancialTotal()
        };

        const ledgerData = JSON.parse(localStorage.getItem('shiftLedgerV1') || '[]');
        ledgerData.push(ledgerRecord);
        localStorage.setItem('shiftLedgerV1', JSON.stringify(ledgerData));

        // Очищаем данные смены
        admins = [];
        bonuses = [];
        returns = [];
        barItems = [];
        packages = { hours5: 0, night: 0 };

        // Сохраняем очищенные данные
        saveData();

        // Обновляем интерфейс
        updateAdminList();
        updateBonusList();
        updateReturnList();
        updateBarItemsList();
        updateFinancialTotal();

        // Обновляем количества пакетов
        document.getElementById('hours5Quantity').value = 0;
        document.getElementById('nightQuantity').value = 0;

        alert('Смена успешно закрыта! Данные сохранены в БД и журнал смен.');
        console.log('Смена закрыта:', ledgerRecord);
    } catch (error) {
        console.error('Ошибка при закрытии смены:', error);
        alert('Ошибка при закрытии смены: ' + error.message);
    }
}

// Обновляем функции сохранения и загрузки для работы с клубами
function saveData() {
    const data = {
        admins: admins,
        bonuses: bonuses,
        returns: returns,
        barItems: barItems,
        packages: packages,
        club: currentClub,
        lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(getClubDataKey(), JSON.stringify(data));
}

function loadData() {
    const data = localStorage.getItem(getClubDataKey());
    if (data) {
        const parsedData = JSON.parse(data);
        admins = parsedData.admins || [];
        bonuses = parsedData.bonuses || [];
        returns = parsedData.returns || [];
        barItems = parsedData.barItems || [];
        packages = parsedData.packages || { hours5: 0, night: 0 };
        
        // Миграция старых данных: конвертируем quantity в cashQuantity и cashlessQuantity
        let needsSave = false;
        barItems.forEach(item => {
            if (item.hasOwnProperty('quantity') && !item.hasOwnProperty('cashQuantity')) {
                item.cashQuantity = item.quantity || 0;
                item.cashlessQuantity = 0;
                delete item.quantity;
                needsSave = true;
            }
        });
        
        // Сохраняем обновленные данные, если была миграция
        if (needsSave) {
            saveData();
        }
        
        // Обновление интерфейса
        updateAdminList();
        updateBonusList();
        updateReturnList();
        updateBarItemsList();
        
        // Обновление количеств пакетов
        document.getElementById('hours5Quantity').value = packages.hours5;
        document.getElementById('nightQuantity').value = packages.night;
    }
}
