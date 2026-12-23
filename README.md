# Kosmo Автосервіс: лендінг

Статична сторінка без збірки. Головна дія: перехід у бота https://t.me/KosmoAvtoservisBot

- Локально: `node dev.mjs` → http://localhost:3020
- Публікація: пуш у main на GitHub, Vercel оновлює https://kosmo-avtoservis.vercel.app сам
- Якщо підключите свій домен, замініть адресу в `canonical`, `og:url` і `og:image` (index.html)
- Ціни й тексти: `index.html`. Ціна стоїть у трьох місцях: перший екран, плитка, опис послуги
- Відео: `assets/video/instrukciya.mp4`, джерело `saas/video/src/kosmo/KosmoGuide.tsx`. Якщо змінюються часи кроків (`STEPS`), оновіть `data-at` в index.html
