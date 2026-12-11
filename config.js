// Настройки сайта. Меняй только значения справа.
window.CRYZZILA = {
  // IP с портом, как в игре
  serverIp: "213.171.18.152:32913",
  version: "1.21.11",

  // Ссылка-приглашение Discord: "https://discord.gg/xxxxxxx"
  // Пока пусто — кнопки покажут уведомление.
  discordUrl: "https://discord.gg/9hMByZSHX5",

  // Оплата на сайте: ссылка на страницу товара из донат-платформы
  // (EasyDonate, Tebex, ЮKassa). {nick} заменится ником игрока.
  // Пример: "https://easydonate.ru/shop/xxxxx?product=123&nickname={nick}"
  //
  // Пока все три пустые — кнопка собирает заявку для Discord.
  checkout: {
    rich: "",
    premium: "",
    legend: ""
  },

  // Ранг выдаётся платформой автоматически (плагин донат-панели).
  // false — ранг выдаём вручную после оплаты.
  autoDeliver: false,

  // Как часто обновлять мониторинг (мс)
  refreshMs: 60000
};
