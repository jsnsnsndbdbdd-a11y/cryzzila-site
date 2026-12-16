# Сайт orbit.smp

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
  serverIp: "msk.netrix.pw:15216",
  version: "1.21.11",
  discordUrl: "https://discord.gg/9hMByZSHX5",
  checkout: {            // ссылки на товары донат-платформы
    rich: "",
    premium: "",
    legend: ""
  },
  autoDeliver: false,    // true — ранг выдаёт плагин донат-панели
  refreshMs: 60000
};
```

Пока `discordUrl` пустой, кнопки показывают уведомление «Ссылка пока не
добавлена» и никуда не ведут. После заполнения они станут обычными внешними
ссылками.

## Магазин

Секция `#shop` описывает три ранга, которые реально настроены в LuckPerms:

| Ранг | Группа | Цена | Что даёт |
| --- | --- | --- | --- |
| Богач | `rich` | 149 ₽ / сезон | префикс, `/nick` с цветом, цветные таблички, `authme.vip` |
| Премиум | `premium` | 349 ₽ / сезон | всё из «Богач» + `/hat`, `/enderchest`, `/workbench`, `/anvil`, `/back`, 5 домов, цветной чат |
| Легенда | `legend` | 699 ₽ / сезон | всё из «Премиум» + дома без лимита, `/joinfullserver`, `/ptime`, `/pweather` |

Иерархия наследования: `default → player → rich → premium → legend`.
Базовые команды (`/home` на 3 дома, `/tpa`, `/warp spawn`) выданы группе
`default`, чтобы новичок мог играть сразу. TAB-префиксы лежат в
`/plugins/TAB/groups.yml`, цветные префиксы чата — в `/plugins/CryChat/config.yml`.

### Выдача ранга

Онлайн-оплаты пока нет, поэтому после перевода в Discord выдай группу вручную:

```bash
lp user <ник> parent add premium   # или rich / legend
lp user <ник> parent remove premium  # в конце сезона
```

Проверить, что права подхватились:

```bash
lp group premium permission check essentials.hat
lp group legend permission check essentials.sethome.multiple.unlimited
```

Чтобы поменять цену — поправь число в `.tier__amount` и в `.tier-pick__price`.
Новый ранг: сначала группа в LuckPerms (`lp creategroup`), затем карточка
`<article class="tier tier--...">` в `index.html` и ключ в `config.js`.

## Оплата на сайте

Покупка идёт в два шага: игрок выбирает ранг, пишет ник и почту — сайт
открывает страницу оплаты донат-платформы с уже подставленным ником.
Деньги принимает платформа (карта, СБП, кошелёк), сайт их не касается.

Ссылки на товары кладутся в `config.js` → `checkout`. Плейсхолдер `{nick}`
заменяется ником игрока, `?` в конце ссылки сохраняется.

Пример для EasyDonate:

```js
checkout: {
  rich:    "https://easydonate.ru/shop/XXXXX?product=111&nickname={nick}",
  premium: "https://easydonate.ru/shop/XXXXX?product=222&nickname={nick}",
  legend:  "https://easydonate.ru/shop/XXXXX?product=333&nickname={nick}"
},
autoDeliver: true,
```

Пока `checkout` пустой, форма работает как раньше: собирает текст заявки,
копирует его и ведёт в Discord. Ничего не ломается, просто нет онлайн-оплаты.

`autoDeliver: true` меняет подпись под кнопкой на «ранг выдаётся
автоматически». Ставь `true` только когда плагин платформы реально выдаёт
группу; иначе оставь `false` — «выдадим вручную».

### Как включить (5 шагов)

1. Зарегистрируйся на EasyDonate (или Tebex) — деньги приходят на твою карту.
2. Создай три товара с ценами 149 / 349 / 699 ₽ и командами выдачи:
   `lp user {player} parent add rich` (и так же `premium`, `legend`).
3. Установи плагин платформы в `/plugins` и перезапусти сервер.
4. Скопируй ссылки товаров в `config.js` → `checkout`, поставь `autoDeliver: true`.
5. Загрузи `config.js` в репозиторий — всё.

Без первого шага онлайн-оплата невозможна: сайт статический, принимать деньги
ему нечем. Альтернатива без платформы — Cloudflare Worker + ЮKassa, но там
нужен статус самозанятого/ИП.

## Регистрация

Форма не создаёт аккаунт в игре: аккаунт появляется командой `/register`
на сервере (AuthMe). Сайт только собирает заявку и привязывает ранг к нику.
Так не нужно хранить чужие пароли и персональные данные.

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
git commit -m "orbit.smp landing"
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

- Палитра: глубокий синий фон `#091526`, плотные блоки `#10223D` и `#0D1C33`,
  акценты `#1D9BF0` и `#38BDF8`, белый текст и `#A9BCD4` для описаний.
- Никакого стекла и размытия: только непрозрачные панели, тонкие линии
  `#1A3353` и лёгкие тени у иллюстраций.
- Шрифты: Manrope (заголовки), Inter (текст и интерфейс), подключены через
  Google Fonts.
- Структура: шапка, первый экран с панорамной иллюстрацией спавна и бейджем
  онлайна, три крупных блока «Как устроен сервер», компактный «Первый вход»,
  одна карточка привилегий с формой заявки, полоса правил и футер.
- Все иллюстрации — ручные inline SVG в сине-голубой палитре, внешних
  картинок нет.
- Анимации — только hover, пульсирующая точка статуса и
  `prefers-reduced-motion`.

## Проверка перед публикацией

- Открой сайт на телефоне (или сузь окно до 390 px): горизонтального скролла быть не должно.
- Проверь, что IP копируется по кнопке.
- Заполни `discordUrl` и `checkout`.
- Убедись, что в мониторинге правильные онлайн и версия.
