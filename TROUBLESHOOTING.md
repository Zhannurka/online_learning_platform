# Решение проблем

## Проблема: "Invalid options object. Dev Server has been initialized..."

Эта ошибка возникает из-за конфликта версий webpack-dev-server в react-scripts 5.0.1.

### Решение 1: Переустановка зависимостей (РЕКОМЕНДУЕТСЯ)

```bash
cd frontend

# Удалите node_modules и package-lock.json
rm -rf node_modules package-lock.json

# Установите зависимости заново
npm install

# Запустите приложение
npm start
```

### Решение 2: Использование legacy-peer-deps

```bash
cd frontend

# Удалите node_modules
rm -rf node_modules package-lock.json

# Установите с флагом --legacy-peer-deps
npm install --legacy-peer-deps

# Запустите приложение
npm start
```

### Решение 3: Использование Yarn вместо npm

```bash
cd frontend

# Установите Yarn (если еще не установлен)
npm install -g yarn

# Удалите node_modules
rm -rf node_modules

# Установите зависимости через Yarn
yarn install

# Запустите приложение
yarn start
```

## Проблема: "react-scripts not found"

Это означает, что пакет react-scripts не установлен правильно.

### Решение:

```bash
cd frontend

# Убедитесь, что package.json содержит правильную версию react-scripts
npm install react-scripts@5.0.1 --save-dev

# Запустите приложение
npm start
```

## Проблема: Backend не запускается (Database connection error)

### Решение:

1. Убедитесь, что PostgreSQL запущен:
```bash
# Windows (в PowerShell с правами администратора)
net start postgresql-x64-15

# Linux/Mac
sudo systemctl start postgresql
# или
brew services start postgresql
```

2. Проверьте настройки в `.env` файле:
```bash
cd backend

# Убедитесь, что .env существует
ls -la .env

# Если нет, создайте из примера
cp .env.example .env

# Отредактируйте .env и укажите правильные данные PostgreSQL
```

3. Создайте базу данных:
```bash
# Войдите в PostgreSQL
psql -U postgres

# Создайте базу данных
CREATE DATABASE online_learning;

# Выйдите
\q
```

4. Инициализируйте базу данных:
```bash
cd backend
npm run init-db
```

## Проблема: CORS errors

Если вы видите ошибки CORS в консоли браузера:

### Решение:

Убедитесь, что в `frontend/package.json` есть строка:
```json
"proxy": "http://localhost:5000"
```

И что backend запущен на порту 5000.

## Проблема: Port already in use

### Решение для порта 3000 (Frontend):

**Windows:**
```powershell
# Найдите процесс на порту 3000
netstat -ano | findstr :3000

# Убейте процесс (замените PID на реальный)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
# Найдите и убейте процесс
lsof -ti:3000 | xargs kill -9
```

### Решение для порта 5000 (Backend):

**Windows:**
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
lsof -ti:5000 | xargs kill -9
```

## Проблема: npm install очень медленный

### Решение:

Используйте другой registry или yarn:

```bash
# Используйте npx для установки
npx create-react-app temp-app
cd temp-app
# Скопируйте node_modules/react-scripts в ваш проект

# ИЛИ используйте yarn
npm install -g yarn
yarn install
```

## Проблема: Module not found errors

### Решение:

```bash
# Очистите кеш npm
npm cache clean --force

# Удалите node_modules и переустановите
rm -rf node_modules package-lock.json
npm install
```

## Проблема: JWT token expired

Токен истекает через 24 часа. Просто выйдите и войдите снова.

## Быстрая диагностика

### Проверка Backend:

```bash
# Проверьте, что сервер запущен
curl http://localhost:5000/api/health

# Должно вернуть: {"status":"OK","message":"Online Learning Platform API is running"}
```

### Проверка Frontend:

```bash
# Откройте в браузере
http://localhost:3000

# Проверьте консоль разработчика (F12) на наличие ошибок
```

### Проверка PostgreSQL:

```bash
# Проверьте подключение
psql -U postgres -d online_learning -c "SELECT COUNT(*) FROM users;"

# Должно вернуть количество пользователей (минимум 3)
```

## Альтернативное решение: Использование Docker (для продвинутых пользователей)

Если у вас установлен Docker, создайте `docker-compose.yml`:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: online_learning
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Затем запустите:
```bash
docker-compose up -d
```

## Контакты для помощи

Если ни одно из решений не помогло:

1. Проверьте версии Node.js и npm:
```bash
node --version  # Должно быть >= 14.0.0
npm --version   # Должно быть >= 6.0.0
```

2. Попробуйте обновить Node.js до последней LTS версии с https://nodejs.org/

3. Создайте issue на GitHub с описанием проблемы и версиями используемого ПО.
