# Выкладка английской версии — памятка на 15.12.2026

Шаги делает владелец: выкладку, сервер и поисковики. После каждого шага напишите Claude — он проверит прод только GET-запросами. Всё вместе займёт около 40 минут: деплои по 2 минуты, nginx — около 10, поисковики — около 15.

## Что выкладываем и зачем

Сейчас на проде сборка `d1f40fa`. На любой адрес nginx отдаёт HTML главной, нужную страницу приложение рисует уже в браузере. Поисковик на `/about` видит title и текст главной, несуществующий адрес отдаёт 200, английской версии нет.

После выкладки:
- у каждой страницы свой готовый HTML со своим title, описанием и текстом (пререндер) — поисковики видят настоящие страницы;
- несуществующий адрес — честный 404;
- английская версия `/en` — 15 страниц: главная, каталог услуг и шесть услуг, About, Contact, портфолио и четыре кейса; на `/en/about` — английское CV;
- переключатель RU / EN в шапке и плашка «есть английская версия» для браузера на другом языке;
- поисковики знают, что русская и английская страницы — пара (hreflang), и показывают каждому свою.

## Почему два деплоя

1. **Деплой 1 — `b7b02f1`**: пререндер и английская версия, но `/en` закрыт от поиска (noindex), CV закрыт в robots.txt. Новые страницы заработают только после правки nginx на сервере (шаг 2).
2. **Деплой 2 — коммит этапа 6** (вершина `dev`): открывает `/en` поисковикам.

Так мы сначала убеждаемся на живом сайте, что страницы и 404 отдаются правильно, пока поисковики не видят ничего нового. Ошибку на этом этапе можно откатить без следов в выдаче.

**Порядок строгий:** деплой 2 — только после проверенного nginx. Иначе в sitemap попадут 15 адресов `/en`, которые отдают 404.

## Почему 15.12 и что заметят посетители

Плашка языка запоминает выбор в браузере. Это новая запись в таблице хранилища на `/cookies`, поэтому у документа новая редакция 1.1. Дата редакции должна совпадать с днём публикации — в `b7b02f1` стоит 15.12.2026. **Если выкладка сдвинется**, до неё попросите Claude поменять дату: правка в `src/data/legal.ts`, хеш в `server/legal.json` и тест. Получится новый коммит для деплоя 1 вместо `b7b02f1`.

Из-за новой редакции у всех посетителей один раз снова появится уведомление о cookie. Так и задумано.

## Перед началом

- Терминал в `~/Desktop/JS/MV.COM`, ветка `dev`, `git status` — чисто.
- `gh auth status` — вы вошли в GitHub.
- Сервер доступен: `ssh -i ~/.ssh/tough-tandi root@89.108.81.5 true` — без ошибки.

## Шаг 1. Деплой 1 — `b7b02f1`

```bash
cd ~/Desktop/JS/MV.COM
git checkout main && git pull origin main
git merge --no-edit b7b02f1        # именно b7b02f1, не dev: в dev за ним лежит коммит этапа 6
git diff --stat b7b02f1 HEAD       # пусто — main совпадает с b7b02f1
git push origin main && git checkout dev
gh run watch                       # Deploy: проверки, сборка, выкладка, ~2 мин
```

Слияние `b7b02f1` в `main` даёт ровно его содержимое (проверено 14.12). Deploy сам прогоняет проверку типов, линтер, тесты и сборку: если что-то сломано, он упадёт до выкладки.

**Сразу после** сайт работает как сейчас: старый nginx отдаёт HTML главной, приложение перерисовывает страницу. `/en` отдаёт 404. До шага 2 это нормально, но надолго его не откладывайте.

## Шаг 2. nginx на сервере

Деплой не трогает конфиг nginx: certbot дописал в живой файл блоки HTTPS, поэтому правим руками и только маршруты. Меняются три правила:
- разделы сайта — отдавать свой файл `<адрес>/index.html` вместо общего `index.html`;
- `/en` и `/en/…` — свои страницы, на несуществующий адрес — английская 404;
- несуществующий адрес — `404.html` со статусом 404 вместо главной.

Изменение накладывается патчем — строки certbot остаются как есть.

```bash
# на своей машине
cd ~/Desktop/JS/MV.COM
git diff d1f40fa b7b02f1 -- deploy/nginx/matsakov-victor.com.conf > /tmp/mvcom-nginx-routes.patch
scp -i ~/.ssh/tough-tandi deploy/nginx/matsakov-victor.com.conf /tmp/mvcom-nginx-routes.patch root@89.108.81.5:/root/
ssh -i ~/.ssh/tough-tandi root@89.108.81.5
```

```bash
# на сервере (root)
SITE=/etc/nginx/sites-available/matsakov-victor.com
readlink -f /etc/nginx/sites-enabled/zz-matsakov-victor.com
#   должно напечатать путь из SITE; если это отдельный файл — SITE=/etc/nginx/sites-enabled/zz-matsakov-victor.com
BK=/root/mvcom-backup-20261215 && mkdir -p $BK && cp -a $SITE $BK/nginx-site-before-prerender.conf   # резервная копия
diff -u /root/matsakov-victor.com.conf $SITE
#   отличия только в строках certbot («# managed by Certbot», listen 443, ssl_*, редирект с 80)
#   и в прежних маршрутах (try_files /index.html, error_page 404 /index.html)
command -v patch || apt-get install -y patch
patch --dry-run $SITE < /root/mvcom-nginx-routes.patch && patch $SITE < /root/mvcom-nginx-routes.patch
nginx -t && systemctl reload nginx
grep -n 'listen\|ssl_certificate\|try_files\|error_page\|location' $SITE
#   443 и сертификат на месте; есть $uri/index.html, ^/en и /404.html
exit
```

**Если `patch --dry-run` не прошёл** — не форсируйте. В блоке с `listen 443` замените вручную участок от комментария «# Маршруты приложения» до строки `location / {` (её не трогать) на строки 58–88 нового файла: `sed -n '58,88p' /root/matsakov-victor.com.conf`. Затем `nginx -t && systemctl reload nginx`. Или напишите Claude.

**Быстрая проверка** со своей машины:

```bash
S=https://matsakov-victor.com
curl -s $S/about | grep -o '<title>[^<]*'                  # «Обо мне …», а не title главной
curl -so /dev/null -w '%{http_code}\n' $S/en               # 200
curl -so /dev/null -w '%{http_code}\n' $S/en/nope          # 404
curl -so /dev/null -w '%{http_code}\n' $S/services/nope    # 404 (раньше было 200)
curl -s $S/api/contact/health                              # "ready":true
```

В браузере откройте `/`, `/about`, `/en` и переключите RU / EN: страницы на месте, в консоли нет ошибок, уведомление о cookie появилось снова.

Потом напишите Claude «деплой 1 и nginx готовы». Он проверит все 22 адреса sitemap (статус, title, canonical), noindex у `/en`, обе 404, CV, robots.txt и форму.

**Откат шагов 1–2** (на сервере):
- Только nginx: `cp -a /root/mvcom-backup-20261215/nginx-site-before-prerender.conf /etc/nginx/sites-available/matsakov-victor.com && nginx -t && systemctl reload nginx` (путь — тот, что был в `SITE`). Новая сборка со старым конфигом работает — как между шагами 1 и 2.
- Всё целиком: сначала вернуть старый конфиг (строка выше), потом прежний релиз — `cd /var/www/matsakov-victor.com && ln -sfn releases/d1f40fa22493564c4e1287459764f3458c4aac6e current.tmp && mv -Tf current.tmp current`. Порядок важен: старая сборка с новым конфигом отдаёт 404 на все страницы.

## Шаг 3. Деплой 2 — открыть `/en` поисковикам

Только когда шаг 2 проверен.

Что меняется:
- у 15 английских страниц снимается noindex;
- у них и у их русских пар в head появляются ссылки hreflang (ru / en / x-default). По ним поисковик понимает, что это одна страница на двух языках: русским показывает русскую, остальным — английскую;
- sitemap.xml — 37 адресов вместо 22, с теми же связями;
- CV открывается в robots.txt.

Русские страницы в остальном не меняются.

```bash
cd ~/Desktop/JS/MV.COM
git checkout dev
git log --oneline main..dev        # один коммит — «Английская версия: этап 6 …»; если их больше — остановиться и спросить Claude
git push origin dev                # CI на dev; вместе с ним уйдут коммиты этапов 1–5
git checkout main && git pull origin main && git merge --no-edit dev && git push origin main && git checkout dev
gh run watch
```

Потом напишите Claude «деплой 2 готов». Он проверит все 37 адресов: noindex нет, hreflang в страницах совпадает с sitemap, у 404 ссылок нет, robots.txt без строки CV.

**Откат индекса:** на сервере переключить `current` на релиз деплоя 1 — вторая сверху папка в `ls -t /var/www/matsakov-victor.com/releases/`. Тем же способом, что выше, nginx не трогать. Или попросить Claude сделать коммит с `EN_INDEXED = false`.

## Шаг 4. Поисковики

Сообщаем о новых адресах сразу — иначе Google и Яндекс найдут их сами, через дни или недели.

**Google Search Console** (ресурс `https://matsakov-victor.com/`):
1. «Файлы Sitemap» — отправить `sitemap.xml` заново; должно быть «Обнаружено: 37».
2. «Проверка URL» для четырёх адресов: `https://matsakov-victor.com/en`, `/en/about`, `/en/portfolio/norandoms`, `/en/services/web-service`. «Проверить страницу на сайте» → индексирование разрешено, канонический адрес — сам адрес → «Запросить индексирование». У Google дневной лимит на такие запросы, остальные адреса он найдёт через sitemap.

**Яндекс Вебмастер:**
1. «Индексирование → Файлы Sitemap» — добавить или обновить `https://matsakov-victor.com/sitemap.xml`. Если раздел только для чтения, Яндекс возьмёт sitemap из robots.txt.
2. «Индексирование → Переобход страниц» — вставить 15 адресов:

```
https://matsakov-victor.com/en
https://matsakov-victor.com/en/services
https://matsakov-victor.com/en/services/web-service
https://matsakov-victor.com/en/services/corporate
https://matsakov-victor.com/en/services/interactive
https://matsakov-victor.com/en/services/integrations
https://matsakov-victor.com/en/services/support
https://matsakov-victor.com/en/services/agencies
https://matsakov-victor.com/en/about
https://matsakov-victor.com/en/contacts
https://matsakov-victor.com/en/portfolio
https://matsakov-victor.com/en/portfolio/norandoms
https://matsakov-victor.com/en/portfolio/zhk-neschastye
https://matsakov-victor.com/en/portfolio/abr-pravo
https://matsakov-victor.com/en/portfolio/xhuman
```

## Шаг 5. Через 1–2 недели (≈ 29.12.2026)

- GSC, «Страницы»: адреса `/en…` проиндексированы; у английских страниц «канонический, выбранный Google» — они сами, а не русская пара.
- Вебмастер, «Страницы в поиске»: `/en…` появились, 22 русских адреса на месте.
- Если русская страница выпала или в русской выдаче показывается английская — напишите Claude: он проверит hreflang и canonical.

## Что осталось и не мешает выкладке

- Вычитка английских текстов: цены в $ (черновой пересчёт по курсу), «Multi Box», около 40 пометок `TODO (владелец)` в данных, summary и образование в CV. После деплоя 2 CV видно поисковикам — его лучше вычитать первым. Список — `docs/en-version-plan.md` §10.
- Этап 7: английские документы и форма заявки в `/en` — после решения о договоре и оплате с зарубежными клиентами.
