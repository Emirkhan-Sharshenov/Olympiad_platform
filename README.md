# OlympIQ — ИИ-платформа для олимпиадников

## Быстрый старт

```bash
# 1. Установи зависимости (ВАЖНО: зафиксированы версии Prisma 5.16)
npm install

# 2. Создай .env и вставь GROQ_API_KEY (console.groq.com — бесплатно)

# 3. База данных
npx prisma generate
npm run db:push
npm run db:seed

# 4. Запуск
npm run dev
# → http://localhost:3000
```

## Тестовые аккаунты (пароль: password123)

| Роль    | Email                   |
|---------|-------------------------|
| Ученик  | student@olympiq.kz      |
| Учитель | teacher@olympiq.kz      |
| Админ   | admin@olympiq.kz        |

## Стек

- **Next.js 14.2.5** — App Router
- **Prisma 5.16** — ORM + SQLite
- **Groq API** — Llama 3.3 70B (бесплатно, быстро)
- **JWT** — авторизация

## Возможности

- 55+ задач по математике, физике, информатике, химии
- Уровни: Лёгкая, Средняя, Сложная, **Олимпийский (IMO, IPhO, IOI)**
- К каждой задаче: подсказки + источники/ссылки на материалы
- ИИ-наставник: чат, подсказки, полное решение, SVG-иллюстрации
- XP, стрики, достижения, рейтинг, турниры

## Ключевые файлы

```
prisma/seed.ts          — все задачи с подсказками и источниками
src/lib/ai.ts           — Groq API, меняй модель здесь
src/lib/gamification.ts — XP, стрики, достижения
src/app/api/            — все REST API endpoints
src/components/practice/TaskCard.tsx — карточка задачи
```

## Добавить задачу

В `prisma/seed.ts` добавь в массив `taskDefs`:
```ts
{
  task: {
    title: 'Название',
    body: 'Условие задачи (HTML)',
    difficulty: 'OLYMPIAD', // EASY | MEDIUM | HARD | OLYMPIAD
    answer: 'правильный ответ',
    explanation: 'разбор решения',
    points: 200,
    source: 'IMO 2025',
    year: 2025,
    subjectId: math.id,
    topicId: algebra.id,
    isVerified: true,
  },
  hints: ['Первая подсказка', 'Вторая подсказка'],
  resources: [
    { title: 'IMO 2025 задачи', url: 'https://imo-official.org/', type: 'article' },
  ],
}
```

Затем: `npm run db:reset`
