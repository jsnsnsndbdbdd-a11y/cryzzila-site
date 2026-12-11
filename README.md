# Сайт SMP CryzZiLA

Одностраничный лендинг сервера. Статика без сборки и зависимостей: HTML, CSS, JS.

```text
cryzzila-site/
├─ index.html      разметка и SVG-иконки
├─ styles.css      дизайн, бенто-сетка, адаптив
├─ script.js       копирование IP, меню, мониторинг
├─ config.js       IP, версия, ссылки на Discord и магазин
├─ .nojekyll       чтобы GitHub Pages не трогал файлы через Jekyll
└─ README.md
```

## Что менять

Почти всё живёт в `config.js`:

```js
window.CRYZZILA = {
  serverIp: "213.171.18.152:32913",
  version: "1.21.11",
  discordUrl: "", // вставь https://discord.gg/...
  shopUrl: "",    // вставь ссылку на магазин; пока пусто — ведёт в Discord
  refreshMs: 60000
};
```

Пока `discordUrl` пустой, кнопки показывают уведомление «Ссылка пока не
добавлена» и никуда не ведут. После заполнения они станут обычными внешними
ссылками.

Если `shopUrl` пустой, кнопка «Забрать „Богач“» открывает Discord — привилегия
выдаётся вручную в тикете. Заполни `shopUrl`, если появится донат-платформа.

## Магазин

Секция `#shop` в `index.html` описывает то, что реально настроено в LuckPerms:

- **Богач** (`rich`) — префикс `[Богач]`, `essentials.nick*`, `essentials.signs.*`,
  `authme.vip`, `clan.vip`, `tab.group.rich`;
- **Игрок** (`player`) — бесплатный ранг после `/register`;
- блок «Чего не купить» — границы, чтобы не обещать лишнего.

Цена стоит «по договорённости». Когда появится фиксированная — поменяй
`.tier__price-value` и текст `.tier__note`. Если добавляешь новый ранг, сначала
создай группу в LuckPerms, потом добавь `<article class="tier">` с теми же
классами: `tier--base`/`tier--limits`/`tier--how` управляют размером в сетке.

## Локальный просмотр

```bash
py -m http.server 4173 --directory cryzzila-site
# http://127.0.0.1:4173/
```

Можно открыть и просто `index.html` двойным кликом, но мониторинг надёжнее
работает через локальный сервер (`http://`, а не `file://`).

## GitHub Pages

1. Создай публичный репозиторий, например `cryzzila-site`.
2. Загрузи **содержимое** папки `cryzzila-site/` в корень репозитория
   (`index.html` должен лежать в корне).
3. Repository → Settings → Pages → Source: **Deploy from a branch**,
   Branch: `main`, папка `/ (root)` → Save.
4. Через минуту сайт будет на `https://<username>.github.io/cryzzila-site/`.

Через git:

```bash
cd cryzzila-site
git init
git add .
git commit -m "SMP CryzZiLA landing"
git branch -M main
git remote add origin https://github.com/<username>/cryzzila-site.git
git push -u origin main
```

Свой домен: Settings → Pages → Custom domain. Для apex-домена добавь
`A`-записи на IP GitHub Pages, для `www` — `CNAME` на `<username>.github.io`.

## Мониторинг

Статус тянется в браузере с двух публичных API:

1. `https://api.mcsrvstat.us/3/<ip>`
2. `https://api.mcstatus.io/v2/status/java/<ip>` — запасной, если первый не ответил.

Обновление раз в минуту (`refreshMs`) и при возврате на вкладку. Если сервер
выключен, карточка показывает «офлайн»; если оба API недоступны — «нет данных».
Никаких ключей и серверной части не нужно.

## Дизайн

- Палитра: тёплый уголь `#15120f`, глина `#d17a4e`, шалфей `#9aa985`.
  Без чистого чёрного/белого и без сине-фиолетовых градиентов.
- Шрифты: Unbounded (заголовки), Manrope (текст), JetBrains Mono (акценты),
  подключены через Google Fonts.
- Бенто-сетка с разными размерами плиток, тонкие рамки, зерно на фоне,
  микроанимации только на hover и при появлении секций.
- `prefers-reduced-motion` отключает анимации.
- Все иконки — inline SVG, внешних картинок нет.

## Проверка перед публикацией

- Открой сайт на телефоне (или сузь окно до 390 px): горизонтального скролла быть не должно.
- Проверь, что IP копируется по кнопке.
- Заполни `discordUrl` и `shopUrl`.
- Убедись, что в мониторинге правильные онлайн и версия.
