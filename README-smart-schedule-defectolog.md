# Умное расписание дефектолога

Настольное и мобильное приложение для дефектологов и других специалистов, которые ведут коррекционные занятия. Оно объединяет недельное расписание и календарно-тематическое планирование (КТП) в одном календаре и помогает связать темы занятий с конкретными уроками.

## Для чего нужно приложение

Приложение помогает:

- вести недельное расписание занятий;
- импортировать расписание из DOCX и темы КТП из XLS/XLSX;
- хранить темы, часы и домашние задания;
- автоматически распределять темы по занятиям выбранного предмета;
- переносить отдельные занятия или целые дни без потери связи с КТП;
- просматривать годовой план и фактически проведённые занятия;
- экспортировать результаты в DOCX/XLSX;
- использовать GigaChat для отдельных сценариев генерации и редактирования — по желанию пользователя.

Основные данные хранятся локально в IndexedDB: сервер приложения не требуется. Для работы основных функций не нужен постоянный доступ в интернет; сеть необходима только для обращений к GigaChat.

## Поддерживаемые платформы

| Платформа | Формат |
| --- | --- |
| Windows x64 | NSIS-установщик `.exe` |
| Windows IA32 (32 бита) | NSIS-установщик `.exe` |
| Astra Linux | DEB-пакет |
| РЕД ОС | RPM-пакет |
| Android | APK на базе Capacitor |
| Браузер | Веб-версия и PWA |

## Технологии

- **Интерфейс:** React 18, TypeScript, Vite, Tailwind CSS, Radix UI, Lucide.
- **Работа с данными:** Dexie и IndexedDB.
- **Документы:** Mammoth, DOCX, SheetJS/XLSX.
- **Взаимодействие:** DnD Kit для drag-and-drop.
- **Windows и Linux:** Electron, electron-builder, NSIS, DEB и RPM.
- **Android:** Capacitor 7, Android WebView, Capacitor Filesystem и нативный HTTP.
- **PWA:** vite-plugin-pwa и Workbox.
- **Качество:** строгая типизация TypeScript и модульные тесты Vitest.

## Структура репозитория

```text
.
├── electron/          # Точка входа Electron для Windows и Linux
├── scripts/           # Сборка установщиков, иконок и тестовых данных
├── src/               # Общая веб-версия и логика desktop-приложения
├── android-app/       # Самостоятельная Android-версия на Capacitor
└── public/            # Иконки и статические ресурсы
```

## Общие требования для разработки

- Node.js 18 или новее;
- npm;
- Git.

Для Android дополнительно нужны JDK 17 и Android SDK. Для сборки Linux-пакетов на Windows нужен запущенный Docker Desktop.

## Быстрый запуск в браузере

```bash
git clone https://github.com/bodryifull-cpu/smart-schedule-defectolog.git
cd smart-schedule-defectolog
npm ci
npm run dev
```

Vite выведет адрес локального сервера, обычно `http://localhost:5173`.

Проверка production-сборки и локальный предпросмотр:

```bash
npm run build
npm run preview
```

Готовые статические файлы появятся в каталоге `dist/`. Их можно разместить на HTTPS-хостинге как PWA.

## Windows

### Запуск desktop-версии из исходников

В корне репозитория:

```bash
npm ci
npm run desktop
```

Команда сначала собирает веб-часть, затем открывает её в окне Electron.

### Сборка установщиков

64-разрядная версия:

```bash
npm run dist:win:x64
```

32-разрядная версия:

```bash
npm run dist:win:ia32
```

Обе версии последовательно:

```bash
npm run dist:win
```

Готовые установщики сохраняются в `release/`. Для 32-разрядной сборки используется Electron 22.3.27, поскольку более новые линейки Electron не поддерживают Windows IA32.

### Установка

1. Скопируйте нужный `Setup ... .exe` на компьютер.
2. Запустите установщик и следуйте инструкциям мастера.
3. После установки приложение можно открыть через меню «Пуск» или ярлык на рабочем столе.

## Astra Linux и РЕД ОС

Linux-пакеты можно собрать непосредственно в Linux либо на Windows через Docker Desktop.

### Сборка в Linux

В корне репозитория:

```bash
npm ci
npm run dist:linux:deb   # DEB для Astra Linux
npm run dist:linux:rpm   # RPM для РЕД ОС
```

Сборка обоих форматов:

```bash
npm run dist:linux
```

По умолчанию собирается архитектура x64. Для ARM64:

```bash
npm run dist:linux -- --arm64
```

### Сборка на Windows через Docker

1. Установите и запустите Docker Desktop.
2. В корне репозитория выполните одну из команд:

```bash
npm run dist:linux:deb
npm run dist:linux:rpm
npm run dist:linux
```

Скрипт использует образ `electronuserland/builder:22` и помещает готовые пакеты в `release/`.

### Установка в Astra Linux

Подставьте имя фактически собранного DEB-файла:

```bash
sudo apt install ./release/smart-schedule-defectolog-1.0.0-*.deb
```

### Установка в РЕД ОС

Подставьте имя фактически собранного RPM-файла:

```bash
sudo dnf install ./release/smart-schedule-defectolog-1.0.0-*.rpm
```

После установки приложение доступно в меню приложений. Его также можно запустить командой:

```bash
smart-schedule-defectolog
```

## Android

Android-проект находится в каталоге `android-app/` и использует собственные `package.json` и `package-lock.json`.

### Требования

- Node.js 18 или новее;
- JDK 17;
- Android SDK с platform `android-35` и build-tools;
- при необходимости Android Studio для эмулятора и отладки.

Путь к SDK можно указать в `android-app/android/local.properties`:

```properties
sdk.dir=C:\\Users\\<имя-пользователя>\\AppData\\Local\\Android\\Sdk
```

Файл `local.properties` локальный и не хранится в Git.

### Сборка debug APK

```bash
cd android-app
npm ci
npm run apk
```

Команда собирает веб-часть, синхронизирует её с Capacitor и запускает Gradle. Готовый файл:

```text
android-app/android/app/build/outputs/apk/debug/app-debug.apk
```

### Установка на устройство

Скопируйте APK на телефон или планшет, откройте файл и разрешите установку из неизвестных источников. Либо установите через ADB:

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Разработка и отладка

```bash
npm run dev          # Веб-версия Android-проекта
npm run cap:sync     # Сборка и синхронизация с нативным проектом
npx cap open android # Открыть проект в Android Studio
```

Release-сборка для RuStore требует локальных `android/keystore.properties` и `android/app/rustore.keystore`. Эти файлы содержат секретные данные, исключены из репозитория и должны храниться отдельно. Подробности приведены в [`android-app/README-ANDROID.md`](android-app/README-ANDROID.md).

## Тесты и проверка сборки

Основная версия:

```bash
npm test
npm run build
```

Android-версия:

```bash
cd android-app
npm test
npm run build
```

## Как я разрабатываю с ИИ

Проект ведёт системный аналитик, а не профессиональный разработчик — и это его сила:

- **Моё:** сбор требований у реальных пользователей (дефектологов), проектирование предметной модели и пользовательских сценариев, проектирование UX календаря, acceptance-критерии фич.
- **ИИ (LLM + вайбкодинг):** генерация компонентов React, скриптов сборки установщиков (Windows/Linux), обработка документов (DOCX/XLSX), тесты, рефакторинг.
- **Контроль качества:** типизация TypeScript + тесты vitest; каждую фичу я принимаю как аналитик — по критериям приёмки, а не «код компилируется».

Такой подход позволил одному человеку без команды разработчиков довести продукт от интервью с пользователями до установщиков под Windows и Linux.
