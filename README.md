# Kosmo Автосервіс: лендінг

Статична сторінка без збірки. Головна дія: перехід у бота https://t.me/KosmoAvtoservisBot

- Локально: `node dev.mjs` → http://localhost:3020
- Публікація: Vercel → New Project → ця тека, Framework Preset «Other», без build-команди
- Після підключення домену впишіть повну адресу в `og:image` (index.html), щоб прев’ю показувалось у месенджерах
- Ціни й тексти: `index.html`. Ціна стоїть у трьох місцях: перший екран, плитка, опис послуги
- Відео: `assets/video/instrukciya.mp4`, джерело `saas/video/src/kosmo/KosmoGuide.tsx`. Якщо змінюються часи кроків (`STEPS`), оновіть `data-at` в index.html
