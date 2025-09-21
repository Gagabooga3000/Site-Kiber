// Простая версия для тестирования
console.log('Простой скрипт загружен');

// Тестовая функция
function testFunction() {
    alert('JavaScript работает!');
    console.log('Тестовая функция вызвана');
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен');
    
    // Добавляем тестовую кнопку
    const testBtn = document.createElement('button');
    testBtn.textContent = 'Тест JS';
    testBtn.style.position = 'fixed';
    testBtn.style.top = '10px';
    testBtn.style.right = '10px';
    testBtn.style.zIndex = '9999';
    testBtn.style.padding = '10px 20px';
    testBtn.style.background = '#007bff';
    testBtn.style.color = 'white';
    testBtn.style.border = 'none';
    testBtn.style.borderRadius = '5px';
    testBtn.style.cursor = 'pointer';
    testBtn.onclick = testFunction;
    document.body.appendChild(testBtn);
    
    // Тестируем основные кнопки
    const manageAdminsBtn = document.getElementById('manageAdminsBtn');
    if (manageAdminsBtn) {
        manageAdminsBtn.addEventListener('click', function() {
            console.log('Кнопка управления админами нажата');
            alert('Кнопка управления админами работает!');
        });
        console.log('Обработчик для manageAdminsBtn добавлен');
    } else {
        console.error('Элемент manageAdminsBtn не найден');
    }
    
    const addAdminBtn = document.getElementById('addAdminBtn');
    if (addAdminBtn) {
        addAdminBtn.addEventListener('click', function() {
            console.log('Кнопка добавления админа нажата');
            alert('Кнопка добавления админа работает!');
        });
        console.log('Обработчик для addAdminBtn добавлен');
    } else {
        console.error('Элемент addAdminBtn не найден');
    }
    
    // Тестируем кнопки пакетов
    const hours5Minus = document.getElementById('hours5Minus');
    if (hours5Minus) {
        hours5Minus.addEventListener('click', function() {
            console.log('Кнопка hours5Minus нажата');
            alert('Кнопка 5 часов - работает!');
        });
        console.log('Обработчик для hours5Minus добавлен');
    } else {
        console.error('Элемент hours5Minus не найден');
    }
    
    const hours5Plus = document.getElementById('hours5Plus');
    if (hours5Plus) {
        hours5Plus.addEventListener('click', function() {
            console.log('Кнопка hours5Plus нажата');
            alert('Кнопка 5 часов + работает!');
        });
        console.log('Обработчик для hours5Plus добавлен');
    } else {
        console.error('Элемент hours5Plus не найден');
    }
    
    // Тестируем кнопки ночи
    const nightMinus = document.getElementById('nightMinus');
    if (nightMinus) {
        nightMinus.addEventListener('click', function() {
            console.log('Кнопка nightMinus нажата');
            alert('Кнопка Ночь - работает!');
        });
        console.log('Обработчик для nightMinus добавлен');
    } else {
        console.error('Элемент nightMinus не найден');
    }
    
    const nightPlus = document.getElementById('nightPlus');
    if (nightPlus) {
        nightPlus.addEventListener('click', function() {
            console.log('Кнопка nightPlus нажата');
            alert('Кнопка Ночь + работает!');
        });
        console.log('Обработчик для nightPlus добавлен');
    } else {
        console.error('Элемент nightPlus не найден');
    }
    
    console.log('Все обработчики настроены');
});
