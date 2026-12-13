# Платформа-агрегатор розкладів занять

Курсова робота: вебплатформа, яка отримує розклад занять із сайтів кількох університетів
(ЛНУ ім. Івана Франка, НУ «Львівська політехніка», ТНТУ ім. Івана Пулюя), приводить його
до єдиного формату і показує зареєстрованому користувачеві для обраної групи.

## Технології

- **backend** — Node.js 24, Express 5, TypeScript, Prisma 7, PostgreSQL 17, MinIO (S3), JWT
- **frontend** — Next.js 16, React 19, SCSS, інтерфейс українською та англійською
- **docker-compose.yml** — PostgreSQL і MinIO для локального запуску

Провайдери розкладу реалізовано за шаблоном «Стратегія» (`backend/src/schedule/providers/`):
новий університет додається одним файлом без змін у решті коду.

## Запуск

Потрібні Node.js 24+ і Docker Desktop.

```bash
docker compose up -d

cd backend
cp .env.example .env   # задати власний JWT_SECRET
npm install
npm run dev            # міграції застосовуються автоматично

cd ../frontend
npm install
npm run dev
```

Відкрити http://localhost:3000, зареєструватися, у профілі обрати університет і групу.

Тести: `cd backend && npm test`.
