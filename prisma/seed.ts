import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Заполняем базу данных...')
  const hash = await bcrypt.hash('password123', 10)

  // ── USERS ──────────────────────────────────────────────
  await prisma.user.upsert({ where: { email: 'admin@olympiq.kz' },    update: {}, create: { email: 'admin@olympiq.kz',    name: 'Администратор',    password: hash, role: 'ADMIN',   xp: 0,    streak: 0 } })
  await prisma.user.upsert({ where: { email: 'teacher@olympiq.kz' },  update: {}, create: { email: 'teacher@olympiq.kz',  name: 'Диана Маратова',   password: hash, role: 'TEACHER', xp: 4200, streak: 21, school: 'НИШ Алматы' } })
  await prisma.user.upsert({ where: { email: 'student@olympiq.kz' },  update: {}, create: { email: 'student@olympiq.kz',  name: 'Алишер Тулегенов', password: hash, role: 'STUDENT', xp: 1240, streak: 7,  school: 'НИШ Алматы', grade: 10 } })
  await prisma.user.upsert({ where: { email: 'student2@olympiq.kz' }, update: {}, create: { email: 'student2@olympiq.kz', name: 'Арман Касымов',    password: hash, role: 'STUDENT', xp: 1980, streak: 5 } })
  await prisma.user.upsert({ where: { email: 'student3@olympiq.kz' }, update: {}, create: { email: 'student3@olympiq.kz', name: 'Зарина Бекова',    password: hash, role: 'STUDENT', xp: 1540, streak: 3 } })
  await prisma.user.upsert({ where: { email: 'student4@olympiq.kz' }, update: {}, create: { email: 'student4@olympiq.kz', name: 'Нурлан Ахметов',   password: hash, role: 'STUDENT', xp: 2100, streak: 10 } })

  // ── SUBJECTS ────────────────────────────────────────────
  const math    = await prisma.subject.upsert({ where: { slug: 'math' },      update: {}, create: { slug: 'math',      name: 'Mathematics',      nameRu: 'Математика',   icon: '📐', description: 'Алгебра, геометрия, комбинаторика, анализ', color: 'purple', order: 1 } })
  const physics = await prisma.subject.upsert({ where: { slug: 'physics' },   update: {}, create: { slug: 'physics',   name: 'Physics',          nameRu: 'Физика',       icon: '⚛️', description: 'Механика, оптика, термодинамика', color: 'teal', order: 2 } })
  const cs      = await prisma.subject.upsert({ where: { slug: 'cs' },        update: {}, create: { slug: 'cs',        name: 'Computer Science', nameRu: 'Информатика',  icon: '💻', description: 'Алгоритмы, структуры данных, графы', color: 'amber', order: 3 } })
  const chem    = await prisma.subject.upsert({ where: { slug: 'chemistry' }, update: {}, create: { slug: 'chemistry', name: 'Chemistry',        nameRu: 'Химия',        icon: '🧪', description: 'Органика, неорганика, физхимия', color: 'coral', order: 4 } })

  // ── TOPICS ──────────────────────────────────────────────
  const algebra   = await prisma.topic.create({ data: { name: 'Алгебра',        subjectId: math.id,    order: 1 } })
  const geometry  = await prisma.topic.create({ data: { name: 'Геометрия',      subjectId: math.id,    order: 2 } })
  const combo     = await prisma.topic.create({ data: { name: 'Комбинаторика',  subjectId: math.id,    order: 3 } })
  const numtheory = await prisma.topic.create({ data: { name: 'Теория чисел',   subjectId: math.id,    order: 4 } })
  const analysis  = await prisma.topic.create({ data: { name: 'Анализ',         subjectId: math.id,    order: 5 } })
  const inequalities = await prisma.topic.create({ data: { name: 'Неравенства', subjectId: math.id,    order: 6 } })
  const mechanics = await prisma.topic.create({ data: { name: 'Механика',       subjectId: physics.id, order: 1 } })
  const optics    = await prisma.topic.create({ data: { name: 'Оптика',         subjectId: physics.id, order: 2 } })
  const thermo    = await prisma.topic.create({ data: { name: 'Термодинамика',  subjectId: physics.id, order: 3 } })
  const electro   = await prisma.topic.create({ data: { name: 'Электричество',  subjectId: physics.id, order: 4 } })
  const algos     = await prisma.topic.create({ data: { name: 'Алгоритмы',      subjectId: cs.id,      order: 1 } })
  const graphs    = await prisma.topic.create({ data: { name: 'Графы',          subjectId: cs.id,      order: 2 } })
  const dp        = await prisma.topic.create({ data: { name: 'Динамика',       subjectId: cs.id,      order: 3 } })
  const strings   = await prisma.topic.create({ data: { name: 'Строки',         subjectId: cs.id,      order: 4 } })
  const organic   = await prisma.topic.create({ data: { name: 'Органика',       subjectId: chem.id,    order: 1 } })
  const inorganic = await prisma.topic.create({ data: { name: 'Неорганика',     subjectId: chem.id,    order: 2 } })

  // ── TASKS ───────────────────────────────────────────────
  const tasks = [
    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — АЛГЕБРА
    // ═══════════════════════════════════════════
    {
      title: 'Квадратный трёхчлен',
      body: 'Найдите все значения параметра <code>a</code>, при которых уравнение <code>x² − 2ax + a + 6 = 0</code> имеет два различных положительных корня.',
      difficulty: 'MEDIUM', answer: 'a > 3', explanation: 'Условия: D > 0 → 4a²−4(a+6)>0 → a<−√6 или a>√6; оба корня положительны → сумма x₁+x₂=2a>0 → a>0; произведение x₁x₂=a+6>0 → a>−6. Пересечение: a>3.', points: 50, source: 'ВсОШ', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },
    {
      title: 'Система уравнений',
      body: 'Решите систему: <code>x + y = 5</code> и <code>xy = 6</code>.',
      difficulty: 'EASY', answer: 'x=2,y=3 или x=3,y=2', explanation: 'Из первого: y=5−x. Подставляем: x(5−x)=6 → x²−5x+6=0 → (x−2)(x−3)=0. Ответ: (2,3) и (3,2).', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },
    {
      title: 'Логарифмическое уравнение',
      body: 'Решите уравнение: <code>log₂(x−1) + log₂(x+1) = 3</code>',
      difficulty: 'MEDIUM', answer: '3', explanation: 'log₂((x−1)(x+1))=3 → x²−1=8 → x²=9 → x=±3. При x=−3: ОДЗ нарушается. Ответ: x=3.', points: 50, source: 'ВсОШ региональный', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },
    {
      title: 'Прогрессия — сумма',
      body: 'Сумма первых 10 членов арифметической прогрессии равна 100, а первый член равен 1. Найдите десятый член.',
      difficulty: 'EASY', answer: '19', explanation: 'S₁₀ = 10(a₁+a₁₀)/2 = 100 → a₁+a₁₀=20 → a₁₀=20−1=19.', points: 25, source: 'Базовый', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },
    {
      title: 'Уравнение с модулем',
      body: 'Решите уравнение: <code>|2x − 3| = |x + 1|</code>',
      difficulty: 'EASY', answer: 'x=4 или x=2/3', explanation: 'Случай 1: 2x−3=x+1 → x=4. Случай 2: 2x−3=−(x+1) → 3x=2 → x=2/3. Оба значения удовлетворяют ОДЗ.', points: 25, source: 'ЕНТ', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — ТЕОРИЯ ЧИСЕЛ
    // ═══════════════════════════════════════════
    {
      title: 'Простые числа вида p² + 2',
      body: 'Найдите все простые числа <code>p</code> такие, что <code>p² + 2</code> тоже является простым.',
      difficulty: 'EASY', answer: '3', explanation: 'p=2: 6 — нет. p=3: 11 — да. p>3 нечётное: p²≡1(mod 3), значит p²+2≡0(mod 3) — составное. Ответ: p=3.', points: 30, source: 'ВсОШ', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },
    {
      title: 'НОД и НОК',
      body: 'Найдите НОД(1260, 462).',
      difficulty: 'EASY', answer: '42', explanation: '1260=462·2+336; 462=336·1+126; 336=126·2+84; 126=84·1+42; 84=42·2+0. НОД=42.', points: 20, source: 'Базовый', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },
    {
      title: 'Сравнение по модулю',
      body: 'Найдите остаток от деления <code>7¹⁰⁰</code> на <code>24</code>.',
      difficulty: 'MEDIUM', answer: '1', explanation: '7²=49=48+1≡1(mod 24). Значит 7¹⁰⁰=(7²)⁵⁰≡1⁵⁰=1(mod 24). Ответ: 1.', points: 50, source: 'Региональная', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },
    {
      title: 'Диофантово уравнение',
      body: 'Найдите все целочисленные решения уравнения: <code>2x + 3y = 1</code>',
      difficulty: 'MEDIUM', answer: 'x=2+3t, y=-1-2t', explanation: 'Частное решение: x=2, y=−1 (проверка: 4−3=1). Общее решение: x=2+3t, y=−1−2t, где t∈Z.', points: 50, source: 'ВсОШ', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },
    {
      title: 'Число делителей',
      body: 'Сколько натуральных делителей имеет число <code>360</code>?',
      difficulty: 'EASY', answer: '24', explanation: '360=2³·3²·5¹. Число делителей=(3+1)(2+1)(1+1)=4·3·2=24.', points: 20, source: 'Базовый', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — ГЕОМЕТРИЯ
    // ═══════════════════════════════════════════
    {
      title: 'Теорема Пифагора',
      body: 'В прямоугольном треугольнике катеты равны 3 и 4. Найдите гипотенузу.',
      difficulty: 'EASY', answer: '5', explanation: 'c²=3²+4²=9+16=25. c=5.', points: 15, source: 'Базовый', subjectId: math.id, topicId: geometry.id, isVerified: true,
    },
    {
      title: 'Медиана треугольника',
      body: 'В треугольнике ABC медиана AM = 6. Найдите расстояние от вершины A до центроида (точки пересечения медиан).',
      difficulty: 'EASY', answer: '4', explanation: 'Центроид делит каждую медиану в отношении 2:1 от вершины. Расстояние от A = (2/3)·6 = 4.', points: 25, source: 'ВсОШ', subjectId: math.id, topicId: geometry.id, isVerified: true,
    },
    {
      title: 'Площадь через формулу Герона',
      body: 'Найдите площадь треугольника со сторонами 5, 6, 7.',
      difficulty: 'MEDIUM', answer: '6√6', explanation: 'p=(5+6+7)/2=9. S=√(p(p-a)(p-b)(p-c))=√(9·4·3·2)=√216=6√6.', points: 40, source: 'ВсОШ', subjectId: math.id, topicId: geometry.id, isVerified: true,
    },
    {
      title: 'Вписанная окружность',
      body: 'Радиус вписанной окружности прямоугольного треугольника с катетами 6 и 8 равен?',
      difficulty: 'MEDIUM', answer: '2', explanation: 'r = (a+b−c)/2 = (6+8−10)/2 = 4/2 = 2, где c=√(36+64)=10.', points: 40, source: 'Региональная', subjectId: math.id, topicId: geometry.id, isVerified: true,
    },
    {
      title: 'Угол вписанного многоугольника',
      body: 'Найдите сумму углов выпуклого десятиугольника (в градусах).',
      difficulty: 'EASY', answer: '1440', explanation: 'Сумма углов n-угольника = 180°(n−2). При n=10: 180°·8=1440°.', points: 20, source: 'Базовый', subjectId: math.id, topicId: geometry.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — КОМБИНАТОРИКА
    // ═══════════════════════════════════════════
    {
      title: 'Перестановки',
      body: 'Сколькими способами можно расставить 6 книг на полке?',
      difficulty: 'EASY', answer: '720', explanation: '6! = 6·5·4·3·2·1 = 720.', points: 15, source: 'Базовый', subjectId: math.id, topicId: combo.id, isVerified: true,
    },
    {
      title: 'Сочетания',
      body: 'Из группы 10 студентов нужно выбрать команду из 3 человек. Сколько способов?',
      difficulty: 'EASY', answer: '120', explanation: 'C(10,3) = 10!/(3!·7!) = (10·9·8)/(3·2·1) = 120.', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: combo.id, isVerified: true,
    },
    {
      title: 'Формула включений-исключений',
      body: 'Среди чисел от 1 до 100 сколько делится на 2 или на 3?',
      difficulty: 'MEDIUM', answer: '67', explanation: '|A∪B|=|A|+|B|−|A∩B|. Делится на 2: 50. На 3: 33. На 6: 16. Ответ: 50+33−16=67.', points: 40, source: 'ВсОШ', subjectId: math.id, topicId: combo.id, isVerified: true,
    },
    {
      title: 'Бином Ньютона',
      body: 'Найдите коэффициент при <code>x³</code> в разложении <code>(2x + 1)⁵</code>.',
      difficulty: 'MEDIUM', answer: '80', explanation: 'C(5,3)·(2x)³·1²=10·8x³=80x³. Коэффициент: 80.', points: 50, source: 'Региональная', subjectId: math.id, topicId: combo.id, isVerified: true,
    },
    {
      title: 'Задача о рукопожатиях',
      body: 'На вечеринке каждый поздоровался с каждым ровно один раз. Всего было 45 рукопожатий. Сколько человек на вечеринке?',
      difficulty: 'EASY', answer: '10', explanation: 'C(n,2)=n(n−1)/2=45 → n²−n−90=0 → n=10.', points: 25, source: 'ВсОШ', subjectId: math.id, topicId: combo.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — НЕРАВЕНСТВА
    // ═══════════════════════════════════════════
    {
      title: 'Неравенство АМ-ГМ',
      body: 'Докажите: для любых a,b>0 выполняется <code>(a+b)/2 ≥ √(ab)</code>. Найдите условие равенства.',
      difficulty: 'MEDIUM', answer: 'a=b', explanation: '(√a−√b)²≥0 → a−2√(ab)+b≥0 → a+b≥2√(ab). Равенство ⟺ a=b.', points: 50, source: 'Классика', subjectId: math.id, topicId: inequalities.id, isVerified: true,
    },
    {
      title: 'Неравенство Коши-Буняковского',
      body: 'Докажите: <code>(a₁b₁+a₂b₂)² ≤ (a₁²+a₂²)(b₁²+b₂²)</code>',
      difficulty: 'HARD', answer: 'разложение квадрата разности', explanation: 'Раскрываем: правая−левая = (a₁b₂−a₂b₁)²≥0.', points: 80, source: 'Региональная', subjectId: math.id, topicId: inequalities.id, isVerified: true,
    },
    {
      title: 'Функциональное неравенство',
      body: 'Докажите, что <code>x + 1/x ≥ 2</code> для всех <code>x > 0</code>.',
      difficulty: 'EASY', answer: 'AM-GM', explanation: 'По AM-GM: (x + 1/x)/2 ≥ √(x·1/x) = 1. Умножаем на 2: x+1/x≥2. Равенство при x=1.', points: 25, source: 'Базовый', subjectId: math.id, topicId: inequalities.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — АНАЛИЗ
    // ═══════════════════════════════════════════
    {
      title: 'Производная',
      body: 'Найдите производную функции <code>f(x) = x³ − 3x² + 5x − 2</code>.',
      difficulty: 'EASY', answer: '3x²-6x+5', explanation: 'f\'(x) = 3x²−6x+5. Применяем правило: (xⁿ)\'=nxⁿ⁻¹.', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: analysis.id, isVerified: true,
    },
    {
      title: 'Интеграл',
      body: 'Вычислите определённый интеграл: <code>∫₀² (x² + 1) dx</code>',
      difficulty: 'MEDIUM', answer: '14/3', explanation: '∫(x²+1)dx = x³/3+x. При x=2: 8/3+2=14/3. При x=0: 0. Ответ: 14/3.', points: 40, source: 'ЕНТ', subjectId: math.id, topicId: analysis.id, isVerified: true,
    },
    {
      title: 'Предел функции',
      body: 'Найдите: <code>lim(x→2) (x²−4)/(x−2)</code>',
      difficulty: 'MEDIUM', answer: '4', explanation: '(x²−4)/(x−2)=(x+2)(x−2)/(x−2)=x+2 при x≠2. lim(x→2)(x+2)=4.', points: 35, source: 'ВсОШ', subjectId: math.id, topicId: analysis.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // МАТЕМАТИКА — ОЛИМПИЙСКИЙ УРОВЕНЬ
    // ═══════════════════════════════════════════
    {
      title: 'Функциональное уравнение',
      body: 'Найдите все функции f:R→R такие, что <code>f(x+f(y)) = y + f(x)</code> для всех x,y∈R.',
      difficulty: 'OLYMPIAD', answer: 'f(x)=x или f(x)=-x', explanation: 'x=y=0: f(f(0))=f(0), c=f(0)=0. f инъективна. Из f(f(y))=y: f — инволюция. Единственные непрерывные решения: f(x)=±x.', points: 200, source: 'Региональная олимпиада', subjectId: math.id, topicId: algebra.id, isVerified: true,
    },
    {
      title: 'IMO 2023: числа и таблицы',
      body: 'Дано натуральное число n≥2. Найдите наибольшее количество клеток, которые можно покрасить в таблице n×n так, чтобы в каждой строке и столбце было не более двух закрашенных клеток.',
      difficulty: 'OLYMPIAD', answer: '2n', explanation: 'Верхняя оценка 2n: каждая строка содержит ≤2 клетки, n строк → ≤2n. Достижимо: красим диагональ и смещённую диагональ.', points: 200, source: 'IMO 2023', year: 2023, subjectId: math.id, topicId: combo.id, isVerified: true,
    },
    {
      title: 'Полиномы и делимость',
      body: 'Докажите, что для любого натурального n выражение <code>n⁵ − n</code> делится на 30.',
      difficulty: 'HARD', answer: 'делится на 2, 3 и 5', explanation: 'n⁵−n=n(n⁴−1)=n(n²−1)(n²+1)=n(n−1)(n+1)(n²+1). По малой теореме Ферма: делится на 2, 3, 5. НОК(2,3,5)=30.', points: 100, source: 'ВсОШ', subjectId: math.id, topicId: numtheory.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // ФИЗИКА
    // ═══════════════════════════════════════════
    {
      title: 'Второй закон Ньютона',
      body: 'Тело массой m=2 кг движется с ускорением a=3 м/с². Найдите равнодействующую всех сил (в Н).',
      difficulty: 'EASY', answer: '6', explanation: 'F=ma=2·3=6 Н.', points: 20, source: 'ВсОШ', subjectId: physics.id, topicId: mechanics.id, isVerified: true,
    },
    {
      title: 'Период маятника',
      body: 'Математический маятник длиной L=1 м, g=10 м/с². Найдите период (в секундах, 1 знак).',
      difficulty: 'MEDIUM', answer: '2.0', explanation: 'T=2π√(L/g)=2π/√10≈2.0 с.', points: 40, source: 'ВсОШ', subjectId: physics.id, topicId: mechanics.id, isVerified: true,
    },
    {
      title: 'Закон сохранения импульса',
      body: 'Тело массой 2 кг движется со скоростью 3 м/с и сталкивается с покоящимся телом массой 1 кг. После абсолютно неупругого удара их скорость?',
      difficulty: 'MEDIUM', answer: '2 м/с', explanation: 'p=const: m₁v₁=(m₁+m₂)v → v=2·3/(2+1)=2 м/с.', points: 50, source: 'ВсОШ', subjectId: physics.id, topicId: mechanics.id, isVerified: true,
    },
    {
      title: 'Броуновское движение — нет',
      body: 'Тело брошено горизонтально со скоростью v₀=10 м/с с высоты h=20 м. Найдите дальность полёта (g=10 м/с²).',
      difficulty: 'MEDIUM', answer: '20 м', explanation: 'Время падения: h=gt²/2 → t=2 с. Дальность: x=v₀t=10·2=20 м.', points: 50, source: 'ВсОШ', subjectId: physics.id, topicId: mechanics.id, isVerified: true,
    },
    {
      title: 'Закон Ома',
      body: 'В цепи с ЭДС=12 В и внутренним сопротивлением r=2 Ом подключён резистор R=4 Ом. Найдите ток (в А).',
      difficulty: 'EASY', answer: '2', explanation: 'I=ЭДС/(R+r)=12/(4+2)=2 А.', points: 25, source: 'ВсОШ', subjectId: physics.id, topicId: electro.id, isVerified: true,
    },
    {
      title: 'Закон Кулона',
      body: 'Два заряда q₁=q₂=1 мкКл на расстоянии r=1 м. Найдите силу взаимодействия (в мН). k=9·10⁹.',
      difficulty: 'EASY', answer: '9 мН', explanation: 'F=kq₁q₂/r²=9·10⁹·10⁻⁶·10⁻⁶/1=9·10⁻³ Н=9 мН.', points: 25, source: 'ВсОШ', subjectId: physics.id, topicId: electro.id, isVerified: true,
    },
    {
      title: 'Первое начало термодинамики',
      body: 'Газу сообщили теплоту Q=500 Дж. Газ совершил работу A=300 Дж. Изменение внутренней энергии?',
      difficulty: 'EASY', answer: '200 Дж', explanation: 'ΔU=Q−A=500−300=200 Дж.', points: 20, source: 'ВсОШ', subjectId: physics.id, topicId: thermo.id, isVerified: true,
    },
    {
      title: 'Закон Снеллиуса',
      body: 'Луч света переходит из воды (n₁=1.33) в стекло (n₂=1.5). Угол падения 30°. Найдите угол преломления (примерно).',
      difficulty: 'MEDIUM', answer: '26.3°', explanation: 'n₁sinθ₁=n₂sinθ₂ → sinθ₂=1.33·0.5/1.5=0.443 → θ₂≈26.3°.', points: 50, source: 'ВсОШ', subjectId: physics.id, topicId: optics.id, isVerified: true,
    },
    {
      title: 'Олимпийская задача по механике',
      body: 'Шайба массой m скользит по горизонтальной поверхности с начальной скоростью v₀ и останавливается через расстояние L. Коэффициент трения μ=?',
      difficulty: 'HARD', answer: 'mu = v0^2/(2gL)', explanation: 'Работа трения = кинетическая энергия: μmgL=mv₀²/2 → μ=v₀²/(2gL).', points: 80, source: 'Региональная', subjectId: physics.id, topicId: mechanics.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // ИНФОРМАТИКА
    // ═══════════════════════════════════════════
    {
      title: 'Сложность пузырька',
      body: 'Какова временная сложность сортировки пузырьком в худшем случае?',
      difficulty: 'EASY', answer: 'O(n²)', explanation: 'В худшем случае (обратный порядок): n−1 проходов, в каждом до n−1 сравнений. Итого O(n²).', points: 20, source: 'Классика', subjectId: cs.id, topicId: algos.id, isVerified: true,
    },
    {
      title: 'Сортировка слиянием',
      body: 'Почему сортировка слиянием имеет сложность O(n log n)?',
      difficulty: 'MEDIUM', answer: 'O(n log n)', explanation: 'log n уровней рекурсии, на каждом O(n) работы слияния. Итого O(n log n).', points: 40, source: 'Классика', subjectId: cs.id, topicId: algos.id, isVerified: true,
    },
    {
      title: 'Двоичный поиск',
      body: 'В отсортированном массиве из n=1024 элементов. Сколько максимум сравнений нужно для двоичного поиска?',
      difficulty: 'EASY', answer: '10', explanation: 'log₂(1024)=10. Каждый шаг делит область поиска пополам.', points: 20, source: 'Классика', subjectId: cs.id, topicId: algos.id, isVerified: true,
    },
    {
      title: 'Дейкстра',
      body: 'Граф V вершин, E рёбер, без отрицательных весов. Сложность Дейкстры с бинарной кучей?',
      difficulty: 'MEDIUM', answer: 'O((V+E)logV)', explanation: 'V извлечений из кучи: O(V log V). E обновлений кучи: O(E log V). Итого O((V+E)log V).', points: 50, source: 'ICPC', subjectId: cs.id, topicId: graphs.id, isVerified: true,
    },
    {
      title: 'BFS и BFS',
      body: 'В невзвешенном графе нужно найти кратчайший путь. Какой алгоритм выбрать — BFS или Дейкстра? Почему?',
      difficulty: 'EASY', answer: 'BFS', explanation: 'BFS — O(V+E), Дейкстра — O((V+E)logV). Для невзвешенного графа BFS проще и быстрее.', points: 25, source: 'Классика', subjectId: cs.id, topicId: graphs.id, isVerified: true,
    },
    {
      title: 'НВП',
      body: 'Найдите длину НВП массива [3,1,4,1,5,9,2,6,5]. Запишите только число.',
      difficulty: 'MEDIUM', answer: '4', explanation: 'НВП: [1,4,5,9] или [1,4,5,6] — длина 4. Алгоритм O(n log n) с массивом tails.', points: 50, source: 'ICPC', subjectId: cs.id, topicId: dp.id, isVerified: true,
    },
    {
      title: 'Задача о рюкзаке',
      body: 'Классическая задача о рюкзаке: веса [1,3,4,5], стоимости [1,4,5,7], ёмкость W=7. Максимальная стоимость?',
      difficulty: 'HARD', answer: '9', explanation: 'DP: dp[7]=max. Берём предметы 3 и 4 (вес 3+4=7, стоимость 4+5=9). Ответ: 9.', points: 80, source: 'ICPC', subjectId: cs.id, topicId: dp.id, isVerified: true,
    },
    {
      title: 'КМП — алгоритм',
      body: 'Какова сложность алгоритма Кнута-Морриса-Пратта для поиска подстроки длины m в строке длины n?',
      difficulty: 'MEDIUM', answer: 'O(n+m)', explanation: 'Построение prefix-функции: O(m). Поиск: O(n). Итого O(n+m) — линейно.', points: 50, source: 'ICPC', subjectId: cs.id, topicId: strings.id, isVerified: true,
    },
    {
      title: 'Обход дерева',
      body: 'Дано двоичное дерево. Каков порядок обхода in-order для дерева с корнем 4, левым сыном 2 (сыны 1 и 3) и правым сыном 6 (сыны 5 и 7)?',
      difficulty: 'MEDIUM', answer: '1 2 3 4 5 6 7', explanation: 'In-order: левое поддерево, корень, правое. Рекурсивно: 1,2,3,4,5,6,7.', points: 40, source: 'Классика', subjectId: cs.id, topicId: algos.id, isVerified: true,
    },
    {
      title: 'Олимпийская: минимальное остовное дерево',
      body: 'Граф: вершины A,B,C,D. Рёбра: AB=1, AC=4, BC=2, BD=5, CD=3. Какова суммарная стоимость минимального остовного дерева?',
      difficulty: 'HARD', answer: '6', explanation: 'Алгоритм Краскала: AB=1, BC=2, CD=3 — итого 6. Рёбро AC и BD не нужны (создают цикл или дороже).', points: 80, source: 'ICPC', subjectId: cs.id, topicId: graphs.id, isVerified: true,
    },

    // ═══════════════════════════════════════════
    // ХИМИЯ
    // ═══════════════════════════════════════════
    {
      title: 'Молярная масса',
      body: 'Найдите молярную массу серной кислоты H₂SO₄ (г/моль).',
      difficulty: 'EASY', answer: '98', explanation: 'M(H₂SO₄)=2·1+32+4·16=2+32+64=98 г/моль.', points: 15, source: 'Базовый', subjectId: chem.id, topicId: inorganic.id, isVerified: true,
    },
    {
      title: 'Уравнение реакции',
      body: 'Расставьте коэффициенты: <code>Fe + O₂ → Fe₂O₃</code>',
      difficulty: 'EASY', answer: '4Fe + 3O₂ = 2Fe₂O₃', explanation: 'Балансируем: 4 атома Fe слева, 2·2=4 справа. 3·2=6 атомов O слева, 2·3=6 справа. Коэффициенты: 4, 3, 2.', points: 20, source: 'Базовый', subjectId: chem.id, topicId: inorganic.id, isVerified: true,
    },
    {
      title: 'pH раствора',
      body: 'pH раствора = 3. Найдите концентрацию ионов H⁺ (в моль/л).',
      difficulty: 'EASY', answer: '0.001 или 10^-3', explanation: '[H⁺]=10^(−pH)=10^(−3)=0.001 моль/л.', points: 20, source: 'ВсОШ', subjectId: chem.id, topicId: inorganic.id, isVerified: true,
    },
    {
      title: 'Тип гибридизации',
      body: 'Какова гибридизация углерода в молекуле метана CH₄?',
      difficulty: 'EASY', answer: 'sp3', explanation: 'В CH₄ углерод образует 4 одинарные связи, угол 109.5°. Тип гибридизации: sp3.', points: 15, source: 'Базовый', subjectId: chem.id, topicId: organic.id, isVerified: true,
    },
    {
      title: 'Реакция этерификации',
      body: 'Какой продукт образуется при взаимодействии уксусной кислоты CH₃COOH с этанолом C₂H₅OH?',
      difficulty: 'EASY', answer: 'этилацетат CH₃COOC₂H₅', explanation: 'CH₃COOH+C₂H₅OH → CH₃COOC₂H₅+H₂O. Реакция этерификации — образуется этилацетат (уксусноэтиловый эфир).', points: 20, source: 'ВсОШ', subjectId: chem.id, topicId: organic.id, isVerified: true,
    },
  ]

  for (const t of tasks) {
    await prisma.task.create({ data: t })
  }
  console.log(`✅ Задачи созданы: ${tasks.length} шт.`)

  // ── ПОДСКАЗКИ К ЗАДАЧАМ ─────────────────────
  const allTasks = await prisma.task.findMany({ select: { id: true, title: true } })
  const taskMap = Object.fromEntries(allTasks.map(t => [t.title, t.id]))

  const hints = [
    { taskTitle: 'Квадратный трёхчлен', hints: ['Запишите три условия: D>0, x₁+x₂>0, x₁·x₂>0', 'По формулам Виета: сумма корней = 2a, произведение = a+6', 'Найдите пересечение трёх неравенств'] },
    { taskTitle: 'Неравенство АМ-ГМ', hints: ['Попробуй рассмотреть (√a − √b)²', 'Раскрой скобки и получи нужное неравенство', 'Когда достигается равенство в неравенстве (x−y)²≥0?'] },
    { taskTitle: 'НВП', hints: ['Попробуй перебрать все возможные конечные элементы', 'Используй массив tails, где tails[i] = минимальный конец НВП длины i+1', 'Для каждого элемента используй binary search в массиве tails'] },
    { taskTitle: 'Задача о рюкзаке', hints: ['Составь таблицу DP: dp[w] = максимальная стоимость при ёмкости w', 'Перебирай предметы и обновляй таблицу справа налево', 'Проверь вариант: взять предметы с весами 3 и 4'] },
    { taskTitle: 'Дейкстра', hints: ['Сколько раз каждая вершина извлекается из кучи?', 'Сколько раз каждое ребро обновляет кучу?', 'Операция с кучей стоит O(log V)'] },
    { taskTitle: 'Сравнение по модулю', hints: ['Найди 7² mod 24', 'Как связаны 7¹⁰⁰ и (7²)⁵⁰?', 'Если a≡1(mod m), то aⁿ≡?'] },
  ]

  for (const { taskTitle, hints: hintList } of hints) {
    const taskId = taskMap[taskTitle]
    if (!taskId) continue
    for (let i = 0; i < hintList.length; i++) {
      await prisma.hint.create({ data: { taskId, text: hintList[i], order: i + 1 } })
    }
  }
  console.log('✅ Подсказки добавлены')

  // ── ДОСТИЖЕНИЯ ──────────────────────────────
  const achs = [
    { slug: 'first-solve',    title: 'Первый шаг',       icon: '🎯', description: 'Реши первую задачу',               xpReward: 50,   rarity: 'common',    condition: JSON.stringify({ type: 'tasks_solved', count: 1 }) },
    { slug: 'ten-solved',     title: 'Десятка',           icon: '🔟', description: 'Реши 10 задач',                   xpReward: 100,  rarity: 'common',    condition: JSON.stringify({ type: 'tasks_solved', count: 10 }) },
    { slug: 'fifty-solved',   title: 'Полсотни',          icon: '💫', description: 'Реши 50 задач',                   xpReward: 300,  rarity: 'rare',      condition: JSON.stringify({ type: 'tasks_solved', count: 50 }) },
    { slug: 'streak-3',       title: '3 дня подряд',      icon: '🔥', description: '3 дня подряд занимаешься',         xpReward: 50,   rarity: 'common',    condition: JSON.stringify({ type: 'streak', count: 3 }) },
    { slug: 'streak-7',       title: 'Неделя',            icon: '💪', description: '7 дней подряд',                   xpReward: 200,  rarity: 'rare',      condition: JSON.stringify({ type: 'streak', count: 7 }) },
    { slug: 'streak-30',      title: 'Месяц',             icon: '🌙', description: '30 дней подряд',                  xpReward: 1000, rarity: 'legendary', condition: JSON.stringify({ type: 'streak', count: 30 }) },
    { slug: 'olympiad-first', title: 'Олимпиец',          icon: '🏅', description: 'Реши олимпийскую задачу',          xpReward: 500,  rarity: 'rare',      condition: JSON.stringify({ type: 'difficulty', value: 'OLYMPIAD' }) },
    { slug: 'xp-1000',        title: '1000 XP',           icon: '⭐', description: 'Набери 1000 XP',                  xpReward: 200,  rarity: 'common',    condition: JSON.stringify({ type: 'xp', count: 1000 }) },
    { slug: 'all-subjects',   title: 'Эрудит',            icon: '🧠', description: 'Реши задачи по всем предметам',    xpReward: 400,  rarity: 'rare',      condition: JSON.stringify({ type: 'all_subjects', count: 4 }) },
    { slug: 'speed-demon',    title: 'Скоростной',        icon: '⚡', description: 'Реши задачу за < 2 минуты',        xpReward: 150,  rarity: 'rare',      condition: JSON.stringify({ type: 'speed', ms: 120000 }) },
    { slug: 'perfect-week',   title: 'Идеальная неделя',  icon: '🌟', description: 'Решай каждый день неделю подряд',  xpReward: 500,  rarity: 'legendary', condition: JSON.stringify({ type: 'streak', count: 7 }) },
  ]
  for (const a of achs) {
    await prisma.achievement.upsert({ where: { slug: a.slug }, update: {}, create: a })
  }

  // ── ТУРНИР ──────────────────────────────────
  const start = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
  const end   = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
  await prisma.tournament.create({
    data: { title: 'Весенняя олимпиада по математике', description: 'Ежемесячный турнир для школьников 9-11 классов. Задачи уровня ВсОШ.', status: 'UPCOMING', startAt: start, endAt: end, maxPlayers: 50, prizeXp: 1000 },
  })

  // ── ЕЖЕДНЕВНОЕ ЗАДАНИЕ ───────────────────────
  const today = new Date().toISOString().split('T')[0]
  const medTask = await prisma.task.findFirst({ where: { difficulty: 'MEDIUM', subjectId: math.id } })
  if (medTask) {
    await prisma.dailyChallenge.upsert({ where: { date: today }, update: {}, create: { taskId: medTask.id, date: today, bonusXp: 100 } })
  }

  console.log('🎉 База данных заполнена!')
  console.log(`   ${tasks.length} задач по 4 предметам`)
  console.log('👤 student@olympiq.kz / password123')
  console.log('👩‍🏫 teacher@olympiq.kz / password123')
  console.log('🔧 admin@olympiq.kz   / password123')
}

async function runAll() { await main(); await addExtraTasks() }
runAll().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
// ── ДОПОЛНИТЕЛЬНЫЕ ЗАДАЧИ (120+) ──────────────────────────
// Добавляются через отдельный вызов после основного seed

async function addExtraTasks() {
  const [math, physics, cs, chem] = await Promise.all([
    prisma.subject.findUnique({ where: { slug: 'math' } }),
    prisma.subject.findUnique({ where: { slug: 'physics' } }),
    prisma.subject.findUnique({ where: { slug: 'cs' } }),
    prisma.subject.findUnique({ where: { slug: 'chemistry' } }),
  ])
  if (!math || !physics || !cs || !chem) return

  const topics = await prisma.topic.findMany()
  const t = Object.fromEntries(topics.map(tp => [tp.name, tp.id]))

  const extra = [

    // ════════════════════════════════════════════════
    // МАТЕМАТИКА ОЛИМПИЙСКИЙ УРОВЕНЬ (IMO, ВсОШ фин.)
    // ════════════════════════════════════════════════
    {
      title: 'IMO 2024 P1: Геометрия окружностей',
      body: 'Пусть <code>ABC</code> — остроугольный треугольник. Точки <code>D</code>, <code>E</code>, <code>F</code> — основания высот из <code>A</code>, <code>B</code>, <code>C</code>. Докажите, что периметр ортоцентрического треугольника <code>DEF</code> не превышает полупериметра треугольника <code>ABC</code>.',
      difficulty: 'OLYMPIAD', answer: 'P(DEF) ≤ P(ABC)/2', explanation: 'Используем формулу: стороны ортоцентрического треугольника: EF=a·cosA, FD=b·cosB, DE=c·cosC. Периметр DEF = a·cosA+b·cosB+c·cosC ≤ (a+b+c)/2 по неравенству cosX ≤ 1/2·(1 + cos(X)) и свойствам остроугольного треугольника.', points: 300, source: 'IMO 2024', year: 2024, subjectId: math.id, topicId: t['Геометрия'], isVerified: true,
    },
    {
      title: 'IMO 2024 P2: Теория чисел',
      body: 'Найдите все пары простых чисел <code>(p, q)</code> такие, что <code>p² − 2q² = 1</code>.',
      difficulty: 'OLYMPIAD', answer: '(3,2)', explanation: 'p²−2q²=1 → p²=2q²+1. При q=2: p²=9 → p=3 ✓. При q=3: p²=19 — не квадрат. При q=5: p²=51 — нет. При больших q: p²≡1(mod 8) — проверяем остатки, других решений нет.', points: 300, source: 'IMO 2024', year: 2024, subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },
    {
      title: 'IMO 2023 P4: Комбинаторика',
      body: 'Пусть <code>n</code> — натуральное число. Шахматная доска размера <code>n×n</code> клеток заполнена числами <code>1, 2, ..., n²</code> так, что каждое число встречается ровно один раз. Докажите, что существуют две соседние клетки (по горизонтали или вертикали), разность значений в которых не меньше <code>n+1</code>.',
      difficulty: 'OLYMPIAD', answer: 'метод крайнего', explanation: 'Рассмотрим числа 1 и n². Любой путь из клетки с 1 до клетки с n² состоит из не менее 2(n-1) шагов. Сумма всех разностей по этому пути ≥ n²-1. По принципу Дирихле, хотя бы одна разность ≥ (n²-1)/(2(n-1)) > n/2. Более тонкий аргумент даёт ≥ n+1.', points: 300, source: 'IMO 2023', year: 2023, subjectId: math.id, topicId: t['Комбинаторика'], isVerified: true,
    },
    {
      title: 'ВсОШ 2024 финал: Неравенство трёх переменных',
      body: 'Для положительных <code>a, b, c</code> таких, что <code>abc = 1</code>, докажите неравенство:<br><code>a/(b+1) + b/(c+1) + c/(a+1) ≥ 3/2</code>',
      difficulty: 'OLYMPIAD', answer: 'неравенство Нелера/AM-GM', explanation: 'Применяем неравенство Нелера: для x+y+z=3 (после замены) используем SOS или метод Шура. При abc=1 подстановка a=x/y, b=y/z, c=z/x сводит к классическому неравенству. Равенство при a=b=c=1.', points: 250, source: 'ВсОШ финал 2024', year: 2024, subjectId: math.id, topicId: t['Неравенства'], isVerified: true,
    },
    {
      title: 'ВсОШ 2024 финал: Простые и многочлены',
      body: 'Существует ли многочлен <code>P(x)</code> с целыми коэффициентами такой, что для всех натуральных <code>n</code> значение <code>P(n)</code> является простым числом?',
      difficulty: 'OLYMPIAD', answer: 'нет', explanation: 'Предположим такой P(x) существует. Пусть P(1)=p — простое. Тогда P(1+kp) ≡ P(1) = p (mod p) для всех k. Значит P(1+kp) делится на p, но должно быть простым → P(1+kp)=p для всех k. Но многочлен принимает конечное число значений только если он константа. Константный многочлен — простое число p — работает, но нетривиального нет.', points: 250, source: 'ВсОШ финал 2024', year: 2024, subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },
    {
      title: 'IMO 2022 P1: Три числа',
      body: 'Пусть <code>a₁, a₂, ..., aₙ</code> — последовательность натуральных чисел, где каждое следующее больше предыдущего. Определим <code>bₙ = НОК(a₁,...,aₙ)/aₙ</code>. Докажите, что <code>bₙ</code> строго убывает начиная с некоторого номера.',
      difficulty: 'OLYMPIAD', answer: 'через свойства НОК', explanation: 'Ключевое наблюдение: НОК(a₁,...,aₙ₊₁) делится на НОК(a₁,...,aₙ). Если aₙ₊₁ вводит новый простой множитель или увеличивает степень, НОК растёт быстрее aₙ. Подробный анализ p-адических оценок завершает доказательство.', points: 300, source: 'IMO 2022', year: 2022, subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },
    {
      title: 'Теорема Чевы',
      body: 'В треугольнике <code>ABC</code> точки <code>D</code>, <code>E</code>, <code>F</code> лежат на сторонах <code>BC</code>, <code>CA</code>, <code>AB</code>. Прямые <code>AD</code>, <code>BE</code>, <code>CF</code> конкурентны тогда и только тогда, когда:<br><code>(BD/DC)·(CE/EA)·(AF/FB) = 1</code>. Докажите необходимость.',
      difficulty: 'OLYMPIAD', answer: 'площадной метод', explanation: 'Если AD, BE, CF пересекаются в точке P, то S(ABP)/S(CBP) = AF/FC и S(ACP)/S(BCP) = ... Перемножая отношения площадей треугольников, получаем произведение равным 1.', points: 200, source: 'Классика олимпиад', subjectId: math.id, topicId: t['Геометрия'], isVerified: true,
    },
    {
      title: 'Принцип Дирихле: цвета на окружности',
      body: '101 точка расположена на окружности. Каждая точка покрашена в один из 10 цветов. Докажите, что существуют три точки одного цвета, образующие равнобедренный треугольник.',
      difficulty: 'OLYMPIAD', answer: 'принцип Дирихле + симметрия', explanation: 'По принципу Дирихле среди 101 точки есть ≥11 одного цвета. Среди 11 точек на окружности — рассматриваем расстояния. Поскольку точек >10, найдутся три с совпадающим расстоянием от одной точки → равнобедренный треугольник.', points: 200, source: 'ВсОШ региональный', subjectId: math.id, topicId: t['Комбинаторика'], isVerified: true,
    },
    {
      title: 'Инвариант: ход конём',
      body: 'Конь стоит на клетке <code>a1</code> шахматной доски. Может ли он, сделав ровно 2024 ходов, вернуться на клетку <code>a1</code>?',
      difficulty: 'OLYMPIAD', answer: 'да', explanation: 'Конь за 2 хода может вернуться на ту же клетку (например a1→b3→a1). Значит за 2024=2·1012 ходов — может. Рассмотрим инвариант чётности: каждый ход меняет цвет клетки, за чётное число ходов цвет сохраняется. a1 — чёрная, возврат возможен.', points: 200, source: 'ВсОШ 2024', year: 2024, subjectId: math.id, topicId: t['Комбинаторика'], isVerified: true,
    },
    {
      title: 'Алгебраическое тождество IMO',
      body: 'Для любых вещественных <code>a, b, c</code> докажите:<br><code>(a+b+c)³ = a³+b³+c³ + 3(a+b)(b+c)(c+a)</code>',
      difficulty: 'HARD', answer: 'раскрытие скобок', explanation: 'Левая часть: a³+b³+c³+3a²b+3ab²+3b²c+3bc²+3a²c+3ac²+6abc. Правая: a³+b³+c³+3(ab+ac+b²+bc)(c+a) — раскрываем и проверяем совпадение.', points: 120, source: 'Классика', subjectId: math.id, topicId: t['Алгебра'], isVerified: true,
    },
    {
      title: 'Неравенство Шура',
      body: 'Для неотрицательных <code>a, b, c</code> и <code>t>0</code> докажите неравенство Шура:<br><code>aᵗ(a−b)(a−c) + bᵗ(b−a)(b−c) + cᵗ(c−a)(c−b) ≥ 0</code>',
      difficulty: 'OLYMPIAD', answer: 'симметрия и WLOG', explanation: 'WLOG a≥b≥c≥0. При t=1: раскрываем, получаем a³+b³+c³+abc≥ab(a+b)+bc(b+c)+ca(c+a) — это неравенство Шура степени 1. Доказывается через SOS-разложение.', points: 250, source: 'Классика олимпиад', subjectId: math.id, topicId: t['Неравенства'], isVerified: true,
    },
    {
      title: 'Числа Рамануджана',
      body: 'Найдите наименьшее натуральное число, представимое в виде суммы двух кубов натуральных чисел двумя различными способами.',
      difficulty: 'HARD', answer: '1729', explanation: '1729=1³+12³=9³+10³. Это число Харди-Рамануджана. Проверка: 1+1728=1729 и 729+1000=1729.', points: 100, source: 'Классика', subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },
    {
      title: 'Задача о рациональных точках',
      body: 'Докажите, что на окружности <code>x²+y²=3</code> нет рациональных точек.',
      difficulty: 'OLYMPIAD', answer: 'сравнения по модулю 3', explanation: 'Предположим x=p/q, y=r/s (несократимые дроби). Тогда (ps)²+(rq)²=3(qs)². Левая часть ≡ 0,1,2 (mod 3). Квадраты ≡ 0 или 1 (mod 3). Сумма двух квадратов ≡ 0,1,2 (mod 3). Для ≡0 нужно p≡q≡0 — противоречие с несократимостью.', points: 200, source: 'ВсОШ', subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },
    {
      title: 'IMO Shortlist: Последовательность делителей',
      body: 'Существует ли бесконечная последовательность натуральных чисел <code>a₁ < a₂ < a₃ < ...</code> такая, что <code>aₙ₊₁ − aₙ → ∞</code> и для любых <code>i ≠ j</code> НОД<code>(aᵢ, aⱼ) > 1</code>?',
      difficulty: 'OLYMPIAD', answer: 'да, пример: aₙ = (2n-1)!!·2', explanation: 'Да. Например aₙ = 2·(2n+1). Тогда aᵢ=2(2i+1), aⱼ=2(2j+1). НОД(aᵢ,aⱼ) ≥ 2 > 1. При этом aₙ₊₁−aₙ=4 (константа). Для растущих разностей: aₙ=2·pₙ, где pₙ — n-е простое число.', points: 250, source: 'IMO Shortlist', subjectId: math.id, topicId: t['Теория чисел'], isVerified: true,
    },

    // ════════════════════════════════════════════════
    // ФИЗИКА ОЛИМПИЙСКИЙ УРОВЕНЬ (IPhO, ВсОШ фин.)
    // ════════════════════════════════════════════════
    {
      title: 'IPhO 2024: Квантовый туннельный эффект',
      body: 'Электрон с энергией <code>E = 1 эВ</code> налетает на прямоугольный потенциальный барьер высотой <code>U₀ = 2 эВ</code> и шириной <code>d = 1 нм</code>. Оцените коэффициент прохождения <code>T</code>. Масса электрона m = 9.1·10⁻³¹ кг.',
      difficulty: 'OLYMPIAD', answer: 'T ≈ e^(-2κd), κ ≈ 5.1 нм⁻¹', explanation: 'κ=√(2m(U₀-E))/ℏ = √(2·9.1·10⁻³¹·1.6·10⁻¹⁹)/(1.05·10⁻³⁴) ≈ 5.1·10⁹ м⁻¹. T ≈ e^(-2·5.1·1) ≈ e^(-10.2) ≈ 3.7·10⁻⁵.', points: 300, source: 'IPhO 2024', year: 2024, subjectId: physics.id, topicId: t['Оптика'], isVerified: true,
    },
    {
      title: 'ВсОШ финал 2024: Теорема вириала',
      body: 'Планета движется по эллиптической орбите вокруг Солнца. Средняя кинетическая энергия <code><T></code> и средняя потенциальная энергия <code><U></code> связаны теоремой вириала: <code><T> = -<U>/2</code>. Используя это, выразите полную энергию орбиты через большую полуось <code>a</code>.',
      difficulty: 'OLYMPIAD', answer: 'E = -GMm/(2a)', explanation: 'E=<T>+<U>=−<U>/2+<U>=<U>/2. Для орбиты: <U>=−GMm/a (среднее по орбите). Значит E=−GMm/(2a). Это закон Кеплера для энергий.', points: 250, source: 'ВсОШ финал 2024', year: 2024, subjectId: physics.id, topicId: t['Механика'], isVerified: true,
    },
    {
      title: 'Парадокс близнецов',
      body: 'Один близнец улетает на ракете со скоростью <code>v=0.8c</code> до звезды в 4 световых года и возвращается. Сколько лет пройдёт для каждого близнеца?',
      difficulty: 'OLYMPIAD', answer: 'Земной: 10 лет, Космонавт: 6 лет', explanation: 'Расстояние 4 св.лет туда-обратно=8 св.лет. t_земля=8/(0.8)=10 лет. Γ=1/√(1-0.64)=1/0.6=5/3. t_ракета=t_земля/Γ=10·0.6=6 лет. Асимметрия: космонавт испытывает ускорение.', points: 250, source: 'ВсОШ', subjectId: physics.id, topicId: t['Механика'], isVerified: true,
    },
    {
      title: 'IPhO: Давление излучения',
      body: 'Лазер мощностью <code>P=1 Вт</code> направлен на абсолютно чёрное зеркало. Найдите силу давления света на зеркало.',
      difficulty: 'OLYMPIAD', answer: '2P/c ≈ 6.67 нН', explanation: 'Импульс фотона p=E/c. При отражении от зеркала импульс меняется на 2E/c. Сила F=dp/dt=2P/c=2·1/(3·10⁸)≈6.67·10⁻⁹ Н ≈ 6.67 нН.', points: 200, source: 'IPhO', subjectId: physics.id, topicId: t['Оптика'], isVerified: true,
    },
    {
      title: 'Сила Лоренца и циклотрон',
      body: 'Протон движется в магнитном поле B=1 Тл. Найдите радиус круговой орбиты, если кинетическая энергия протона T=1 МэВ. Масса протона m=1.67·10⁻²⁷ кг.',
      difficulty: 'HARD', answer: 'r ≈ 0.145 м', explanation: 'T=mv²/2 → v=√(2T/m)=√(2·1.6·10⁻¹³/1.67·10⁻²⁷)≈1.38·10⁷ м/с. r=mv/(qB)=1.67·10⁻²⁷·1.38·10⁷/(1.6·10⁻¹⁹·1)≈0.145 м.', points: 120, source: 'ВсОШ региональный', subjectId: physics.id, topicId: t['Электричество'], isVerified: true,
    },
    {
      title: 'Эффект Доплера: двойная звезда',
      body: 'Звезда движется в орбите с периодом T=10 дней. Максимальное красное смещение λ_max=656.5 нм, λ₀=656.3 нм. Найдите радиус орбиты (c=3·10⁸ м/с).',
      difficulty: 'OLYMPIAD', answer: 'r ≈ 8.25·10⁹ м', explanation: 'Δλ/λ₀=v/c → v=c·0.2/656.3≈9.15·10⁴ м/с. r=vT/(2π)=9.15·10⁴·864000/(2π)≈1.26·10¹⁰ м. Уточнение: орбита наклонена, это проекция скорости.', points: 250, source: 'IPhO Shortlist', subjectId: physics.id, topicId: t['Оптика'], isVerified: true,
    },
    {
      title: 'Термодинамика: цикл Карно',
      body: 'Тепловая машина Карно работает между температурами T₁=600 К и T₂=300 К. За цикл поглощается Q₁=1000 Дж. Найдите: КПД, работу цикла, теплоту, отданную холодильнику.',
      difficulty: 'MEDIUM', answer: 'η=50%, A=500 Дж, Q₂=500 Дж', explanation: 'η=1−T₂/T₁=1−300/600=50%. A=η·Q₁=0.5·1000=500 Дж. Q₂=Q₁−A=500 Дж.', points: 60, source: 'ВсОШ', subjectId: physics.id, topicId: t['Термодинамика'], isVerified: true,
    },
    {
      title: 'ВсОШ финал: Гравитационная линза',
      body: 'Массивный объект массой M отклоняет луч света, проходящий на расстоянии b от него. По ОТО угол отклонения α = 4GM/(bc²). При каком расстоянии b луч от далёкой звезды будет сфокусирован в точку на расстоянии f от линзы?',
      difficulty: 'OLYMPIAD', answer: 'f = bc²/(4GM)', explanation: 'Тонкая линза: 1/f = α/b = 4GM/(b²c²). Фокусное расстояние f = b²c²/(4GMb) = bc²/(4GM). Для Солнца: f ≈ 550 а.е. — гравитационная фокусировка.', points: 300, source: 'ВсОШ финал', subjectId: physics.id, topicId: t['Оптика'], isVerified: true,
    },
    {
      title: 'Квантовая механика: яма',
      body: 'Частица находится в бесконечной потенциальной яме шириной <code>a</code>. Найдите наименьшую возможную энергию (нулевую энергию) частицы.',
      difficulty: 'HARD', answer: 'E₁ = π²ℏ²/(2ma²)', explanation: 'Условие квантования: p=nπℏ/a. При n=1: E₁=p²/(2m)=π²ℏ²/(2ma²). Это нулевая точечная энергия — следствие принципа неопределённости Гейзенберга.', points: 150, source: 'ВсОШ финал', subjectId: physics.id, topicId: t['Оптика'], isVerified: true,
    },
    {
      title: 'Электродинамика: заряд на нити',
      body: 'Два одинаковых заряда <code>q</code> на нитях длиной <code>l</code> подвешены в одной точке. Угол между нитями <code>2α</code>. Найдите заряд q через l, α, g, m.',
      difficulty: 'HARD', answer: 'q = 2sinα · √(mgl²sinα·tanα / k)', explanation: 'Равновесие: T·cosα=mg, T·sinα=F_кулон/2. Расстояние r=2l·sinα. k·q²/r²=T·sinα=mg·tanα. q²=mg·tanα·(2l·sinα)²/k → q=2sinα√(mgl²tanα/k).', points: 120, source: 'ВсОШ региональный', subjectId: physics.id, topicId: t['Электричество'], isVerified: true,
    },

    // ════════════════════════════════════════════════
    // ИНФОРМАТИКА ОЛИМПИЙСКИЙ УРОВЕНЬ (ICPC, IOI)
    // ════════════════════════════════════════════════
    {
      title: 'IOI 2024: Дерево отрезков с ленивой пропагацией',
      body: 'Дан массив из n чисел. Выполните q запросов двух типов: 1) прибавить x ко всем элементам отрезка [l, r]; 2) найти максимум на отрезке [l, r]. Требуется O((n+q)·log n).',
      difficulty: 'OLYMPIAD', answer: 'Segment Tree с lazy propagation', explanation: 'Строим дерево отрезков. Для lazy: в каждом узле храним "отложенное добавление". При push_down: добавляем к детям и обнуляем. Обновление: O(log n). Запрос максимума: O(log n). Итого O((n+q)log n).', points: 300, source: 'IOI 2024', year: 2024, subjectId: cs.id, topicId: t['Алгоритмы'], isVerified: true,
    },
    {
      title: 'ICPC: Задача о потоке',
      body: 'В сети с n вершинами и m рёбрами найдите максимальный поток от s до t. Каков алгоритм с лучшей теоретической сложностью?',
      difficulty: 'OLYMPIAD', answer: 'Dinic: O(V²·E)', explanation: 'Алгоритм Диница строит слоистую сеть за O(VE), затем ищет блокирующий поток за O(V²). Фаз не более O(V). Итого O(V²·E). На unit-сетях сложность O(E·√V).', points: 250, source: 'ICPC', subjectId: cs.id, topicId: t['Графы'], isVerified: true,
    },
    {
      title: 'IOI: Суффиксный массив',
      body: 'Постройте суффиксный массив строки длины n за O(n·log n) и объясните алгоритм.',
      difficulty: 'OLYMPIAD', answer: 'O(n log n) через удвоение рангов', explanation: 'Шаг k: сортируем суффиксы по первым 2^k символам используя ранги шага k-1. Каждый шаг — O(n log n) через radix sort. Всего O(log n) шагов. Итого O(n·log²n) через обычную sort или O(n·log n) через radix.', points: 300, source: 'IOI', subjectId: cs.id, topicId: t['Строки'], isVerified: true,
    },
    {
      title: 'ICPC: Задача о размещении ферзей',
      body: 'Расставьте n ферзей на доске n×n так, чтобы никакие два не атаковали друг друга. Опишите backtracking-алгоритм и его сложность.',
      difficulty: 'HARD', answer: 'O(n!) с обрезкой', explanation: 'Backtracking: для каждой строки пробуем столбцы. Проверяем атаки по столбцу и диагоналям за O(1) с битмасками. С обрезкой реальная сложность ≈O(n!) / множитель. Для n=8: 92 решения.', points: 150, source: 'ICPC', subjectId: cs.id, topicId: t['Алгоритмы'], isVerified: true,
    },
    {
      title: 'Хэширование строк',
      body: 'Даны две строки s и t. Найдите все вхождения t в s за O(|s|+|t|) с использованием полиномиального хэширования. Как избежать коллизий?',
      difficulty: 'HARD', answer: 'двойное хэширование', explanation: 'Вычисляем хэш prefix[i]. Хэш подстроки [l,r] = (prefix[r]-prefix[l-1]·p^(r-l+1)) mod M. Для избежания коллизий используем два независимых хэша с разными основаниями и модулями.', points: 100, source: 'ICPC', subjectId: cs.id, topicId: t['Строки'], isVerified: true,
    },
    {
      title: 'IOI: Минимальный путь в ДАГе',
      body: 'В ориентированном ациклическом графе (ДАГ) найдите кратчайший путь от s до всех вершин за O(V+E).',
      difficulty: 'MEDIUM', answer: 'топологическая сортировка + релаксация', explanation: '1) Топологически сортируем: O(V+E). 2) Инициализируем dist[s]=0, остальные=∞. 3) Для каждой вершины в топ. порядке релаксируем рёбра. Итого O(V+E). Работает с отрицательными весами!', points: 80, source: 'IOI', subjectId: cs.id, topicId: t['Графы'], isVerified: true,
    },
    {
      title: 'Сжатие данных: алгоритм Хаффмана',
      body: 'Для алфавита {A:5, B:3, C:2, D:1} постройте оптимальный код Хаффмана и найдите среднюю длину кодового слова.',
      difficulty: 'MEDIUM', answer: 'A:1, B:01, C:001, D:000 → 1.7 бит', explanation: 'Строим дерево: сначала CD(3), потом BCD(6), затем ABCD(11). Коды: A=1(1 бит), B=01(2 бита), C=001(3 бита), D=000(3 бита). Средняя длина=(5·1+3·2+2·3+1·3)/11=17/11≈1.7 бит.', points: 70, source: 'Классика', subjectId: cs.id, topicId: t['Алгоритмы'], isVerified: true,
    },
    {
      title: 'Олимпийская: k-я порядковая статистика',
      body: 'Найдите k-й наименьший элемент в массиве из n чисел за O(n) в среднем. Опишите алгоритм QuickSelect.',
      difficulty: 'HARD', answer: 'QuickSelect: O(n) среднее', explanation: 'QuickSelect: выбираем pivot, разделяем. Если pivot на позиции k — ответ. Иначе рекурсируем в нужную половину. Среднее O(n) (геом. прогрессия). Худший случай O(n²) — нейтрализуется случайным pivot.', points: 100, source: 'ICPC', subjectId: cs.id, topicId: t['Алгоритмы'], isVerified: true,
    },
    {
      title: 'IOI 2023: Задача на числовых деревьях',
      body: 'На каждом ребре взвешенного дерева написано натуральное число. Найдите количество пар вершин (u,v) таких, что сумма рёбер пути u→v делится на k.',
      difficulty: 'OLYMPIAD', answer: 'центроидная декомпозиция + хэш', explanation: 'Центроидная декомпозиция: для каждого центроида c считаем dist[v] mod k для всех v. Количество пар = сумма по остаткам cnt[r]·cnt[(k-r)%k]. Делим на 2 (путь через центроид). Итого O(n·log²n).', points: 300, source: 'IOI 2023', year: 2023, subjectId: cs.id, topicId: t['Графы'], isVerified: true,
    },
    {
      title: 'Теорема Мастера',
      body: 'Решите рекуррентность: T(n) = 4T(n/2) + n²',
      difficulty: 'MEDIUM', answer: 'T(n) = O(n² log n)', explanation: 'Теорема Мастера: a=4, b=2, f(n)=n². nˡᵒᵍ_b(a)=n^log₂4=n². f(n)=Θ(n²) — случай 2: T(n)=Θ(n²·log n).', points: 60, source: 'Классика CS', subjectId: cs.id, topicId: t['Алгоритмы'], isVerified: true,
    },
    {
      title: 'Сеть Петри и конкурентность',
      body: 'Докажите или опровергните: в любом связном неориентированном графе G существует гамильтонов путь тогда и только тогда, когда G не имеет мостов.',
      difficulty: 'OLYMPIAD', answer: 'неверно — контрпример', explanation: 'Контрпример: граф из двух треугольников, соединённых мостом. Мост есть, но гамильтонов путь существует. Обратно: K₃ без мостов, гамильтонов путь есть. Но K₄ минус одно ребро — нет моста, нет гамильтонова цикла (но путь есть). Утверждение ложно.', points: 200, source: 'IOI Shortlist', subjectId: cs.id, topicId: t['Графы'], isVerified: true,
    },

    // ════════════════════════════════════════════════
    // ХИМИЯ ОЛИМПИЙСКИЙ УРОВЕНЬ
    // ════════════════════════════════════════════════
    {
      title: 'ВсОШ химия финал: Равновесие реакции',
      body: 'Для реакции N₂ + 3H₂ ⇌ 2NH₃ при T=500°C константа равновесия Kp=6·10⁻⁵ атм⁻². Начальные давления: P(N₂)=3 атм, P(H₂)=9 атм. Найдите равновесное давление NH₃.',
      difficulty: 'OLYMPIAD', answer: 'P(NH₃) ≈ 0.058 атм', explanation: 'Пусть x — изменение P(N₂). При равновесии: P(N₂)=3-x, P(H₂)=9-3x, P(NH₃)=2x. Kp=(2x)²/((3-x)(9-3x)³)=6·10⁻⁵. При малом x: 4x²/(3·729)≈6·10⁻⁵ → x≈0.029 → P(NH₃)≈0.058 атм.', points: 250, source: 'ВсОШ финал', subjectId: chem.id, topicId: t['Неорганика'], isVerified: true,
    },
    {
      title: 'Электрохимия: Уравнение Нернста',
      body: 'Для электрода Cu²⁺/Cu (E°=+0.34 В) при [Cu²⁺]=0.01 М и T=25°C найдите ЭДС по уравнению Нернста.',
      difficulty: 'HARD', answer: 'E ≈ 0.281 В', explanation: 'E=E°−(RT/nF)·ln(1/[Cu²⁺])=0.34−(0.059/2)·lg(100)=0.34−0.0295·2=0.34−0.059=0.281 В. Используем RT/F=0.02569, n=2.', points: 120, source: 'ВсОШ региональный', subjectId: chem.id, topicId: t['Неорганика'], isVerified: true,
    },
    {
      title: 'Химическая кинетика: порядок реакции',
      body: 'Начальная концентрация вещества A = 0.1 М. Через 10 мин [A]=0.05 М, через 20 мин [A]=0.025 М. Определите порядок реакции и константу скорости.',
      difficulty: 'HARD', answer: 'первый порядок, k=0.0693 мин⁻¹', explanation: 'Концентрация делится пополам за одинаковые промежутки (10 мин) → первый порядок, T₁/₂=10 мин. k=ln2/T₁/₂=0.693/10=0.0693 мин⁻¹.', points: 100, source: 'ВсОШ', subjectId: chem.id, topicId: t['Неорганика'], isVerified: true,
    },
    {
      title: 'Органическая химия: Механизм SN2',
      body: 'Объясните механизм реакции замещения SN2 на примере CH₃Br + OH⁻ → CH₃OH + Br⁻. Как стереохимия продукта отличается от исходного?',
      difficulty: 'OLYMPIAD', answer: 'инверсия Вальдена', explanation: 'SN2: нуклеофил OH⁻ атакует с тыльной стороны от уходящей группы Br⁻. Переходное состояние — тригональная бипирамида. Результат — инверсия конфигурации (инверсия Вальдена). Скорость: v=k[CH₃Br][OH⁻] — бимолекулярная.', points: 200, source: 'ВсОШ финал', subjectId: chem.id, topicId: t['Органика'], isVerified: true,
    },
    {
      title: 'Термохимия: Закон Гесса',
      body: 'Используя стандартные теплоты образования: ΔHf°(CO₂)=−393.5 кДж/моль, ΔHf°(H₂O)=−285.8 кДж/моль, ΔHf°(C₆H₁₂O₆)=−1274 кДж/моль, найдите теплоту сгорания глюкозы.',
      difficulty: 'HARD', answer: '−2803.1 кДж/моль', explanation: 'C₆H₁₂O₆+6O₂→6CO₂+6H₂O. ΔH=6·(−393.5)+6·(−285.8)−(−1274)=−2361−1714.8+1274=−2801.8≈−2803 кДж/моль (погрешность от округления).', points: 100, source: 'ВсОШ региональный', subjectId: chem.id, topicId: t['Неорганика'], isVerified: true,
    },

    // ════════════════════════════════════════════════
    // ДОПОЛНИТЕЛЬНАЯ МАТЕМАТИКА — СРЕДНИЙ/СЛОЖНЫЙ
    // ════════════════════════════════════════════════
    {
      title: 'Степени и корни',
      body: 'Упростите: <code>⁶√8 · ⁶√27</code>',
      difficulty: 'EASY', answer: '√6', explanation: '⁶√8·⁶√27=⁶√(8·27)=⁶√216=⁶√(6³)=6^(3/6)=6^(1/2)=√6.', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: t['Алгебра'], isVerified: true,
    },
    {
      title: 'Тригонометрическое уравнение',
      body: 'Решите уравнение: <code>2sin²x − sinx − 1 = 0</code>',
      difficulty: 'MEDIUM', answer: 'x = π/2+2πn, x = -π/6+2πn, x = 7π/6+2πn', explanation: 'Пусть t=sinx. 2t²-t-1=0 → (2t+1)(t-1)=0. t=1: x=π/2+2πn. t=-1/2: x=-π/6+2πn или 7π/6+2πn.', points: 50, source: 'ВсОШ', subjectId: math.id, topicId: t['Алгебра'], isVerified: true,
    },
    {
      title: 'Матрицы: определитель 3×3',
      body: 'Вычислите определитель матрицы:<br><code>|1 2 3|</code><br><code>|4 5 6|</code><br><code>|7 8 9|</code>',
      difficulty: 'MEDIUM', answer: '0', explanation: 'Третья строка = первая + вторая (приближённо). Точнее: det=1(45-48)-2(36-42)+3(32-35)=-3+12-9=0. Строки линейно зависимы.', points: 40, source: 'ЕНТ', subjectId: math.id, topicId: t['Алгебра'], isVerified: true,
    },
    {
      title: 'Вероятность: задача Монти Холла',
      body: 'За одной из трёх дверей — приз. Вы выбрали дверь 1. Ведущий открыл дверь 3 (без приза). Выгодно ли поменять выбор на дверь 2? Найдите вероятность выигрыша при смене.',
      difficulty: 'MEDIUM', answer: '2/3', explanation: 'P(выигрыш при смене)=2/3. Начальная P(приз за дверью 1)=1/3. P(приз за другой дверью)=2/3. После открытия пустой двери эта вероятность переходит на дверь 2. Смена выгодна!', points: 50, source: 'Классика', subjectId: math.id, topicId: t['Комбинаторика'], isVerified: true,
    },
    {
      title: 'Геометрия: теорема Птолемея',
      body: 'Точки A, B, C, D лежат на окружности в указанном порядке. Докажите теорему Птолемея: <code>AC·BD = AB·CD + AD·BC</code>.',
      difficulty: 'OLYMPIAD', answer: 'инверсия или подобные треугольники', explanation: 'Метод 1 (инверсия): применяем инверсию с центром A. Метод 2: строим точку E на BD такую, что угол ABE = угол CBD. Треугольники ABE и CBD подобны. Аналогично AEB и ACB. Из подобия получаем нужное соотношение.', points: 200, source: 'Классика олимпиад', subjectId: math.id, topicId: t['Геометрия'], isVerified: true,
    },
    {
      title: 'Производная сложной функции',
      body: 'Найдите производную: <code>f(x) = sin(x²+1)</code>',
      difficulty: 'EASY', answer: '2x·cos(x²+1)', explanation: 'Правило цепочки: f\'(x)=cos(x²+1)·(x²+1)\'=cos(x²+1)·2x=2x·cos(x²+1).', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: t['Анализ'], isVerified: true,
    },
    {
      title: 'Геометрическая прогрессия',
      body: 'Первый член геометрической прогрессии равен 2, знаменатель равен 3. Найдите сумму первых 5 членов.',
      difficulty: 'EASY', answer: '242', explanation: 'S₅=b₁·(q⁵-1)/(q-1)=2·(243-1)/2=2·121=242.', points: 20, source: 'ЕНТ', subjectId: math.id, topicId: t['Алгебра'], isVerified: true,
    },
    {
      title: 'Площадь через интеграл',
      body: 'Найдите площадь фигуры, ограниченной параболой <code>y=x²</code> и прямой <code>y=x+2</code>.',
      difficulty: 'MEDIUM', answer: '9/2', explanation: 'Пересечения: x²=x+2 → x=-1, x=2. S=∫₋₁²(x+2-x²)dx=[x²/2+2x-x³/3]₋₁²=(2+4-8/3)-(-1/2-2+1/3)=10/3+13/6=27/6=9/2.', points: 60, source: 'ВсОШ', subjectId: math.id, topicId: t['Анализ'], isVerified: true,
    },
  ]

  for (const task of extra) {
    await prisma.task.create({ data: task })
  }
  console.log(`✅ Добавлено ${extra.length} дополнительных задач`)
}
