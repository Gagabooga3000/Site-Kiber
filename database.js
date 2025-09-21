// База данных пользователей
const usersDatabase = {
    // Тюмень
    tumgol: {
        id: 'tyumen',
        login: 'tumgol',
        password: 'Tyumen2024!',
        name: 'Тюмень',
        city: 'Тюмень',
        region: 'Тюменская область',
        role: 'admin',
        created: '2024-01-01',
        lastLogin: null
    },
    
    // Белгород
    belkost: {
        id: 'belgorod',
        login: 'belkost',
        password: 'Belgorod2024!',
        name: 'Белгород',
        city: 'Белгород',
        region: 'Белгородская область',
        role: 'admin',
        created: '2024-01-01',
        lastLogin: null
    },
    
    // Златоуст
    zlatoust: {
        id: 'zlatoust',
        login: 'zlatoust',
        password: 'Zlatoust2024!',
        name: 'Златоуст',
        city: 'Златоуст',
        region: 'Челябинская область',
        role: 'admin',
        created: '2024-01-01',
        lastLogin: null
    }
};

// Функции для работы с базой данных
const Database = {
    // Проверка пользователя
    authenticateUser(login, password) {
        const user = usersDatabase[login];
        if (user && user.password === password) {
            // Обновляем время последнего входа
            user.lastLogin = new Date().toISOString();
            return {
                success: true,
                user: {
                    id: user.id,
                    login: user.login,
                    name: user.name,
                    city: user.city,
                    region: user.region,
                    role: user.role
                }
            };
        }
        return {
            success: false,
            message: 'Неверный логин или пароль'
        };
    },
    
    // Получение информации о пользователе
    getUserInfo(login) {
        const user = usersDatabase[login];
        if (user) {
            return {
                id: user.id,
                login: user.login,
                name: user.name,
                city: user.city,
                region: user.region,
                role: user.role,
                created: user.created,
                lastLogin: user.lastLogin
            };
        }
        return null;
    },
    
    // Получение всех пользователей (для админки)
    getAllUsers() {
        return Object.values(usersDatabase).map(user => ({
            id: user.id,
            login: user.login,
            name: user.name,
            city: user.city,
            region: user.region,
            role: user.role,
            created: user.created,
            lastLogin: user.lastLogin
        }));
    },
    
    // Проверка существования пользователя
    userExists(login) {
        return usersDatabase.hasOwnProperty(login);
    },
    
    // Получение данных клуба по ID
    getClubData(clubId) {
        const user = Object.values(usersDatabase).find(u => u.id === clubId);
        if (user) {
            return {
                id: user.id,
                name: user.name,
                city: user.city,
                region: user.region
            };
        }
        return null;
    }
};

// Экспорт для использования в других файлах
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Database;
} else {
    window.Database = Database;
}

