'use strict';
(function () {
  var LESSONS = window.LESSONS || [];

  var SECTIONS = [
    { id: 'work', name: 'جمل الشغل', short: 'جمل الشغل', about: 'الاستقبال والحجز والجلسة والدفع', icon: 'i-bell' },
    { id: 'sales', name: 'التسويق والبيع', short: 'التسويق', about: 'عرض الباكدج والسعر والخصم وقفل الحجز', icon: 'i-tag' },
    { id: 'jokes', name: 'نكت وضحك مع الضيف', short: 'نكت وضحك', about: 'جملة خفيفة تكسر الجو في الاستقبال أو آخر الجلسة', icon: 'i-smile' }
  ];
  var LANGS = [
    { id: 'de', name: 'ألماني', adj: 'بالألماني', the: 'الألماني' },
    { id: 'it', name: 'إيطالي', adj: 'بالإيطالي', the: 'الإيطالي' },
    { id: 'en', name: 'إنجليزي', adj: 'بالإنجليزي', the: 'الإنجليزي' },
    { id: 'pl', name: 'بولندي', adj: 'بالبولندي', the: 'البولندي' },
    { id: 'cs', name: 'تشيكي', adj: 'بالتشيكي', the: 'التشيكي' },
    { id: 'fr', name: 'فرنساوي', adj: 'بالفرنساوي', the: 'الفرنساوي' }
  ];
  var LANGS_BY_ID = {};
  LANGS.forEach(function (lang) { LANGS_BY_ID[lang.id] = lang; });
  function cap(id) { return id.charAt(0).toUpperCase() + id.slice(1); }
  var MOMENTS = { booking: 'وقت الحجز', sales: 'وقت التسويق', after: 'بعد الجلسة' };
  var AUDIO_CACHE = 'wrk-audio-v1';
  var RESULT_CAP = 40;

  /* ------------------------------------------------------------------ data */

  function sectionOf(lesson) {
    return lesson.section === 'sales' ? 'sales' : lesson.section === 'jokes' ? 'jokes' : 'work';
  }

  var rows = [];
  LESSONS.forEach(function (lesson) {
    lesson.items.forEach(function (item, index) {
      rows.push({
        key: item.key,
        lesson: lesson.n,
        date: lesson.date,
        title: lesson.title,
        noteDe: lesson.noteDe || '',
        noteIt: lesson.noteIt || '',
        notePl: lesson.notePl || '',
        noteCs: lesson.noteCs || '',
        noteFr: lesson.noteFr || '',
        bonus: !!lesson.bonus,
        section: sectionOf(lesson),
        pos: index + 1,
        of: lesson.items.length,
        de: item.de || '',
        dePron: item.dePron || '',
        it: item.it || '',
        itPron: item.itPron || '',
        en: item.en || '',
        enPron: item.enPron || '',
        pl: item.pl || '',
        plPron: item.plPron || '',
        cs: item.cs || '',
        csPron: item.csPron || '',
        fr: item.fr || '',
        frPron: item.frPron || '',
        ar: item.ar || '',
        who: item.who || '',
        when: item.when || '',
        moment: item.moment || ''
      });
    });
  });

  var rowsBySection = { work: [], sales: [], jokes: [] };
  rows.forEach(function (row) { rowsBySection[row.section].push(row); });

  var lessonsBySection = { work: [], sales: [], jokes: [] };
  LESSONS.forEach(function (lesson) { lessonsBySection[sectionOf(lesson)].push(lesson); });

  var CLIP_COUNT = rows.length;

  function arabicDigits(value) {
    return String(value)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06f0-\u06f9]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); });
  }

  function plain(text) {
    return arabicDigits(text)
      .toLowerCase()
      .replace(/[\u064b-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064a')
      .replace(/\u0629/g, '\u0647')
      .replace(/[\u0624\u0626]/g, '\u0621')
      .replace(/\u0621/g, '')
      .replace(/[\u00e4\u00e0\u00e1\u00e2]/g, 'a')
      .replace(/[\u00f6\u00f2\u00f3\u00f4]/g, 'o')
      .replace(/[\u00fc\u00f9\u00fa\u00fb]/g, 'u')
      .replace(/[\u00e8\u00e9\u00ea\u00eb]/g, 'e')
      .replace(/[\u00ec\u00ed\u00ee\u00ef]/g, 'i')
      .replace(/\u00df/g, 'ss')
      .replace(/\u0105/g, 'a')
      .replace(/\u0107/g, 'c')
      .replace(/\u0119/g, 'e')
      .replace(/\u0142/g, 'l')
      .replace(/\u0144/g, 'n')
      .replace(/\u015b/g, 's')
      .replace(/[\u017a\u017c]/g, 'z')
      .replace(/\u010d/g, 'c')
      .replace(/\u010f/g, 'd')
      .replace(/\u011b/g, 'e')
      .replace(/\u0148/g, 'n')
      .replace(/\u0159/g, 'r')
      .replace(/\u0161/g, 's')
      .replace(/\u0165/g, 't')
      .replace(/\u016f/g, 'u')
      .replace(/\u017e/g, 'z')
      .replace(/\u00e7/g, 'c')
      .replace(/\u0153/g, 'oe')
      .replace(/\u00e6/g, 'ae')
      .replace(/[\u2019'\u2018`\u00b4]/g, '')
      .replace(/[\u061f?!.,:;\u060c\u061b]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function rowText(row, lang) { return row[lang] || ''; }
  function rowPron(row, lang) { return row[lang + 'Pron'] || ''; }
  function rowNote(row, lang) { return row['note' + cap(lang)] || (lang === 'en' ? row.noteDe : ''); }

  var searched = {};
  LANGS.forEach(function (lang) { searched[lang.id] = []; });
  rows.forEach(function (row) {
    var section = SECTIONS.filter(function (s) { return s.id === row.section; })[0];
    var sectionName = section ? section.name : '';
    var lessonLabel = row.bonus ? 'إضافة' : 'درس ' + row.lesson;
    var momentWords = row.moment === 'booking' ? 'حجز مواعيد' : row.moment === 'sales' ? 'تسويق بيع' : row.moment === 'after' ? 'بعد الجلسة مبسوط' : '';
    var extra = row.section === 'sales' ? 'تسويق بيع' : row.section === 'jokes' ? 'نكت ضحك ' + momentWords : '';
    var common = row.ar + ' ' + row.when + ' ' + row.title + ' ' + sectionName + ' ' + lessonLabel + ' ' + extra;
    LANGS.forEach(function (lang) {
      searched[lang.id].push({ row: row, hay: plain(rowText(row, lang.id) + ' ' + rowPron(row, lang.id) + ' ' + common) });
    });
  });

  /* ----------------------------------------------------------------- state */

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    }
  };

  function validSection(value) {
    return value === 'sales' || value === 'jokes' || value === 'work' ? value : 'work';
  }
  function validLang(value) {
    return LANGS_BY_ID[value] ? value : 'de';
  }
  function clamp(value, max) {
    var n = Number(value) || 0;
    return Math.min(Math.max(n, 0), Math.max(max, 0));
  }

  var state = {
    section: validSection(store.get('wrk.section.v1', 'work')),
    lang: validLang(store.get('wrk.lang.v1', 'de')),
    pos: {
      work: clamp(store.get('wrk.pos.work.v1', 0), rowsBySection.work.length - 1),
      sales: clamp(store.get('wrk.pos.sales.v1', 0), rowsBySection.sales.length - 1),
      jokes: clamp(store.get('wrk.pos.jokes.v1', 0), rowsBySection.jokes.length - 1)
    },
    query: ''
  };

  function sectionRows() { return rowsBySection[state.section]; }
  function currentRow() { return sectionRows()[state.pos[state.section]] || sectionRows()[0]; }
  function currentLang() { return LANGS.filter(function (l) { return l.id === state.lang; })[0]; }
  function currentSection() { return SECTIONS.filter(function (s) { return s.id === state.section; })[0]; }

  function setPos(section, index) {
    state.pos[section] = clamp(index, rowsBySection[section].length - 1);
    store.set('wrk.pos.' + section + '.v1', state.pos[section]);
  }

  /* ------------------------------------------------------------------- dom */

  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (name) {
        if (name === 'class') node.className = attrs[name];
        else if (name === 'text') node.textContent = attrs[name];
        else if (name === 'html') node.innerHTML = attrs[name];
        else if (name.slice(0, 2) === 'on') node.addEventListener(name.slice(2), attrs[name]);
        else if (attrs[name] !== null && attrs[name] !== undefined) node.setAttribute(name, attrs[name]);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }
  function icon(id, extraClass) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ic' + (extraClass ? ' ' + extraClass : ''));
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  var cardWrap = $('card-wrap');
  var sectionsBar = $('sections');
  var langsBar = $('langs');
  var playBtn = $('btn-play');
  var playSub = $('play-sub');
  var slowBtn = $('btn-slow');
  var prevBtn = $('btn-prev');
  var nextBtn = $('btn-next');
  var indexList = $('index-list');
  var dlList = $('dl-list');
  var toastEl = $('toast');

  /* --------------------------------------------------------------- audio io */

  var audio = new Audio();
  audio.preload = 'none';
  var playToken = 0;
  var playing = false;
  var busy = false;
  var slowRuns = 0;
  var slowTimer = null;
  var slowActive = false;

  function clipPath(lang, key) { return 'audio/' + lang + '/' + key + '.mp3'; }
  function clipUrl(lang, key) { return new URL(clipPath(lang, key), document.baseURI).href; }

  function setBusy(value) {
    busy = value;
    playBtn.classList.toggle('is-busy', value);
    renderPlayButton();
  }
  function setPlaying(value) {
    playing = value;
    renderPlayButton();
  }
  function renderPlayButton() {
    var use = playBtn.querySelector('.play-ic use');
    var label = playBtn.querySelector('.play-label');
    if (busy) {
      use.setAttribute('href', '#i-repeat');
      label.textContent = window.innerWidth < 360 ? 'بيجهّز…' : 'بيجهّز الصوت…';
    } else if (playing) {
      use.setAttribute('href', '#i-pause');
      label.textContent = 'وقف';
    } else {
      use.setAttribute('href', '#i-play');
      label.textContent = window.innerWidth < 360 ? 'اسمع' : 'اسمع الجملة';
    }
    playSub.textContent = currentLang().adj;
    playBtn.setAttribute('aria-label', (playing ? 'وقف' : 'اسمع الجملة') + ' ' + currentLang().adj);
  }

  function stopPlayback() {
    playToken++;
    if (slowTimer) { clearTimeout(slowTimer); slowTimer = null; }
    slowActive = false;
    slowBtn.setAttribute('aria-pressed', 'false');
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch (e) { /* nothing loaded */ }
    setPlaying(false);
    setBusy(false);
  }

  var problemEl = null;
  function showProblem(message) {
    var card = cardWrap.querySelector('.card');
    if (!card) return;
    if (!problemEl) {
      problemEl = el('p', { class: 'problem', role: 'alert' });
      card.appendChild(problemEl);
    }
    problemEl.textContent = message;
    problemEl.hidden = false;
  }
  function hideProblem() {
    if (problemEl) problemEl.hidden = true;
  }

  var MSG_OFFLINE = 'الصوت ده مش محمّل على التليفون، والنت مش متاح دلوقتي. وصّل النت مرة واحدة واضغط «نزّل الصوت» من فوق، وبعد كده هيشتغل من غير نت.';
  var MSG_NOT_DOWNLOADED = 'الصوت ده لسه مش محمّل على التليفون، والنت مش راضي يحمّله. اضغط «نزّل الصوت» من فوق وانت على النت مرة واحدة، وبعدها هيشتغل من غير نت.';
  var MSG_GENERIC = 'الصوت مش بيشتغل دلوقتي. جرب تاني، أو نزّل الصوت من فوق عشان يشتغل من غير نت.';

  function audioFailure() {
    if (!navigator.onLine) { showProblem(MSG_OFFLINE); return; }
    var src = audio.getAttribute('src');
    var lookup = ('caches' in window)
      ? caches.open(AUDIO_CACHE).then(function (cache) { return cache.match(new URL(src, document.baseURI).href); }).then(function (hit) { return !!hit; }).catch(function () { return true; })
      : Promise.resolve(true);
    lookup.then(function (cached) {
      showProblem(cached ? MSG_GENERIC : MSG_NOT_DOWNLOADED);
    });
  }

  function startPlayback(slow) {
    var row = currentRow();
    var url = clipUrl(state.lang, row.key);
    stopPlayback();
    hideProblem();
    var token = ++playToken;
    slowActive = !!slow;
    slowRuns = 0;
    slowBtn.setAttribute('aria-pressed', slow ? 'true' : 'false');
    setBusy(true);
    audio.src = url;
    audio.playbackRate = slow ? 0.85 : 1;
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    var started = audio.play();
    if (started && started.catch) {
      started.catch(function () {
        if (token !== playToken) return;
        setBusy(false);
        setPlaying(false);
        audioFailure();
      });
    }
  }

  audio.addEventListener('playing', function () {
    setBusy(false);
    setPlaying(true);
  });
  audio.addEventListener('ended', function () {
    if (slowActive && slowRuns < 1) {
      slowRuns++;
      slowTimer = setTimeout(function () {
        slowTimer = null;
        try {
          audio.currentTime = 0;
          var again = audio.play();
          if (again && again.catch) again.catch(function () { setPlaying(false); });
        } catch (e) { setPlaying(false); }
      }, 600);
      return;
    }
    setPlaying(false);
    slowActive = false;
    slowBtn.setAttribute('aria-pressed', 'false');
  });
  audio.addEventListener('error', function () {
    if (!audio.getAttribute('src')) return;
    setBusy(false);
    setPlaying(false);
    audioFailure();
  });

  function warmClip() {
    if (!navigator.onLine) return;
    var url = clipUrl(state.lang, currentRow().key);
    fetch(url).catch(function () { /* the play button reports a real failure */ });
  }

  playBtn.addEventListener('click', function () {
    if (busy) { stopPlayback(); return; }
    if (playing) { stopPlayback(); return; }
    startPlayback(false);
  });
  slowBtn.addEventListener('click', function () {
    if (busy || playing) { stopPlayback(); return; }
    startPlayback(true);
  });
  prevBtn.addEventListener('click', function () { move(-1); });
  nextBtn.addEventListener('click', function () { move(1); });

  function move(delta) {
    var next = state.pos[state.section] + delta;
    if (next < 0 || next >= sectionRows().length) return;
    stopPlayback();
    setPos(state.section, next);
    renderCard(delta > 0 ? 'next' : 'prev');
    warmClip();
    revealCard();
  }

  function revealCard() {
    var box = cardWrap.getBoundingClientRect();
    if (box.top < 64 || box.top > window.innerHeight * 0.55) {
      cardWrap.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  /* ---------------------------------------------------------------- renders */

  function renderSections() {
    sectionsBar.innerHTML = '';
    SECTIONS.forEach(function (section) {
      var count = rowsBySection[section.id].length;
      var tab = el('button', {
        class: 'sectab',
        type: 'button',
        role: 'tab',
        'aria-selected': state.section === section.id ? 'true' : 'false',
        'aria-label': section.name + ' · ' + count + ' جملة',
        onclick: function () {
          if (state.section === section.id) return;
          stopPlayback();
          state.section = section.id;
          store.set('wrk.section.v1', section.id);
          renderSections();
          renderCard('switch');
          renderIndex();
          renderAudio();
          warmClip();
          revealCard();
        }
      }, [
        icon(section.icon),
        el('span', { class: 'sectab-label', text: section.short || section.name }),
        el('span', { class: 'sectab-count', text: String(count) })
      ]);
      sectionsBar.appendChild(tab);
    });
  }

  function renderLangs() {
    langsBar.innerHTML = '';
    LANGS.forEach(function (lang) {
      langsBar.appendChild(el('button', {
        class: 'lang',
        type: 'button',
        role: 'tab',
        'aria-selected': state.lang === lang.id ? 'true' : 'false',
        'aria-label': 'الجمل والصوت ' + lang.adj,
        text: lang.name,
        onclick: function () {
          if (state.lang === lang.id) return;
          stopPlayback();
          state.lang = lang.id;
          store.set('wrk.lang.v1', lang.id);
          renderLangs();
          renderCard('switch');
          warmClip();
        }
      }));
    });
    renderPlayButton();
  }

  function lessonTag(row) {
    if (row.section === 'jokes') return 'نكت';
    if (row.section === 'sales') return 'تسويق';
    return row.bonus ? 'إضافة' : 'درس ' + row.lesson;
  }

  function renderCard(direction) {
    var row = currentRow();
    var lang = currentLang();
    var section = currentSection();
    var foreign = rowText(row, lang.id);
    var pron = rowPron(row, lang.id);
    var note = rowNote(row, lang.id);
    var index = state.pos[state.section];
    var total = sectionRows().length;

    var meta = el('div', { class: 'card-meta' });
    meta.appendChild(el('span', { text: section.name }));
    meta.appendChild(el('span', { class: 'dot' }));
    meta.appendChild(el('span', { text: lessonTag(row) }));
    meta.appendChild(el('span', { class: 'dot' }));
    meta.appendChild(el('span', { text: row.date }));
    if (row.section === 'work' && row.title) {
      meta.appendChild(el('span', { class: 'dot' }));
      meta.appendChild(el('span', { text: row.title }));
    }

    var face = el('div', { class: 'face' });
    if (row.moment) {
      face.appendChild(el('p', { class: 'moment moment-' + row.moment, text: MOMENTS[row.moment] || '' }));
    }
    if (row.who) face.appendChild(el('p', { class: 'who', text: row.who }));
    face.appendChild(el('p', {
      class: 'sentence',
      lang: lang.id,
      dir: 'ltr',
      text: foreign
    }));
    if (pron) face.appendChild(el('p', { class: 'pron', text: pron }));
    if (row.ar) face.appendChild(el('p', { class: 'ar', text: row.ar }));

    var card = el('article', { class: 'card' + (direction ? ' card-enter' : ''), 'aria-live': 'polite' }, [meta, face]);
    if (note) card.appendChild(el('p', { class: 'note-inline', text: note }));

    var counter = el('span', {
      class: 'counter',
      text: row.of === total
        ? 'الجملة ' + (index + 1) + ' من ' + total
        : 'الجملة ' + row.pos + ' من ' + row.of + ' · ' + (index + 1) + ' من ' + total
    });
    var bar = el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(total), 'aria-valuenow': String(index + 1) }, [
      el('i', { style: 'width:' + Math.round(((index + 1) / total) * 100) + '%' })
    ]);
    card.appendChild(el('div', { class: 'card-foot' }, [bar, counter]));

    if (!navigator.onLine) {
      card.appendChild(el('p', { class: 'offline-pill', text: 'النت مش متاح — التطبيق شغال من اللي محمّل على التليفون.' }));
    }

    cardWrap.innerHTML = '';
    cardWrap.appendChild(card);
    problemEl = null;

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === total - 1;
    renderPlayButton();
  }

  function renderIndex() {
    indexList.innerHTML = '';
    SECTIONS.forEach(function (section) {
      var lessons = lessonsBySection[section.id];
      var list = el('ul', { class: 'lesson-list' });
      lessons.forEach(function (lesson) {
        var at = rowsBySection[section.id].findIndex(function (row) { return row.lesson === lesson.n; });
        var isHere = section.id === state.section && currentRow().lesson === lesson.n;
        list.appendChild(el('li', null, [
          el('button', {
            class: 'lesson',
            type: 'button',
            'aria-current': isHere ? 'true' : 'false',
            onclick: function () {
              stopPlayback();
              state.section = section.id;
              store.set('wrk.section.v1', section.id);
              setPos(section.id, at < 0 ? 0 : at);
              renderSections();
              renderCard('switch');
              renderIndex();
              renderAudio();
              warmClip();
              revealCard();
            }
          }, [
            el('span', { class: 'lesson-n', text: section.id === 'jokes' ? 'نكت' : section.id === 'sales' ? 'تسويق' : (lesson.bonus ? 'إضافة' : 'درس ' + lesson.n) }),
            el('span', { class: 'lesson-t', text: section.id === 'sales' ? section.about : lesson.title }),
            el('span', { class: 'lesson-c', text: lesson.items.length + ' جمل' })
          ])
        ]));
      });

      if (section.id === state.section) {
        indexList.appendChild(el('div', { class: 'sec-block' }, [
          el('div', { class: 'sec-head' }, [
            el('span', { class: 'sec-name', text: section.name }),
            el('span', { class: 'sec-count', text: rowsBySection[section.id].length + ' جملة · ' + lessons.length + ' درس' })
          ]),
          list
        ]));
      } else {
        var details = el('details', { class: 'sec-collapse' });
        details.appendChild(el('summary', null, [
          el('span', { text: section.name }),
          el('span', { class: 'sec-count', text: rowsBySection[section.id].length + ' جملة' })
        ]));
        details.appendChild(list);
        indexList.appendChild(details);
      }
    });
  }

  /* --------------------------------------------------------------- audio dl */

  var dlState = {};   // lang -> { cached, busy, done, total, bytes, error }

  function openAudioCache() {
    if (!('caches' in window)) return Promise.resolve(null);
    return caches.open(AUDIO_CACHE).catch(function () { return null; });
  }

  function countCached(cache, lang) {
    if (!cache) return Promise.resolve(0);
    return cache.keys().then(function (requests) {
      return requests.filter(function (request) {
        return request.url.indexOf('/audio/' + lang + '/') !== -1;
      }).length;
    }).catch(function () { return 0; });
  }

  function refreshAudioState() {
    openAudioCache().then(function (cache) {
      return Promise.all(LANGS.map(function (lang) {
        return countCached(cache, lang.id).then(function (count) {
          dlState[lang.id] = dlState[lang.id] || {};
          dlState[lang.id].cached = count;
          dlState[lang.id].total = CLIP_COUNT;
        });
      }));
    }).then(function () {
      renderAudio();
      renderStorageLine();
    });
  }

  function humanSize(bytes) {
    if (!bytes) return '0 ميجا';
    var mb = bytes / (1024 * 1024);
    return (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' ميجا';
  }

  var AUDIO_TOTALS = window.AUDIO_TOTALS || {};
  function langBytes(lang) {
    return AUDIO_TOTALS[lang] || 0;
  }

  function renderAudio() {
    dlList.innerHTML = '';
    LANGS.forEach(function (lang) {
      var info = dlState[lang.id] || { cached: 0, total: CLIP_COUNT };
      var busyRow = !!info.busy;
      var done = info.cached >= CLIP_COUNT;
      var bytes = langBytes(lang.id);

      var meta = busyRow
        ? 'بيحمّل ' + info.done + ' من ' + info.total + (info.bytes ? ' · ' + humanSize(info.bytes) : '')
        : done
          ? 'محمّل على التليفون · ' + CLIP_COUNT + ' مقطع · يشتغل من غير نت'
          : info.cached
            ? 'محمّل ' + info.cached + ' من ' + CLIP_COUNT + ' مقطع'
            : humanSize(bytes) + ' · ' + CLIP_COUNT + ' مقطع';

      var track = el('div', { class: 'dl-track' }, [
        el('i', { style: 'width:' + (busyRow ? Math.round((info.done / info.total) * 100) : 0) + '%' })
      ]);

      var action;
      if (busyRow) {
        action = el('button', { class: 'dl-btn', type: 'button', disabled: 'disabled', text: 'بيحمّل…' });
      } else if (done) {
        action = el('button', {
          class: 'dl-btn',
          type: 'button',
          onclick: function () { clearLang(lang.id); }
        }, [icon('i-trash'), el('span', { text: 'امسح' })]);
      } else {
        action = el('button', {
          class: 'dl-btn is-primary',
          type: 'button',
          onclick: function () { downloadLang(lang.id); }
        }, [icon('i-download'), el('span', { text: 'نزّل' })]);
      }

      dlList.appendChild(el('div', { class: 'dl' + (busyRow ? ' is-busy' : '') }, [
        el('div', { class: 'dl-main' }, [
          el('p', { class: 'dl-name', text: 'صوت ' + lang.the }),
          el('p', { class: 'dl-meta', text: meta }),
          track
        ]),
        action
      ]));
    });

    var all = LANGS.reduce(function (sum, lang) {
      return sum + ((dlState[lang.id] && dlState[lang.id].cached) || 0);
    }, 0);
    if (all < CLIP_COUNT * LANGS.length) {
      dlList.appendChild(el('div', { class: 'dl' }, [
        el('div', { class: 'dl-main' }, [
          el('p', { class: 'dl-name', text: 'كل اللغات مع بعض' }),
          el('p', { class: 'dl-meta', text: humanSize(LANGS.reduce(function (sum, l) { return sum + langBytes(l.id); }, 0)) + ' · ' + (CLIP_COUNT * LANGS.length) + ' مقطع' })
        ]),
        el('button', {
          class: 'dl-btn',
          type: 'button',
          onclick: function () {
            LANGS.reduce(function (chain, lang) {
              return chain.then(function () {
                var info = dlState[lang.id] || {};
                return info.cached >= CLIP_COUNT ? null : downloadLang(lang.id);
              });
            }, Promise.resolve());
          }
        }, [icon('i-download'), el('span', { text: 'نزّل الكل' })])
      ]));
    }
  }

  function renderStorageLine() {
    var line = $('storage-line');
    var cached = LANGS.reduce(function (sum, lang) { return sum + ((dlState[lang.id] && dlState[lang.id].cached) || 0); }, 0);
    var bytes = LANGS.reduce(function (sum, lang) {
      var info = dlState[lang.id] || {};
      return sum + Math.round(langBytes(lang.id) * (Math.min(info.cached || 0, CLIP_COUNT) / CLIP_COUNT));
    }, 0);
    var text = cached ? 'محمّل على التليفون: ' + cached + ' مقطع صوت · حوالي ' + humanSize(bytes) : 'لسه مفيش صوت محمّل. نزّل اللغة اللي بتستخدمها الأول.';
    line.textContent = text;
  }

  function downloadLang(lang) {
    var info = dlState[lang] = dlState[lang] || {};
    if (info.busy) return Promise.resolve();
    info.busy = true;
    info.done = 0;
    info.total = CLIP_COUNT;
    info.bytes = 0;
    renderAudio();

    return openAudioCache().then(function (cache) {
      if (!cache) throw new Error('no-cache');
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(function () {});
      }
      var urls = rows.map(function (row) { return clipUrl(lang, row.key); });
      var queue = urls.slice();
      var workers = [];
      for (var i = 0; i < 4; i++) {
        workers.push((function worker() {
          if (!queue.length) return Promise.resolve();
          var url = queue.shift();
          return cache.match(url).then(function (hit) {
            if (hit) return null;
            return fetch(url, { cache: 'no-store' }).then(function (response) {
              if (!response.ok) throw new Error('clip ' + response.status);
              return response.clone().arrayBuffer().then(function (buffer) {
                info.bytes += buffer.byteLength;
                return cache.put(url, response);
              });
            });
          }).then(function () {
            info.done++;
            if (info.done % 4 === 0 || info.done === info.total) renderAudio();
            return worker();
          });
        })());
      }
      return Promise.all(workers);
    }).then(function () {
      info.busy = false;
      info.cached = CLIP_COUNT;
      renderAudio();
      renderStorageLine();
      toast('صوت ' + LANGS.filter(function (l) { return l.id === lang; })[0].the + ' محمّل على التليفون. هيشتغل من غير نت.');
    }).catch(function () {
      info.busy = false;
      renderAudio();
      refreshAudioState();
      toast('التحميل وقف. اتأكد من النت وجرب تاني — اللي نزل خلاص فضل على التليفون.');
    });
  }

  function clearLang(lang) {
    openAudioCache().then(function (cache) {
      if (!cache) return null;
      return cache.keys().then(function (requests) {
        return Promise.all(requests.filter(function (request) {
          return request.url.indexOf('/audio/' + lang + '/') !== -1;
        }).map(function (request) { return cache.delete(request); }));
      });
    }).then(function () {
      dlState[lang] = { cached: 0, total: CLIP_COUNT };
      renderAudio();
      renderStorageLine();
      toast('اتمسح صوت ' + LANGS.filter(function (l) { return l.id === lang; })[0].the + '.');
    });
  }

  /* ----------------------------------------------------------------- search */

  var sheet = $('search-sheet');
  var searchInput = $('search-input');
  var searchResults = $('search-results');
  var searchHint = $('search-hint');

  function openSearch() {
    sheet.hidden = false;
    searchInput.value = state.query;
    syncClear();
    renderResults();
    setTimeout(function () { searchInput.focus(); }, 60);
  }
  function closeSearch() {
    sheet.hidden = true;
    state.query = '';
    searchInput.value = '';
    syncClear();
  }

  function foundLabel(count) {
    if (count === 0) return 'مفيش جملة';
    if (count === 1) return 'جملة واحدة';
    if (count === 2) return 'جملتين';
    if (count <= 10) return count + ' جمل';
    return count + ' جملة';
  }

  function hitsFor(query) {
    var words = plain(query).split(' ').filter(Boolean);
    if (!words.length) return null;
    return searched[state.lang].filter(function (entry) {
      return words.every(function (word) { return entry.hay.indexOf(word) !== -1; });
    }).map(function (entry) { return entry.row; });
  }

  function renderResults() {
    var query = searchInput.value;
    state.query = query;
    var hits = hitsFor(query);
    searchResults.innerHTML = '';

    if (!hits) {
      searchHint.textContent = 'البحث بيشوف الجملة والنطق العربي والمعنى واسم الدرس. بيشيل التشكيل والهمزات لوحده.';
      return;
    }

    searchHint.textContent = foundLabel(hits.length) + ' فيها «' + query.trim() + '» · بتبحث في ' + currentLang().the;

    if (!hits.length) {
      searchResults.appendChild(el('div', { class: 'empty', text: 'مفيش جملة ' + currentLang().name + ' فيها الكلمة دي. جرب كلمة أقصر، أو بدّل اللغة من تحت، أو اقفل البحث وارجع للدروس.' }));
      return;
    }

    hits.slice(0, RESULT_CAP).forEach(function (row) {
      var foreign = rowText(row, state.lang);
      var pron = rowPron(row, state.lang);
      var section = SECTIONS.filter(function (s) { return s.id === row.section; })[0];
      var meta = row.section === 'jokes'
        ? 'نكت وضحك · ' + (row.when || MOMENTS[row.moment] || '')
        : row.section === 'sales'
          ? 'التسويق والبيع · ' + row.date
          : section.name + ' · ' + lessonTag(row) + ' · ' + row.title;
      searchResults.appendChild(el('button', {
        class: 'hit',
        type: 'button',
        onclick: function () {
          stopPlayback();
          state.section = row.section;
          store.set('wrk.section.v1', row.section);
          var at = rowsBySection[row.section].findIndex(function (item) { return item.key === row.key; });
          setPos(row.section, at < 0 ? 0 : at);
          renderSections();
          renderCard('switch');
          renderIndex();
          renderAudio();
          warmClip();
          closeSearch();
          revealCard();
        }
      }, [
        el('span', { class: 'hit-s', text: foreign, dir: 'ltr', lang: state.lang }),
        pron ? el('span', { class: 'hit-p', text: pron }) : null,
        el('span', { class: 'hit-a', text: row.ar }),
        el('span', { class: 'hit-m', text: meta })
      ]));
    });

    if (hits.length > RESULT_CAP) {
      searchResults.appendChild(el('p', { class: 'panel-foot', text: 'فيه ' + (hits.length - RESULT_CAP) + ' نتيجة كمان، زوّد حرف في البحث عشان تضيّق.' }));
    }
  }

  $('btn-search').addEventListener('click', openSearch);
  var searchClear = $('search-clear');
  function syncClear() { searchClear.hidden = !searchInput.value; }
  searchInput.addEventListener('input', function () { syncClear(); renderResults(); });
  searchClear.addEventListener('click', function () {
    searchInput.value = '';
    syncClear();
    renderResults();
    searchInput.focus();
  });
  sheet.addEventListener('click', function (event) {
    if (event.target.getAttribute && event.target.getAttribute('data-close')) closeSearch();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !sheet.hidden) closeSearch();
  });

  /* ------------------------------------------------------------------ misc */

  var toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }

  $('btn-audio').addEventListener('click', function () {
    var panel = $('audio-panel');
    panel.hidden = false;
    panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    refreshAudioState();
  });

  var installEvent = null;
  var installBtn = $('btn-install');
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    installEvent = event;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', function () {
    if (!installEvent) return;
    installEvent.prompt();
    installEvent.userChoice.then(function (choice) {
      if (choice && choice.outcome === 'accepted') installBtn.hidden = true;
      installEvent = null;
    });
  });
  window.addEventListener('appinstalled', function () {
    installBtn.hidden = true;
    toast('التطبيق اتحط على الشاشة الرئيسية.');
  });

  function renderOffline() {
    document.body.classList.toggle('is-offline', !navigator.onLine);
    renderCard(null);
  }
  window.addEventListener('online', function () {
    document.body.classList.remove('is-offline');
    renderCard(null);
    refreshAudioState();
  });
  window.addEventListener('offline', renderOffline);
  window.addEventListener('resize', function () { renderPlayButton(); });

  /* ------------------------------------------------------------- bootstrap */

  function init() {
    $('intro-fact').textContent = CLIP_COUNT + ' جملة في تلات خوان و' + LANGS.length + ' لغات';
    renderSections();
    renderLangs();
    renderCard(null);
    renderIndex();
    renderAudio();
    refreshAudioState();
    warmClip();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* offline still works from the last visit */ });
      });
    }
  }

  init();
})();
