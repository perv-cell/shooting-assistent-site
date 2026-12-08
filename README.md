# Огневая кафедра — веб-сайт

Многостраничный интерфейс для той же задачи, что и десктоп-клиент `shooting-assistent`: группы, ученики, стрельбы, справочники, онлайн и sync.

## Связь с клиентом

Сайт сам по себе — статика. Данные и «ручки» поднимает локальный сервер внутри репозитория ассистента:

```bash
cd ~/shooting-assistent
source .venv/bin/activate
pip install -r requirements.txt
python -m app.web --open
```

Откроется `http://127.0.0.1:8765` — сервер раздаёт этот каталог (`~/shooting-assistent-site`) и API `/api/...` поверх локальной SQLite (`~/.shooting_assistant/local.db`).

Из десктопа: кнопка **«Веб-версия»**.

## Страницы

| Путь | Назначение |
|------|------------|
| `/` | Лендинг бренда |
| `/pages/dashboard.html` | Обзор и группы |
| `/pages/students.html` | Список учеников |
| `/pages/student.html?id=` | Карточка, график, замечания |
| `/pages/group-session.html` | Стрельба для взвода |
| `/pages/charts.html` | Графики взвода |
| `/pages/catalogs.html` | Справочники |
| `/pages/import.html` | Подсказка по импорту |
| `/pages/online.html` | Онлайн / ключ / sync |

## API (локально)

Документация: `http://127.0.0.1:8765/api/docs`

Онлайн-ручки проксируют те же вызовы к `shootin-service`, что и десктоп (`/v1/access/*`, `/v1/sync`).
