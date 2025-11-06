# Быстрый старт

## Для тех, кто хочет быстро запустить проект

### Шаг 1: Установка PostgreSQL

Если PostgreSQL еще не установлен:

**Windows:**
Скачайте с https://www.postgresql.org/download/windows/

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Шаг 2: Создание базы данных

```bash
# Войдите в PostgreSQL (пароль по умолчанию может быть пустым или 'postgres')
psql -U postgres

# В консоли PostgreSQL выполните:
CREATE DATABASE online_learning;
\q
```

### Шаг 3: Быстрая установка

```bash
# 1. Установка зависимостей backend
cd backend
npm install

# 2. Настройка переменных окружения
cp .env.example .env
# Отредактируйте .env и укажите ваш пароль от PostgreSQL

# 3. Инициализация базы данных
npm run init-db

# 4. Запуск backend (оставьте терминал открытым)
npm run dev
```

Откройте **новый терминал**:

```bash
# 5. Установка зависимостей frontend
cd frontend
npm install

# 6. Запуск frontend
npm start
```

### Шаг 4: Откройте браузер

Откройте `http://localhost:3000` и войдите с демо-аккаунтами:

**Администратор:**
- Email: `admin@learning.com`
- Password: `admin123`

**Учитель:**
- Email: `teacher@learning.com`
- Password: `teacher123`

**Студент:**
- Email: `student@learning.com`
- Password: `student123`

---

## Возможные проблемы

### "password authentication failed"
Проверьте пароль PostgreSQL в файле `.env`

### "EADDRINUSE: address already in use"
Порт 5000 или 3000 занят. Закройте другие приложения или измените порт в настройках.

### "Cannot find module"
Убедитесь, что выполнили `npm install` в обеих директориях (backend и frontend)

---

## Что дальше?

После успешного запуска:

1. **Как Учитель**: Создайте свой первый курс
2. **Как Студент**: Запишитесь на курс и начните обучение
3. **Как Админ**: Управляйте пользователями и следите за статистикой

Полная документация в файле `README.md`
