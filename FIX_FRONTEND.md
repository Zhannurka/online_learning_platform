# Исправление проблемы Frontend

## Если вы видите ошибку "Invalid options object"

Выполните следующие команды **точно в таком порядке**:

### Шаг 1: Откройте PowerShell/Terminal в папке frontend

```powershell
cd O:\Codes\javaonli\online-learning-platform\frontend
```

### Шаг 2: Удалите node_modules и lock файл

```powershell
# Windows PowerShell
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue

# Linux/Mac
rm -rf node_modules package-lock.json
```

### Шаг 3: Установите зависимости с legacy-peer-deps

```powershell
npm install --legacy-peer-deps
```

### Шаг 4: Запустите приложение

```powershell
npm start
```

## Если проблема сохраняется

### Альтернативный метод 1: Использование конкретных версий

Выполните:

```powershell
npm install --legacy-peer-deps --save-exact react@18.2.0 react-dom@18.2.0 react-router-dom@6.20.0 axios@1.6.2
npm install --legacy-peer-deps --save-dev react-scripts@5.0.1
npm start
```

### Альтернативный метод 2: Использование Yarn

```powershell
# Установите Yarn
npm install -g yarn

# Удалите node_modules
Remove-Item -Recurse -Force node_modules

# Установите через Yarn
yarn install

# Запустите
yarn start
```

### Альтернативный метод 3: Downgrade react-scripts

Отредактируйте `package.json` и измените версию react-scripts:

```json
"devDependencies": {
  "react-scripts": "4.0.3"
}
```

Затем:
```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json
npm install --legacy-peer-deps
npm start
```

## Проверка успешного запуска

После выполнения команды `npm start`, вы должны увидеть:

```
Compiled successfully!

You can now view online-learning-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

Откройте браузер на `http://localhost:3000`

## Если ничего не помогает

### Чистая установка React приложения:

```powershell
# Создайте новое React приложение
npx create-react-app temp-frontend

# Скопируйте файлы из src в новое приложение
# Затем замените папку frontend на temp-frontend
```

## Backend запуск (для полноты)

Пока frontend устанавливается, в **отдельном терминале**:

```powershell
# Перейдите в backend
cd O:\Codes\javaonli\online-learning-platform\backend

# Установите зависимости (если еще не установлены)
npm install

# Создайте .env файл
Copy-Item .env.example .env

# Отредактируйте .env и укажите пароль PostgreSQL
# Затем инициализируйте БД
npm run init-db

# Запустите backend
npm run dev
```

## Быстрая проверка всей системы

После запуска обоих серверов:

1. ✅ Backend должен работать на http://localhost:5000
   - Проверка: откройте http://localhost:5000/api/health в браузере
   - Должно вернуть: `{"status":"OK",...}`

2. ✅ Frontend должен работать на http://localhost:3000
   - Проверка: откройте http://localhost:3000
   - Должна открыться главная страница

3. ✅ Войдите с демо-аккаунтом:
   - Email: `student@learning.com`
   - Password: `student123`

## Демо-аккаунты

- **Admin**: admin@learning.com / admin123
- **Teacher**: teacher@learning.com / teacher123
- **Student**: student@learning.com / student123

## Нужна помощь?

Смотрите полный файл `TROUBLESHOOTING.md` для более детальных решений.
