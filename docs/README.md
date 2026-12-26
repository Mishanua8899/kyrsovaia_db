# Arena — платформа для управления турнирами

Веб-приложение для организации и проведения спортивных турниров по футболу и баскетболу. Поддерживает два формата соревнований — чемпионат (круговой турнир) и плейофф (single elimination), ведение протоколов матчей, статистику игроков, турнирную таблицу и роли пользователей ORGANIZER и SUPER_ADMIN.

Стек проекта: на бэкенде используется NestJS 10, Prisma ORM, MySQL через драйвер `@prisma/adapter-mariadb`, JWT-авторизация через `@nestjs/jwt` и валидация DTO через `class-validator`. На фронтенде — React 18, TypeScript, Vite, React Router, Axios и jwt-decode.

## Стек

| Слой | Технологии |
|---|---|
| **Backend** | NestJS 10, Prisma ORM, MySQL, JWT (`@nestjs/jwt`), `class-validator` |
| **Frontend** | React 18, TypeScript, Vite, React Router, Axios, `jwt-decode` |
| **БД** | MySQL (драйвер `@prisma/adapter-mariadb`) |


## Запуск

1. **Проверьте требования.** Установите Node.js 18+ (рекомендуется 20 LTS), npm 9+, MySQL 10.6+.

2. **Связка БД и Prisma-схемы.** Создайте базу в СУБД, затем примените схему командой `npx prisma db push`. Команда создаст таблицы `users`, `tournaments`, `teams`, `team_members`, `tournament_rounds`, `tournament_matches`, `match_player_stats`, enum-ы и каскады `onDelete: Cascade`.

3. **Настройте backend-окружение.** Перейдите в папку бэкенда и создайте файл `.env` `DATABASE_URL`,`JWT_SECRET`,`DATABASE_HOST`,`DATABASE_USER`,`DATABASE_PASSWORD`
,`DATABASE_NAME`


4. **Установите зависимости backend и сгенерируйте Prisma Client**
    ```bash 
    npm install
    npx prisma generate
    ```

5. **Запустите backend**
    ```bash 
    npm run start:dev
    ```

6. **Откройте новый терминал и установите зависимости frontend**
    ```bash 
    cd frontend
    npm install
    ```

7. **Запустите frontend**
    ```bash 
    npm run dev
    ```