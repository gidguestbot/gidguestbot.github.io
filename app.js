const TIERS = [
      { id: 't1', min: 1, max: 1, label: '1 квартира', short: '1 кв.', price: 10000, upgrade: '—', tpBaseYear: 54240 },
      { id: 't2', min: 2, max: 4, label: '2–4 квартиры', short: '2–4 кв.', price: 25000, upgrade: '+15 000 ₽', tpBaseYear: 54240 },
      { id: 't3', min: 5, max: 7, label: '5–7 квартир', short: '5–7 кв.', price: 35000, upgrade: '+10 000 ₽', tpBaseYear: 74880 },
      { id: 't4', min: 8, max: 11, label: '8–11 квартир', short: '8–11 кв.', price: 55000, upgrade: '+20 000 ₽', tpBaseYear: 95520 },
      { id: 't5', min: 12, max: 15, label: '12–15 квартир', short: '12–15 кв.', price: 65000, upgrade: '+10 000 ₽', tpBaseYear: 134760 },
      { id: 't6', min: 16, max: 20, label: '16–20 квартир', short: '16–20 кв.', price: 75000, upgrade: '+10 000 ₽', tpBaseYear: 159000 },
      { id: 't7', min: 21, max: 30, label: '21–30 квартир', short: '21–30 кв.', price: 90000, upgrade: '+15 000 ₽', tpBaseYear: 216960 },
      { id: 't8', min: 31, max: 999, label: '31+ квартир', short: '31+ кв.', price: 110000, upgrade: '+20 000 ₽', tpBaseYear: 236040 }
    ];

    const TP_DOCS_YEAR = 14400;
    const TP_PASSPORT_YEAR = 5600;

    const BUILDER_BASIC_MONTH = 1599;
    const BUILDER_PRO_MONTH = 2999;
    const BUILDER_PRO_YEAR = 30590;
    let compareYears = 1;
    let currentAptCount = 5;

    const SUPPORT_YEAR = 5000;

    const DEMO_SCENES = {
      checkin: {
        bot: 'Добрый день! Чтобы получить код заселения, заполните короткий договор (займёт 2 минуты).<br><br>✅ Фото паспорта загружено<br>✅ Оферта 152-ФЗ принята<br>📄 PDF-договор сформирован',
        user: 'Подписать ПЭП и оплатить остаток 5 400 ₽',
        buttons: ['💳 Оплатить по СБП', '✅ Я оплатил']
      },
      lock: {
        bot: 'Договор одобрен! Ваш персональный код доступа:<br><br><strong style="font-size:18px;letter-spacing:2px;">4829#</strong><br><br>Работает и на входе в тамбур, и на двери студии. Как только откроете дверь — бот сам пришлёт полный гид по квартире.',
        user: '🎥 Видео-инструкция: как зайти',
        buttons: ['🔑 Ссылка на шлагбаум', '✅ Я внутри']
      },
      guide: {
        bot: 'Добро пожаловать! 🏡 Чем помочь прямо сейчас?<br><br>Все ответы, пароли и видеоинструкции доступны в один тап — без звонков и ожидания.',
        user: '📶 Показать Wi-Fi и пароль',
        buttons: ['📶 Wi-Fi', '🅿️ Парковка', '📺 Техника и быт', '🗑 Мусор']
      },
      checkout: {
        bot: 'Напоминаем: выезд сегодня до 12:00. Пожалуйста, оставьте ключи, проверьте окна и нажмите кнопку ниже — горничная сразу получит сигнал на уборку.',
        user: '✅ Я выехал(а)',
        buttons: ['⭐ Оценка: 5 / 5', '💬 Оставить отзыв']
      }
    };

    function formatRub(n) {
      return n.toLocaleString('ru-RU') + ' ₽';
    }

    function pluralApt(n) {
      if (n >= 35) return '31+ квартир';
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return n + ' квартира';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' квартиры';
      return n + ' квартир';
    }

    function findTier(count) {
      return TIERS.find(t => count >= t.min && count <= t.max) || TIERS[0];
    }

    let currentTier = TIERS[2];

    function renderDemo(key) {
      const scene = DEMO_SCENES[key] || DEMO_SCENES.checkin;
      const screen = document.getElementById('demoScreen');
      const btns = scene.buttons.map(label =>
        `<span class="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 text-[11px] font-semibold shadow-sm">${label}</span>`
      ).join('');
      screen.innerHTML = `
        <div class="space-y-2.5">
          <div class="bg-white rounded-2xl rounded-tl-sm p-3 text-xs text-slate-700 leading-relaxed shadow-sm border border-slate-200/70">
            ${scene.bot}
          </div>
          <div class="ml-auto max-w-[85%] bg-blue-600 text-white rounded-2xl rounded-tr-sm px-3 py-2 text-xs font-medium shadow-sm">
            ${scene.user}
          </div>
        </div>
        <div class="pt-3 flex flex-wrap gap-1.5">${btns}</div>
      `;

      document.querySelectorAll('.demo-tab').forEach(btn => {
        const active = btn.dataset.demo === key;
        btn.className = active
          ? 'demo-tab px-1.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 transition-colors'
          : 'demo-tab px-1.5 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors';
      });
    }

    function renderPricing(count) {
      const tier = findTier(count);
      currentTier = tier;
      document.getElementById('aptCountBadge').textContent = pluralApt(count);
      document.getElementById('calcTierName').textContent = tier.label;
      document.getElementById('calcBasePrice').textContent = formatRub(tier.price);
      document.getElementById('calcFirstYear').textContent = formatRub(tier.price + SUPPORT_YEAR);
      document.getElementById('calcStartPay').textContent = formatRub(Math.round(tier.price / 2) + SUPPORT_YEAR);

      const quick = document.getElementById('quickTierButtons');
      quick.innerHTML = TIERS.map(t => {
        const active = t.id === tier.id;
        return `<button type="button" data-min="${t.min}" class="tier-quick-btn px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${active ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'}">${t.short}</button>`;
      }).join('');

      quick.querySelectorAll('.tier-quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = Number(btn.dataset.min);
          const slider = document.getElementById('aptSlider');
          slider.value = Math.min(val, 35);
          renderPricing(val);
        });
      });

      const tbody = document.getElementById('pricingTableBody');
      tbody.innerHTML = TIERS.map(t => {
        const active = t.id === tier.id;
        return `
          <tr class="${active ? 'bg-blue-50/70 font-medium' : 'hover:bg-slate-50'} transition-colors">
            <td class="py-3.5 px-4 sm:px-6 text-slate-900">
              ${t.label}
              ${active ? '<span class="ml-2 inline-block px-2 py-0.5 text-[11px] rounded-full bg-blue-600 text-white font-semibold">Ваш выбор</span>' : ''}
            </td>
            <td class="py-3.5 px-4 sm:px-6 text-slate-900">${formatRub(t.price)}</td>
            <td class="py-3.5 px-4 sm:px-6 text-slate-900">${formatRub(t.price + SUPPORT_YEAR)}</td>
            <td class="py-3.5 px-4 sm:px-6 text-slate-500 hidden sm:table-cell">${t.upgrade}</td>
          </tr>
        `;
      }).join('');

      renderCompareMatrix(tier);
    }

    function fmtMonths(months) {
      return months.toFixed(1).replace('.', ',');
    }

    function renderCompareMatrix(tier) {
      const igYear1 = tier.price + SUPPORT_YEAR;
      const igMonth1 = Math.round(igYear1 / 12);
      const ig2Y = igYear1 + SUPPORT_YEAR;

      const tpBaseY = tier.tpBaseYear;
      const tpDocsY = tpBaseY + TP_DOCS_YEAR;
      const tpPassY = tpDocsY + TP_PASSPORT_YEAR;

      const tpBaseM = Math.round(tpBaseY / 12);
      const tpDocsM = Math.round(tpDocsY / 12);
      const tpPassM = Math.round(tpPassY / 12);

      const tpBase2Y = tpBaseY * 2;
      const tpDocs2Y = tpDocsY * 2;
      const tpPass2Y = tpPassY * 2;

      const pbBase = igYear1 / tpBaseM;
      const pbDocs = igYear1 / tpDocsM;
      const pbPass = igYear1 / tpPassM;

      const savBase = tpBase2Y - ig2Y;
      const savDocs = tpDocs2Y - ig2Y;
      const savPass = tpPass2Y - ig2Y;

      document.getElementById('compareTierLabel').textContent = tier.label;
      document.getElementById('comparePaybackRange').textContent = `${fmtMonths(pbPass)}–${fmtMonths(pbBase)} мес.`;
      document.getElementById('compareSavingsMax').textContent = `до ~${formatRub(savPass)}`;
      document.getElementById('compareSavingsMin').textContent = `От ~${formatRub(savBase)} без доп. пакетов`;

      document.getElementById('compareFootnote').textContent =
        `Для «Гида гостя» расчёт указан по тарифу ${tier.label} (${formatRub(tier.price)} внедрение + ${formatRub(SUPPORT_YEAR)}/год поддержание). Для сторонних сервисов приведены ориентировочные суммарные расходы без привязки к конкретным брендам (база 5–7 кв. — типовой расчёт, остальные тарифы пересчитаны пропорционально).`;

      document.getElementById('compareMatrixBody').innerHTML = `
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">1-й год <span class="block text-xs font-normal text-slate-500">в месяц</span></td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 font-bold text-slate-900">${formatRub(igYear1)} <span class="block text-xs font-normal text-slate-600">~${formatRub(igMonth1)}/мес</span></td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpBaseY)} <span class="block text-xs text-slate-500">${formatRub(tpBaseM)}/мес</span></td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpDocsY)} <span class="block text-xs text-slate-500">${formatRub(tpDocsM)}/мес</span></td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpPassY)} <span class="block text-xs text-slate-500">~${formatRub(tpPassM)}/мес</span></td>
        </tr>
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">Со 2-го года</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 font-bold text-emerald-700">${formatRub(SUPPORT_YEAR)}/год <span class="block text-xs font-normal text-slate-600">~417 ₽/мес</span></td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpBaseY)}/год</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpDocsY)}/год</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-800">${formatRub(tpPassY)}/год</td>
        </tr>
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">Итого за 2 года</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 font-extrabold text-blue-700 text-base">${formatRub(ig2Y)}</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">${formatRub(tpBase2Y)}</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">${formatRub(tpDocs2Y)}</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">${formatRub(tpPass2Y)}</td>
        </tr>
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">Договор ПЭП и фото паспорта</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 font-semibold text-emerald-700">В пакете (без лимита)</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">Только интеграция</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">До 1 000 шт./год</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">До 1 000 шт. + проверка</td>
        </tr>
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">Автосообщения, TTLock / кейбокс</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 font-semibold text-emerald-700">В пакете</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">Помесячная плата</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">Помесячная плата</td>
          <td class="py-3.5 px-4 sm:px-5 text-slate-600">Помесячная плата</td>
        </tr>
        <tr class="hover:bg-slate-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-medium text-slate-900">Окупаемость бота</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 text-slate-400">—</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">~${fmtMonths(pbBase)} мес.</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">~${fmtMonths(pbDocs)} мес.</td>
          <td class="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">~${fmtMonths(pbPass)} мес.</td>
        </tr>
        <tr class="bg-emerald-50/60">
          <td class="py-3.5 px-4 sm:px-5 font-bold text-slate-900">Экономия за 2 года</td>
          <td class="py-3.5 px-4 sm:px-5 bg-blue-50/40 border-x border-blue-100 text-slate-400">—</td>
          <td class="py-3.5 px-4 sm:px-5 font-extrabold text-emerald-700">~${formatRub(savBase)}</td>
          <td class="py-3.5 px-4 sm:px-5 font-extrabold text-emerald-700">~${formatRub(savDocs)}</td>
          <td class="py-3.5 px-4 sm:px-5 font-extrabold text-emerald-700">~${formatRub(savPass)}</td>
        </tr>
      `;
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.remove('opacity-0');
      setTimeout(() => toast.classList.add('opacity-0'), 2200);
    }

    function copyPhone() {
      const phone = '+79273379436';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phone).then(
          () => showToast('Номер +7 927 337-94-36 скопирован'),
          () => fallbackCopy(phone)
        );
      } else {
        fallbackCopy(phone);
      }
    }

    function fallbackCopy(text) {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        showToast('Номер +7 927 337-94-36 скопирован');
      } catch (e) {
        showToast('Телефон: +7 927 337-94-36');
      }
      document.body.removeChild(el);
    }

    function openModal(withTier) {
      const summary = document.getElementById('modalSummary');
      if (withTier && currentTier) {
        summary.textContent = `Тариф «${currentTier.label}» — внедрение ${formatRub(currentTier.price)} + поддержание ${formatRub(SUPPORT_YEAR)}/год. Напишите нам, чтобы обсудить детали запуска.`;
      } else {
        summary.textContent = 'Выберите удобный способ связи — ответим, покажем живое демо и обсудим запуск.';
      }
      document.getElementById('contactModal').classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('contactModal').classList.add('hidden');
    }

    document.addEventListener('DOMContentLoaded', () => {
      renderDemo('checkin');
      renderPricing(5);

      document.querySelectorAll('.demo-tab').forEach(btn => {
        btn.addEventListener('click', () => renderDemo(btn.dataset.demo));
      });

      document.getElementById('aptSlider').addEventListener('input', (e) => {
        renderPricing(Number(e.target.value));
      });

      document.querySelectorAll('.faq-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.closest('.faq-item').classList.toggle('open');
        });
      });

      document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.toggle('hidden');
      });
      document.querySelectorAll('#mobileMenu a').forEach(a => {
        a.addEventListener('click', () => document.getElementById('mobileMenu').classList.add('hidden'));
      });

      document.getElementById('openModalHeader').addEventListener('click', () => openModal(false));
      document.getElementById('openModalHero').addEventListener('click', () => openModal(false));
      document.getElementById('openModalCalc').addEventListener('click', () => openModal(true));
      document.getElementById('closeModalBtn').addEventListener('click', closeModal);
      document.getElementById('contactModal').addEventListener('click', (e) => {
        if (e.target.id === 'contactModal') closeModal();
      });

      document.getElementById('copyPhoneCta').addEventListener('click', copyPhone);
      document.getElementById('copyPhoneModal').addEventListener('click', copyPhone);
    });
