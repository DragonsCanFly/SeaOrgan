// עוגב הים: גובה הגלים מנגן על 35 צינורות, בהשראת עוגב הים בזדאר
// קלט: גובה, מחזור וכיוון הגלים (נתונים) + רגע השבירה (מצלמה חיה, לא חובה) -> מודל של פני הים -> מים שעולים דוחפים אוויר -> צליל וצורה

// ---------- פרמטרים לשחק איתם ----------
const IL = 'https://beachcam.co.il/', PT = 'https://beachcam.meo.pt/livecams/';
const PLACES = {              // קו רוחב, קו אורך (בים, מול החוף), הכיוון שאליו החוף פונה במעלות, ומצלמה
  'תל אביב, הילטון': [32.1, 34.7, 285, IL + 'yamit.html'],
  'תל אביב, חוף אביב': [32.06, 34.7, 285, IL + 'dolfinarium.html'],
  'יפו, המערבי': [32.04, 34.69, 285, IL + 'yafo.html'],
  'הרצליה, צופי הים': [32.17, 34.75, 285, IL + 'zvulun.html'],
  'הרצליה, מרינה צפון': [32.17, 34.75, 285, IL + 'marina.html'],
  'הרצליה, הדרומי': [32.15, 34.74, 285, IL + 'dromi2.html'],
  'ראשון לציון': [31.98, 34.68, 290, IL + 'rishon.html'],
  'נתניה, קונטיקי': [32.33, 34.8, 285, IL + 'kontiki.html'],
  'מעגן מיכאל': [32.55, 34.86, 280, IL + 'maagan.html'],
  'חיפה, מרידיאן': [32.81, 34.9, 280, IL + 'meridian.html'],
  'חיפה, בת גלים': [32.87, 34.94, 330, IL + 'batgalim.html'],
  'חיפה, קזינו': [32.87, 34.94, 330, IL + 'backdoor.html'],
  'חיפה, הקריות': [32.86, 34.99, 285, IL + 'krayot.html'],
  'פורטוגל, אריסיירה': [38.99, -9.46, 285, PT + 'ribeira-dilhas-estatica/'],
  'פורטוגל, פנישה': [39.33, -9.41, 225, PT + 'peniche-supertubos/'],
  'פורטוגל, נזארה': [39.61, -9.13, 290, PT + 'praia-do-norte-canhao-nazare/'],
  'פורטוגל, קרקאבלוש': [38.65, -9.34, 190, PT + 'carcavelos-norte-estatica/'],
  // הוואי וטהיטי. 'watch' = לצפייה בלבד: תנאי האתר אוסרים ניטור אוטומטי, ולכן העוגב מנגן שם לפי הנתונים
  'הוואי, Pipeline': [21.69, -158.08, 315, 'https://www.youtube.com/watch?v=Fp7l8XASb9Y', 'watch'],
  'הוואי, Sunset Beach': [21.7, -158.07, 320, 'https://www.youtube.com/watch?v=RPkLhX9jTfk'],
  'טהיטי, Teahupo’o': [-17.88, -149.28, 215, 'https://www.surfline.com/surf-report/teahupo-o/5842041f4e65fad6a7708dbf', 'watch'],
  'קליפורניה, Huntington Beach': [33.63, -118.03, 215, 'https://www.surfcityusa.com/things-to-do/surfing/live-surf-cam/'],
  'קרואטיה, זדאר': [44.1, 15.15, 250, ''],
  'חוף אחר': [null, null, 270, '']   // כל מצלמה שיש לך רשות להשתמש בה: את הגובה קובעים ביד
};
const inIsrael = p => PLACES[p][1] > 34 && PLACES[p][1] < 36;
const SWELL_DAY = '2026-11-05', HOUR_SECONDS = 4;   // יום הסוול: כל שעה נמשכת 4 שניות
// שבע תחנות, חמישה צינורות בכל אחת. האקורדים מתחלפים בין סול מז'ור לדו מז'ור עם סקסטה
const CHORDS = [[43, 50, 55, 59, 62], [48, 52, 55, 57, 60], [50, 55, 59, 62, 67], [52, 57, 60, 64, 67], [55, 59, 62, 67, 71], [57, 60, 64, 67, 72], [59, 62, 67, 71, 74]];
const BREATH = 0.5;           // כמה שומעים את האוויר בצינור
const ECHO = 0.75;            // הד של אבן ומים
const DRAMA = 1;              // הגזמה של גובה הגל בציור (הצליל משתמש בגובה האמיתי)
const PACK = 2.4;             // כמה צפופים הגלים בציור: 1 = מרחקים אמיתיים
const MESH = [380, 190];      // צפיפות הרשת הזוהרת. מחשב איטי: [240, 120]
const LINES = 60;             // כמה קווי רוחב יש בים
const DOTS = 0.22;            // כמה רואים את רשת הנקודות שמתחת לקווים. 0 = רק קווים
const EYE = 7;                // רגישות המצלמה: נמוך = גם אדווה קטנה מנגנת, גבוה = רק גל שנשבר
// ---------------------------------------

let sea = { h: 0.8, t: 6, dir: 0 }, want = { h: 0.8, t: 6, dir: 0 }, mode = 'idle', day = null, dayAt = 0, stamp = '', place = Object.keys(PLACES)[0];
const F = [0.72, 0.85, 0.95, 1.03, 1.13, 1.3, 1.55], Wt = [0.06, 0.16, 0.26, 0.22, 0.14, 0.1, 0.06];
let ph = [], ctx, master, wash, pipes = [], ui, link, B = {}, sH, sT, hand, note = '', noteUntil = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  randomSeed(7); ph = F.map(() => random(TWO_PI));
  CHORDS.forEach((c, s) => c.forEach((m, k) => pipes.push({ s, k, f: 440 * Math.pow(2, (m - 69) / 12), amp: 0, wob: random(TWO_PI) })));
  shelfInit(); verseInit(); infoInit();
  setInterval(() => { if (!B.shelf.elt.contains(document.activeElement)) placeMenu(); }, 30000);
  try { glowInit(); } catch (e) { console.error(e); G = null; }
}
// ---------- המדף: שורה אחת של זכוכית. מה שלא רלוונטי עכשיו מוסתר, והשאר בתפריט ״עוד״ ----------
let more, awake = 0;
const FONT = 'https://cdn.jsdelivr.net/npm/@fontsource-variable/google-sans@6.0.1/files/google-sans-';   // Google Sans, רישיון פתוח OFL
const ICON = { cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="6.5" width="12.6" height="11" rx="3.2"/><path d="M15.4 10.6l4.3-2.5a.9.9 0 0 1 1.4.8v6.2a.9.9 0 0 1-1.4.8l-4.3-2.5"/></svg>', more: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="2.6"/></svg>' };
function shelfInit() {
  const st = document.createElement('style'); st.textContent = `
    @font-face{font-family:'GSans';font-weight:400 700;font-display:swap;src:url(${FONT}hebrew-wght-normal.woff2) format('woff2');unicode-range:U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}
    @font-face{font-family:'GSans';font-weight:400 700;font-display:swap;src:url(${FONT}latin-wght-normal.woff2) format('woff2')}
    :root{--ink:#fff;--hair:rgba(255,255,255,.14);--lift:rgba(255,255,255,.16);--glass:linear-gradient(rgba(255,255,255,.11),rgba(255,255,255,.035)),rgba(13,26,36,.46);--blur:blur(30px) saturate(1.7);--edge:inset 0 .5px 0 rgba(255,255,255,.38),inset 0 0 0 .5px rgba(255,255,255,.12),0 14px 44px rgba(0,6,14,.3);--ease:cubic-bezier(.32,.72,0,1);--face:'GSans','Google Sans',system-ui,sans-serif}
    #ui{position:fixed;left:12px;right:12px;bottom:22px;z-index:3;display:flex;flex-direction:column;align-items:center;pointer-events:none;transition:opacity .9s,left .4s var(--ease);font:500 15px var(--face);color:var(--ink);direction:rtl;-webkit-font-smoothing:antialiased}
    #ui>*{pointer-events:auto}#ui.asleep{opacity:0}#ui.asleep:focus-within{opacity:1}#ui.asleep>*{pointer-events:none}
    #shelf{position:relative;z-index:0;display:flex;align-items:center;gap:4px;padding:6px;border-radius:28px;max-width:100%;box-sizing:border-box}
    #shelf:not(.start)::before,#places,#more,#hand,#info,#info-b span,#ui button.go{background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--edge)}
    #shelf:not(.start)::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:inherit}
    #shelf.start>:not(.go){display:none}#shelf:not(.start)>.go{display:none}
    #ui button,#ui a{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;height:40px;font:inherit;color:inherit;background:none;border:0;border-radius:20px;padding:0 15px;margin:0;cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .25s,transform .25s var(--ease)}
    #ui button:hover,#ui a:hover{background:rgba(255,255,255,.09)}#ui button:active,#ui a:active,#info-b:active span{transform:scale(.96)}
    #ui :focus-visible,#info-b:focus-visible span,#info :focus-visible{outline:2px solid rgba(255,255,255,.85);outline-offset:2px}#info-b:focus-visible{outline:none}
    #ui svg{display:block;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#ui a.icon,#ui button.icon{width:40px;padding:0;flex:none}
    #ui button.go{height:54px;padding:0 32px;border-radius:27px;font-size:18px}
    #ui .in{display:contents}#ui .grab{display:none}
    #ui button.place{display:block;max-width:280px;overflow:hidden;text-overflow:ellipsis;padding:0 16px}
    #ui button.place::after{content:'';display:inline-block;width:6px;height:6px;margin:0 10px 3px 2px;border:solid;border-width:0 1.6px 1.6px 0;transform:rotate(45deg);opacity:.6}
    #ui .modes{position:relative;display:flex;border-radius:20px;background:rgba(255,255,255,.075)}
    #ui .modes::before{content:'';position:absolute;top:2px;bottom:2px;left:0;width:var(--w,0);transform:translateX(var(--x,0));border-radius:18px;background:rgba(255,255,255,.2);box-shadow:inset 0 .5px 0 rgba(255,255,255,.4),0 2px 8px rgba(0,6,14,.18);transition:transform .45s var(--ease),width .45s var(--ease)}
    #ui .modes button{position:relative;background:none}
    #places,#more,#hand{position:absolute;bottom:calc(100% + 10px);z-index:1;border-radius:26px;padding:6px;animation:rise .35s var(--ease)}@keyframes rise{from{opacity:0;transform:translateY(8px) scale(.985)}}
    #more{left:0;display:flex;flex-direction:column;min-width:170px}#ui #more button{justify-content:flex-start}
    #places{right:0;display:flex;align-items:stretch}
    #places .regions,#places .beaches{display:flex;flex-direction:column;gap:1px;max-height:min(460px,62vh);overflow-y:auto;scrollbar-width:none}
    #places .regions{min-width:190px}#places .beaches{min-width:230px;margin-right:6px;padding-right:6px;border-right:.5px solid var(--hair)}
    #ui #places button{justify-content:space-between;gap:18px;flex:none;text-align:right}#places small{font-size:13px;font-weight:400;opacity:.72}#ui #places button.on{background:var(--lift)}
    #hand{left:0;right:0;width:max-content;margin:auto;display:flex;gap:26px;padding:8px 24px}#hand label{display:flex;gap:14px;align-items:center}#hand input{width:130px}
    #ui input[type=range],#info input[type=range]{-webkit-appearance:none;appearance:none;height:32px;margin:0;background:none;cursor:pointer}
    input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(var(--to,to left),#fff var(--p,50%),rgba(255,255,255,.24) var(--p,50%))}
    input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:linear-gradient(var(--to,to left),#fff var(--p,50%),rgba(255,255,255,.24) var(--p,50%))}
    input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-9px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,6,14,.4);transition:transform .2s var(--ease)}input[type=range]:active::-webkit-slider-thumb{transform:scale(1.12)}
    input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,6,14,.4)}
    body.covered #verse{opacity:0!important}canvas{touch-action:none}#ui [hidden]{display:none!important}
    @media(min-width:701px){#places:not(.open),#more:not(.open){display:none}}
    @media(max-width:700px){                     /* במסך צר: מדף צף שנגרר למעלה ולמטה */
      #ui{left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom))}
      #shelf:not(.start){display:block;width:100%;padding:0 10px 6px;border-radius:30px;overflow:hidden;transition:height .42s var(--ease);user-select:none;-webkit-user-select:none}
      #shelf.drag{transition:none!important}
      #shelf:not(.start) .head{display:flex;flex-wrap:wrap;align-items:center;touch-action:none}
      #ui button.grab{display:block;width:100%;height:20px;padding:0;background:none}#ui .grab::before{content:'';display:block;width:36px;height:5px;margin:0 auto;border-radius:3px;background:rgba(255,255,255,.42)}
      #ui button.place{flex:1;max-width:none;height:44px;text-align:right;font-size:17px;padding:0 10px}#ui button.place::after{display:none}#ui a.icon{width:44px;height:44px}
      #shelf:not(.start) .panel{display:block;overflow-y:auto;overscroll-behavior:contain;padding-top:8px;scrollbar-width:none;transition:opacity .2s}#shelf.low .panel{opacity:0}
      #ui .panel>.more{display:none}#ui .modes{border-radius:22px}#ui .modes::before{border-radius:20px}
      #ui .cams{display:flex;gap:6px;margin-bottom:8px}#ui .modes button,#ui .cams button{flex:1;height:44px;border-radius:22px;padding:0 8px}#ui .cams button{background:rgba(255,255,255,.1)}
      #hand,#places,#more{position:static;width:auto;background:none;box-shadow:none;border-radius:0;padding:0;animation:none;-webkit-backdrop-filter:none;backdrop-filter:none}
      #hand{flex-direction:column;gap:0;padding:8px 10px 0}#hand label{min-height:46px}#hand input{flex:1;width:auto}
      #places{flex-direction:column;margin-top:14px}
      #places .regions{flex-direction:row;gap:6px;min-width:0;max-height:none;overflow-x:auto;overflow-y:hidden}
      #ui #places .regions button{height:44px;border-radius:22px;padding:0 16px;gap:8px;background:rgba(255,255,255,.075)}#ui #places .regions button.on{background:rgba(255,255,255,.22)}
      #places .beaches{min-width:0;max-height:none;margin:8px 0 0;padding:0;border:0;overflow:visible}#ui #places .beaches button{height:46px;border-radius:23px;padding:0 12px}
      #more{flex-flow:row wrap;margin-top:10px;padding-top:8px;border-top:.5px solid var(--hair)}#ui #more button{height:44px;padding:0 12px}
    }
    @media(prefers-reduced-motion:reduce){#shelf,#ui .modes::before{transition:none!important}#places,#more,#hand{animation:none}}
    @media(prefers-reduced-transparency:reduce){:root{--glass:#10222e;--blur:none}}`;
  document.head.append(st);
  const box = (parent, id, cls) => { const d = createDiv(''); if (id) d.id(id); if (cls) d.addClass(cls); if (parent) d.parent(parent); return d; };
  ui = box(null, 'ui'); const shelf = B.shelf = box(ui, 'shelf', 'start'), head = B.head = box(shelf, '', 'head'), panel = B.panel = box(shelf, '', 'panel');
  head.addClass('in'); panel.addClass('in');
  const cams = box(panel, '', 'cams'), modes = box(panel, '', 'modes'); cams.addClass('in'); 
  hand = box(panel, 'hand'); places = box(panel, 'places'); more = box(panel, 'more'); B.regions = box(places, '', 'regions'); B.beaches = box(places, '', 'beaches');
  B.go = button('להקשיב לים', begin, shelf); B.go.addClass('go');
  B.grab = button('', () => setSheet(sheet === 'low' ? 'mid' : sheet === 'mid' ? 'high' : 'low'), head); B.grab.addClass('grab');
  B.place = button('', () => { if (narrow.matches) setSheet(sheet === 'low' ? 'mid' : 'low'); else { const o = !places.elt.classList.contains('open'); if (o) openRegion = region(place); popup(o ? places : null); placeMenu(); } }, head); B.place.addClass('place');
  link = createA('#', ICON.cam); link.parent(head); link.addClass('icon'); link.attribute('target', 'beachcam');
  link.elt.onclick = e => {                     // נפתח תמיד באותו חלון, ליד העוגב
    e.preventDefault(); window.open(link.elt.href, 'beachcam', 'popup,width=960,height=700,left=40,top=60');
    if (PLACES[place][4] === 'watch') { if (eye && eye.tab) camStop(); say('המצלמה הזו לצפייה בלבד. העוגב מנגן לפי נתוני הגלים של החוף'); return; }
    if (eye && eye.tab) say('כשהמצלמה החדשה מתנגנת, לחצי ״סימון הגלים״. אם התמונה לא התחלפה, לחצי ״חיבור״ שוב');
  };
  B.cam = button('חיבור', camTab, cams); B.pick = button('סימון הגלים', () => { picking = true; drag = null; setSheet('low'); }, cams); B.off = button('ניתוק', camStop, cams);
  B.cam.attribute('title', 'לחבר את המצלמה הפתוחה לעוגב'); B.pick.attribute('title', 'לבחור איפה הגלים נשברים');
  B.live = button('עכשיו', goLive, modes); B.day = button('5 בנובמבר', playDay, modes); B.hand = button('ידני', playHand, modes);
  B.more = button(ICON.more, () => popup(more.elt.classList.contains('open') ? null : more), panel); B.more.addClass('more'); B.more.addClass('icon'); B.more.attribute('aria-label', 'עוד'); B.more.attribute('title', 'עוד'); B.modes = modes;
  B.poem = button('שיר אחר', () => { verse.on = true; verseNew(); tidy(); }, more);
  B.verse = button('', () => { verse.on = !verse.on; verseNew(); tidy(); }, more);
  B.voice = button('', () => { verse.voice = !verse.voice; verseNew(); tidy(); }, more);
  B.mine = button('המצלמה שלי', camMine, canConnect ? more : cams); B.film = button('סרטון שלי', camFilm, more);   // בטלפון המצלמה שלך היא הדרך הראשית
  B.demo = button('גלים לדוגמה', camDemo, more);
  popup(null); sH = slider('גובה', 0.1, 6, 1.2); sT = slider('מחזור', 3, 16, 7);
  document.addEventListener('pointerdown', e => { if (![places, more, B.place, B.more].some(x => x.elt.contains(e.target))) popup(null); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const b = places.elt.classList.contains('open') ? B.place : more.elt.classList.contains('open') ? B.more : null; popup(null); if (b) b.elt.focus(); if (narrow.matches) setSheet('low'); });
  sheetDrag(); addEventListener('resize', thumb); document.fonts.addEventListener('loadingdone', thumb); document.addEventListener('input', e => { if (e.target.type === 'range') track(e.target); }); [sH, sT].forEach(x => track(x.elt));
  for (const ev of ['pointermove', 'pointerdown', 'keydown']) document.addEventListener(ev, () => { awake = performance.now(); });
  tidy();
}
// ---------- כפתור i: מה זה, איך זה עובד, ואיך לקרוא את מה שרואים ----------
let info, infoB, skyShift = 0;                  // skyShift = כמה שעות קדימה או אחורה מסתכלים בתצוגת היממה
const rgb = s => `rgb(${PITCH[s].join(',')})`;
const INFO = [
  ['מה זה', () => `<p>כלי נגינה שהים מנגן עליו. גובה הגלים, הקצב והכיוון שלהם מפעילים 35 צינורות, והמים מאירים כשנשמע צליל.</p>
    <p>ההשראה היא <b>עוגב הים בזדאר</b> שבקרואטיה, של האדריכל ניקולה באשיץ׳, 2005. שם הגלים דוחפים אוויר לתוך צינורות שמוסתרים בטיילת. כאן הצינורות דיגיטליים, והים מגיע מנתונים או ממצלמה.</p>`],
  ['איך גל נהיה צליל', () => `<p>המים עולים ודוחפים אוויר לצינור, והצינור מנגן. בשיא הגל ובירידה הוא משתתק. עלייה מהירה נשמעת חזקה יותר.</p>
    <p><b>המחזור</b>, הזמן בין גל לגל, קובע את הקצב. <b>הכיוון</b> קובע מאיזה צד הגל מתחיל.</p>`],
  ['איזה צינור מנגן', () => `<p>שתי שאלות בוחרות את הצינור:</p>
    <p><b>איפה הגל?</b> זו התחנה. יש שבע לאורך החוף, והגל פוגש אותן בזו אחר זו.</p>
    <p><b>כמה גבוה המים הגיעו?</b> זה הצינור בתוך התחנה. מים נמוכים מנגנים את הארוך והנמוך משמאל. ככל שהם עולים, הצליל מטפס אל הקצר והגבוה מימין.</p>
    <div class="pipes" dir="ltr" aria-hidden="true">${CHORDS.map((c, s) => `<div style="--c:${rgb(s)}"><span>${c.map((m, k) => `<i style="height:${54 - k * 7}px"></i>`).join('')}</span><small>${s + 1}</small></div>`).join('')}</div><p class="playing"></p>
    <p>ים של חצי מטר מגיע בערך לצינור השני או השלישי. ים של שני מטרים מגיע לרביעי ולחמישי.</p>
    <p>כל תחנה היא אקורד: סול ודו עם סקסטה, לסירוגין. לכן כל צירוף של גלים נשמע הרמוני.</p>`],
  ['מה רואים', () => `<dl><dt><i class="bar7" style="background:linear-gradient(to left,${[6, 5, 4, 3, 2, 1, 0].map(rgb).join(',')})"></i></dt><dd><b>צבע = גובה הצליל.</b> כחול עמוק משמאל הוא נמוך, לבן מימין הוא גבוה.</dd>
    <dt><i class="pipe"></i></dt><dd><b>קו דק באופק</b> הוא צינור. כשהוא מנגן הוא מאיר ורוטט.</dd>
    <dt><i class="flow"></i></dt><dd><b>אור שזורם במים</b> הוא צליל שכבר נשמע. הוא יוצא מהצינור ומגיע אלייך אחרי כחמש שניות.</dd>
    <dt><i class="rows"></i></dt><dd><b>קווי הרוחב</b> הם פני הים, לפי הגובה והמחזור.</dd>
    <dt><i class="spark"></i></dt><dd><b>ניצוצות</b> עפים ברגע שצינור מתחיל לנגן.</dd></dl>`],
  ['יום ולילה', () => `<p>השמיים והאור הולכים לפי <b>השמש האמיתית בחוף שבחרת</b>. האפליקציה מחשבת את גובה השמש מהמיקום ומהשעה שם, ולכן בהוואי יכול להיות לילה כשבתל אביב צהריים.</p>
    <dl><dt><i class="sun" style="background:#2f86a6"></i></dt><dd><b>יום:</b> שמיים כחולים, והמים בהירים יותר.</dd>
    <dt><i class="sun" style="background:#e0793f"></i></dt><dd><b>זריחה ושקיעה:</b> האופק והקצף מתחממים לכתום.</dd>
    <dt><i class="sun" style="background:#050d18;border:1px solid #6d8ea3"></i></dt><dd><b>לילה:</b> כמעט שחור, עם כוכבים. הזוהר של הצלילים הוא האור העיקרי.</dd></dl>
    <label class="day"><span>לראות את כל היממה</span><input type="range" min="-12" max="12" step="0.1" value="0" dir="ltr"></label><p class="now" aria-live="off"></p>
    <p>היום והלילה משנים את המראה ולא את הצליל. כשמצלמת החוף חשוכה, היא לא רואה גלים, ואז אפשר לעבור לחוף שיש בו אור.</p>`],
  ['נתונים ומצלמה', () => `<p><b>עכשיו:</b> גובה, מחזור וכיוון הגלים בשעה הזו, ממודל הים של Open-Meteo. הם מתעדכנים כל ${REFRESH_MIN} דקות. זה חישוב של מצב הים, ולא מדידה של כל גל.</p>
    <p><b>עם מצלמה:</b> התמונה מתחלקת לשבע רצועות, אחת לכל תחנה. קצף לבן שמופיע ברצועה מנגן את הצינורות שלה. המצלמה קובעת מתי ואיפה, והנתונים קובעים כמה גבוה.</p>
    <p><b>5 בנובמבר:</b> יום אחד של ים, 24 שעות בכדקה וחצי. <b>ידני:</b> את קובעת את הגובה והמחזור.</p>
    <p>התמונה מהמצלמה נשארת במכשיר שלך. היא לא נשמרת ולא נשלחת.</p>`],
  ['השירה', () => `<p>שירי ים באנגלית, שנבחרים באקראי לפי האזור של החוף: משוררים מפורטוגל כשאת בפורטוגל, מזמורים מהוואי כשאת בהוואי. כל צליל חדש חושף עוד מילה, כך שגם קצב הקריאה מגיע מהים.</p>`],
  ['אינדקס מונחים', () => `<dl class="words">${[['אזור', 'מקום בעולם. מתחתיו החופים והמצלמות שלו.'], ['גובה', 'המרחק מהשקע לפסגה, במטרים. ממוצע הגלים הגבוהים, לא גל אחד.'], ['חיבור', 'שיתוף הכרטיסייה של מצלמת החוף עם העוגב.'], ['לצפייה בלבד', 'מצלמה שתנאי האתר שלה לא מאפשרים לחבר. העוגב מנגן שם לפי הנתונים.'], ['מחזור', 'כמה שניות עוברות בין פסגה לפסגה.'], ['סוול', 'גלים שנוצרו בסערה רחוקה והגיעו לחוף.'], ['סימון הגלים', 'המלבן שבו העוגב מחפש קצף.'], ['תחנה', 'חמישה צינורות שמנגנים אקורד אחד.']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`]
];
function infoInit() {
  const st = document.createElement('style'); st.textContent = `
    #info-b{position:fixed;top:14px;left:14px;z-index:4;width:44px;height:44px;padding:0;background:none;border:0;cursor:pointer;transition:opacity .9s}#info-b.asleep{opacity:0;pointer-events:none}#info-b.asleep:focus-visible{opacity:1}
    #info-b span{display:grid;place-items:center;width:34px;height:34px;margin:auto;border-radius:50%;color:#fff;font:500 16px/1 var(--face);transition:transform .25s var(--ease)}
    #info{position:fixed;top:14px;left:14px;bottom:14px;z-index:6;width:min(400px,calc(100vw - 28px));box-sizing:border-box;display:flex;flex-direction:column;direction:rtl;text-align:right;color:#fff;font:400 16px/1.6 var(--face);-webkit-font-smoothing:antialiased;--glass:linear-gradient(rgba(255,255,255,.09),rgba(255,255,255,.03)),rgba(12,24,34,.62);border-radius:32px;overflow:hidden;animation:slide .45s var(--ease)}@keyframes slide{from{opacity:0;transform:translateX(-16px)}}
    #info[hidden]{display:none}#info header{display:flex;align-items:center;justify-content:space-between;padding:14px 24px 8px 14px}#info h2{margin:0;font-size:22px;font-weight:600}
    #info button{font:500 14px var(--face);color:inherit;background:none;border:0;cursor:pointer;transition:background .25s}#info .x{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.1)}#info .x:hover{background:var(--lift)}#info .x svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
    #info nav{display:flex;gap:4px;padding:2px 20px 12px;overflow-x:auto;scrollbar-width:none;flex:none;-webkit-mask:linear-gradient(to right,transparent,#000 28px);mask:linear-gradient(to right,transparent,#000 28px)}#info nav button{flex:none;height:40px;padding:0 14px;border-radius:20px}#info nav button:hover{background:rgba(255,255,255,.08)}#info nav button.on{background:var(--lift)}
    #info .body{overflow-y:auto;overscroll-behavior:contain;padding:0 24px 32px;scrollbar-width:none;outline-offset:-3px}
    #info h3{margin:26px 0 6px;font-size:18px;font-weight:600}#info h3:first-child{margin-top:8px}#info p{margin:0 0 10px}#info .body p,#info li,#info dd{color:rgba(255,255,255,.84)}#info b{font-weight:600;color:#fff}#info ol{margin:0 0 10px;padding:0 20px 0 0}#info li{margin-bottom:6px}
    #info dl{display:grid;grid-template-columns:44px 1fr;gap:10px 14px;margin:0 0 10px;align-items:start}#info dd{margin:0}#info dt{padding-top:4px}#info dl.words{grid-template-columns:auto 1fr}#info .words dt{padding:0;font-weight:600}
    #info dt i{display:block;width:40px;height:18px;border-radius:9px}#info dt .sun{width:20px;height:20px;border-radius:50%;margin:auto;box-sizing:border-box}
    #info dt .pipe{width:3px;height:24px;margin:auto;background:#6eecfa;box-shadow:0 0 10px 2px rgba(58,218,255,.8)}#info dt .flow{height:26px;background:radial-gradient(ellipse 22% 60% at 50% 50%,#c8f8ff,rgba(36,184,255,.55) 45%,transparent)}
    #info dt .rows{border-radius:0;background:repeating-linear-gradient(#7fc4d0 0 1px,transparent 1px 6px)}#info dt .spark{border-radius:0;background:radial-gradient(circle at 25% 60%,#6eecfa 0 2px,transparent 2.5px),radial-gradient(circle at 60% 25%,#ffaa5a 0 1.8px,transparent 2.3px),radial-gradient(circle at 80% 75%,#a8f6fa 0 1.5px,transparent 2px)}
    #info .pipes{display:flex;justify-content:space-between;margin:16px 0 8px}#info .pipes div{text-align:center}#info .pipes span{display:flex;gap:4px;align-items:flex-end;height:56px}
    #info .pipes i{width:3px;border-radius:2px;background:var(--c);opacity:calc(.26 + .74*var(--a,0));box-shadow:0 0 calc(12px*var(--a,0)) calc(2px*var(--a,0)) var(--c)}#info .pipes small{display:block;margin-top:5px;font-size:13px;color:rgba(255,255,255,.72)}#info .body p.playing{color:#fff;font-weight:500;min-height:1.6em}
    #info .day{display:block;margin-top:16px}#info .day span{display:block;font-weight:600}#info .day input{width:100%;height:40px;--to:to right}#info p.now{color:#fff;font-weight:500}
    @media(min-width:1000px){body.informed #ui{left:428px}}
    @media(max-width:700px){#info-b{left:2px;top:6px}#info{top:auto;left:8px;right:8px;bottom:8px;width:auto;height:62vh;border-radius:30px}#info nav button{height:44px;font-size:15px}}
    @media(prefers-reduced-motion:reduce){#info{animation:none}}`;
  document.head.append(st);
  infoB = document.createElement('button'); infoB.id = 'info-b'; infoB.type = 'button'; infoB.innerHTML = '<span>i</span>'; infoB.setAttribute('aria-label', 'איך זה עובד'); infoB.setAttribute('aria-expanded', 'false'); infoB.title = 'איך זה עובד';
  info = document.createElement('section'); info.id = 'info'; info.hidden = true; info.setAttribute('role', 'dialog'); info.setAttribute('aria-label', 'איך עוגב הים עובד');
  info.innerHTML = `<header><h2>עוגב הים</h2><button type="button" class="x" aria-label="לסגור"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></header><nav aria-label="אינדקס">${INFO.map(([t], i) => `<button type="button" data-i="${i}">${t}</button>`).join('')}</nav><div class="body" tabindex="0">${INFO.map(([t, f], i) => `<h3 data-h="${i}">${t}</h3>${f()}`).join('')}</div>`;
  document.body.append(infoB, info);
  const body = info.querySelector('.body'), nav = info.querySelector('nav'), heads = [...info.querySelectorAll('h3')], topOf = h => h.offsetTop - body.offsetTop, r = info.querySelector('.day input');
  let goal = -1;
  const mark = i => nav.querySelectorAll('button').forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-current', n === i); if (n === i) nav.scrollLeft = b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2; });
  nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; goal = +b.dataset.i; body.scrollTop = topOf(heads[goal]) - 8; mark(goal); };
  body.addEventListener('scroll', () => { if (goal >= 0) { goal = -1; return; } let k = 0; heads.forEach((h, i) => { if (topOf(h) <= body.scrollTop + 60) k = i; }); if (body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 2) k = heads.length - 1; mark(k); });
  r.oninput = () => { skyShift = +r.value; infoNow(); };
  infoB.onclick = () => infoOpen(info.hidden); info.querySelector('.x').onclick = () => infoOpen(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !info.hidden) infoOpen(false); }); setInterval(infoNow, 1000); mark(0);
}
function infoOpen(on) {
  info.hidden = !on; infoB.hidden = on; document.body.classList.toggle('informed', on); infoB.setAttribute('aria-expanded', on); awake = performance.now();
  if (on) { popup(null); setSheet('low'); infoNow(); info.querySelector('.x').focus(); } else { skyShift = 0; info.querySelector('.day input').value = 0; track(info.querySelector('.day input')); infoB.focus({ preventScroll: true }); }
}
let pipeAt = 0;
function infoPipes() {                           // התרשים החי: אותם 35 צינורות, באותה עוצמה שבה הם מנגנים עכשיו
  if (info.hidden) return; const bars = info.querySelectorAll('.pipes i'); let top = pipes[0];
  pipes.forEach((p, i) => { bars[i].style.setProperty('--a', Math.min(1, p.amp * 1.3).toFixed(2)); if (p.amp > top.amp) top = p; });
  if (millis() - pipeAt < 450) return; pipeAt = millis();                       // הטקסט מתחלף לאט, כדי שאפשר יהיה לקרוא
  info.querySelector('.playing').textContent = mode === 'idle' ? 'לחצי ״להקשיב לים״ כדי לראות את זה חי.' : top.amp > 0.15 ? `עכשיו: תחנה ${top.s + 1}, צינור ${top.k + 1}` : 'עכשיו: המים יורדים, שקט';
}
function infoNow() {                             // השורה החיה: מה השמש עושה עכשיו בחוף שנבחר
  if (info.hidden) return; const t = Date.now() + skyShift * 36e5, s = placeSun(place, t), where = PLACES[place][0] === null ? 'תל אביב' : place;
  info.querySelector('.now').textContent = `${where}, ${placeClock(place, t)}${skyShift ? '' : ', עכשיו'}: השמש ${Math.abs(Math.round(s))}° ${s >= 0 ? 'מעל' : 'מתחת ל'}${s >= 0 ? ' ה' : ''}אופק. ${dayWord(s)}.`;
}
// ---------- בחירת מצלמה: קודם אזור בעולם, ואז החופים שלו ----------
const REGIONS = { israel: 'ישראל', portugal: 'פורטוגל', hawaii: 'הוואי', tahiti: 'טהיטי', california: 'קליפורניה', adriatic: 'קרואטיה', anywhere: 'חוף אחר' };
const canConnect = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);   // דפדפנים בטלפון לא מאפשרים לשתף לשונית
let places, openRegion = 'israel';
function popup(which) { for (const [m, b] of [[places, B.place], [more, B.more]]) { m.elt.classList.toggle('open', m === which); b.attribute('aria-expanded', m === which); } }
function row(parent, label, tag, on, go) {
  const b = document.createElement('button'), n = document.createElement('span'), t = document.createElement('small'); b.type = 'button'; n.textContent = label; t.textContent = tag; b.append(n, t); b.classList.toggle('on', on); b.onclick = go; parent.elt.append(b); return b;
}
function placeMenu() {
  const x = B.regions.elt.scrollLeft; B.regions.html(''); B.beaches.html('');
  for (const r in REGIONS) { const p = Object.keys(PLACES).find(k => region(k) === r); if (!p) continue;
    row(B.regions, REGIONS[r], r === 'anywhere' ? '' : placeClock(p, Date.now()) + (placeSun(p, Date.now()) > 0 ? ' · אור' : ' · חשוך'), r === openRegion, () => { openRegion = r; placeMenu(); const b = B.regions.elt.querySelector('.on'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }).setAttribute('aria-expanded', r === openRegion); }
  B.regions.elt.scrollLeft = x;
  for (const p in PLACES) if (region(p) === openRegion) { const [la, , , url, kind] = PLACES[p];
    row(B.beaches, p.replace(REGIONS[openRegion] + ', ', ''), la === null ? 'גובה ביד' : !url ? 'בלי מצלמה' : kind === 'watch' ? 'לצפייה בלבד' : '', p === place, () => pickPlace(p)).setAttribute('aria-pressed', p === place); }
}
function pickPlace(p) {
  const wasDay = mode === 'day'; place = p; popup(null); setSheet('low'); B.place.elt.focus({ preventScroll: true }); tidy(); verseNew(2500);
  if (eye && eye.tab) say('עכשיו פתחי את המצלמה החדשה בקישור'); if (wasDay && inIsrael(place)) playDay(); else goLive();
}
// ---------- במסך צר: מדף צף בשלושה גבהים (low, mid, high) שנגרר באצבע ----------
const narrow = matchMedia('(max-width:700px)'); let sheet = 'low';
function sheetHeights() { const low = B.head.elt.offsetHeight + 8, top = innerHeight - 96; return { low, mid: Math.max(low, Math.min(top, innerHeight * 0.46)), high: Math.max(low, top) }; }
function setSheet(to) {
  const e = B.shelf.elt, on = narrow.matches && !e.classList.contains('start'); sheet = to; e.classList.remove('drag');
  if (!on) { document.body.classList.remove('covered'); e.style.height = ''; B.panel.elt.style.height = ''; B.panel.elt.inert = false; e.classList.remove('low'); return; }
  const H = sheetHeights(); e.style.height = H[to] + 'px'; B.panel.elt.style.height = Math.max(0, H[to === 'low' ? 'mid' : to] - H.low) + 'px';
  document.body.classList.toggle('covered', to === 'high'); B.panel.elt.inert = to === 'low'; e.classList.toggle('low', to === 'low'); if (to === 'low') B.panel.elt.scrollTop = 0;
  B.grab.attribute('aria-label', to === 'high' ? 'לצמצם את המדף' : 'להגביה את המדף'); B.grab.attribute('aria-expanded', to !== 'low'); B.place.attribute('aria-expanded', to !== 'low');
}
function sheetDrag() {
  const e = B.shelf.elt; let d = null, swallow = 0;
  const start = (x, y, t) => { d = narrow.matches && !e.classList.contains('start') && t.tagName !== 'INPUT' ? { x, y, h: e.offsetHeight, on: false, inPanel: B.panel.elt.contains(t), py: y, pt: performance.now(), v: 0 } : null; };
  const move = (x, y, ev) => {
    if (!d) return; const dx = x - d.x, dy = y - d.y;
    if (!d.on) { if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dx) > Math.abs(dy) || d.inPanel && sheet === 'high' && (dy < 0 || B.panel.elt.scrollTop > 0)) { d = null; return; }   // גלילה לצד, או גלילת הרשימה
      d.on = true; e.classList.add('drag'); e.classList.remove('low'); B.panel.elt.style.height = sheetHeights().high - sheetHeights().low + 'px'; }
    if (ev.cancelable) ev.preventDefault(); const H = sheetHeights(), now = performance.now(); awake = now;
    d.v = lerp(d.v, (y - d.py) / Math.max(1, now - d.pt), 0.5); d.py = y; d.pt = now; e.style.height = constrain(d.h - dy, H.low, H.high) + 'px';
  };
  const end = () => {
    if (!d || !d.on) { d = null; return; } const H = sheetHeights(), names = ['low', 'mid', 'high'], h = e.offsetHeight, v = performance.now() - d.pt > 90 ? 0 : d.v; d = null; swallow = performance.now();
    let to = names.reduce((a, b) => Math.abs(H[b] - h) < Math.abs(H[a] - h) ? b : a);
    if (Math.abs(v) > 0.45) to = v < 0 ? names.find(n => H[n] > h + 1) || 'high' : [...names].reverse().find(n => H[n] < h - 1) || 'low';   // הנפה מהירה עוברת לגובה הבא
    setSheet(to);
  };
  e.addEventListener('touchstart', ev => { if (ev.touches.length === 1) start(ev.touches[0].clientX, ev.touches[0].clientY, ev.target); }, { passive: true });
  e.addEventListener('touchmove', ev => move(ev.touches[0].clientX, ev.touches[0].clientY, ev), { passive: false });
  e.addEventListener('touchend', end); e.addEventListener('touchcancel', end);
  B.head.elt.addEventListener('mousedown', ev => start(ev.clientX, ev.clientY, ev.target)); addEventListener('mousemove', ev => { if (d && !ev.buttons) end(); else move(ev.clientX, ev.clientY, ev); }); addEventListener('mouseup', end);
  e.addEventListener('click', ev => { if (performance.now() - swallow < 80) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  narrow.addEventListener('change', () => { popup(null); setSheet('low'); }); addEventListener('resize', () => setSheet(sheet));
}
function tidy() {                               // מה מוצג עכשיו על המדף
  B.place.html(place); placeMenu(); const [, , , url, kind] = PLACES[place]; link.elt.hidden = !url; if (url) link.elt.href = url; link.elt.setAttribute('aria-label', 'לפתוח את המצלמה: ' + place); link.elt.title = 'לפתוח את המצלמה';
  B.cam.elt.hidden = !canConnect || !!eye && !eye.tab || kind === 'watch' && !(eye && eye.tab); B.pick.elt.hidden = B.off.elt.hidden = !eye; hand.elt.hidden = mode !== 'hand';
  for (const [b, m] of [[B.live, 'live'], [B.day, 'day'], [B.hand, 'hand']]) { b.elt.classList.toggle('now', mode === m); b.attribute('aria-pressed', mode === m); }
  thumb();
  B.demo.elt.hidden = B.mine.elt.hidden = B.film.elt.hidden = !!eye; B.verse.html(verse.on ? 'להסתיר שירה' : 'להציג שירה'); B.voice.html(verse.voice ? 'בלי הקראה' : 'הקראה בקול');
}
function thumb() {                               // הבועה שמחליקה אל המצב הפעיל
  const b = { live: B.live, day: B.day, hand: B.hand }[mode], m = B.modes.elt; if (!b) return;
  m.style.setProperty('--x', b.elt.offsetLeft + 2 + 'px'); m.style.setProperty('--w', b.elt.offsetWidth - 4 + 'px');
}
const track = r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');
function shelfRest() {                          // אחרי כמה שניות בלי תזוזה המדף נעלם, ונשאר רק הים
  const busy = mode === 'idle' || mode === 'hand' || picking || !info.hidden || document.querySelector('#ui .open') || narrow.matches && sheet !== 'low';
  ui.elt.classList.toggle('asleep', !busy && performance.now() - awake > 5000);
  infoB.classList.toggle('asleep', ui.elt.classList.contains('asleep'));
  document.body.style.cursor = ui.elt.classList.contains('asleep') ? 'none' : '';
}
function button(l, fn, parent) { const b = createButton(l); b.parent(parent || ui); b.elt.onclick = fn; return b; }
function slider(l, a, b, v) { const w = createElement('label', l + ' '); w.parent(hand); const s = createSlider(a, b, v, 0.1); s.parent(w); return s; }
function say(t) { note = t; noteUntil = millis() + 7000; }

// ---------- שירה: הים מקריא. כל גל שמנגן חושף מילה ----------
// כל הטקסטים פורסמו לפני 1929 או תורגמו לעבודה הזו מהמקור הישן. בכל שיר: משורר, מקור, ודפים של שורות
const POEMS = {
  israel: [
    ['Judah Halevi', 'At Sea, c. 1140 · English made for this piece', [['Has the flood come,', 'and laid the world waste?', 'No dry land is to be seen.'], ['No man, no beast, no bird.', 'Has all of it ended?'], ['I look to every side', 'and there is nothing', 'but water, and sky, and ark.']]],
    ['Psalm 93', 'King James Bible, 1611', [['The floods have lifted up, O Lord,', 'the floods have lifted up their voice;', 'the floods lift up their waves.'], ['The Lord on high is mightier', 'than the noise of many waters,', 'yea, than the mighty waves of the sea.']]],
    ['Ecclesiastes 1:7', 'King James Bible, 1611', [['All the rivers run into the sea;', 'yet the sea is not full;'], ['unto the place from whence the rivers come,', 'thither they return again.']]],
    ['Psalm 107', 'King James Bible, 1611', [['They that go down to the sea in ships,', 'that do business in great waters;'], ['These see the works of the Lord,', 'and his wonders in the deep.']]]
  ],
  portugal: [
    ['Fernando Pessoa', 'Mar Português, 1922 · English made for this piece', [['O salt sea, how much of your salt', 'is tears of Portugal!'], ['That we might cross you,', 'how many mothers wept,', 'how many sons prayed in vain!']]],
    ['Fernando Pessoa', 'Mar Português, 1922 · English made for this piece', [['Was it worth it?', 'All is worth it', 'if the soul is not small.'], ['God gave the sea its peril and its abyss,', 'but in the sea', 'He mirrored the sky.']]],
    ['Luís de Camões', 'The Lusiads, 1572 · English made for this piece', [['Now they were sailing the wide Ocean,', 'parting the restless waves;'], ['the winds were breathing softly,', 'filling the hollow sails.']]]
  ],
  hawaii: [
    ['Name-chant of Naihe', 'Hawaiian surf chant · tr. N. B. Emerson, 1909', [['The huge roller,', 'roller that surges from Kona,', 'Makes loin cloth fit for a lord;'], ['Far reaching swell,', 'my malo streams in the wind.']]],
    ['Name-chant of Naihe', 'Hawaiian surf chant · tr. N. B. Emerson, 1909', [['It mounts the swell', 'that rolls from Tahiti,', 'From Wakea’s age on rolling.'], ['The roller plumes', 'and ruffles its crest.']]],
    ['The Kumulipo', 'tr. Queen Liliʻuokalani, 1897', [['At the time that turned the heat of the earth,', 'At the time when the heavens turned and changed,'], ['At the time when the light of the sun was subdued', 'To cause light to break forth.']]]
  ],
  tahiti: [
    ['Robert Louis Stevenson', 'The Song of Rahéro: A Legend of Tahiti, 1890', [['It fell in the days of old,', 'as the men of Taiárapu tell,'], ['A youth went forth to the fishing,', 'and fortune favoured him well.']]],
    ['Robert Louis Stevenson', 'The Song of Rahéro: A Legend of Tahiti, 1890', [['And never the name of a place,', 'but lo! a song in its praise:'], ['Ancient and unforgotten,', 'songs of the earlier days.']]]
  ],
  california: [
    ['Walt Whitman', 'Facing West from California’s Shores, 1860', [['Facing west, from California’s shores,', 'Inquiring, tireless,', 'seeking what is yet unfound,'], ['I, a child, very old, over waves,', 'towards the house of maternity,', 'the land of migrations, look afar.']]],
    ['Walt Whitman', 'As I Ebb’d with the Ocean of Life, 1860', [['As I ebb’d with the ocean of life,', 'As I wended the shores I know.']]]
  ],
  adriatic: [
    ['Lord Byron', 'Childe Harold’s Pilgrimage, 1818', [['Roll on, thou deep', 'and dark blue Ocean, roll!'], ['Ten thousand fleets', 'sweep over thee in vain;'], ['Man marks the earth with ruin,', 'his control', 'Stops with the shore.']]]
  ],
  anywhere: [
    ['Emily Dickinson', 'Exultation is the going, 1890', [['Exultation is the going', 'Of an inland soul to sea,'], ['Past the houses, past the headlands,', 'Into deep eternity!']]],
    ['Alfred, Lord Tennyson', 'Break, Break, Break, 1842', [['Break, break, break,', 'On thy cold gray stones, O Sea!'], ['And I would that my tongue could utter', 'The thoughts that arise in me.']]],
    ['Matthew Arnold', 'Dover Beach, 1867', [['Listen! you hear the grating roar', 'Of pebbles which the waves draw back, and fling,', 'At their return, up the high strand,'], ['Begin, and cease, and then again begin,', 'With tremulous cadence slow, and bring', 'The eternal note of sadness in.']]]
  ]
};
const ZONES = { israel: 'Asia/Jerusalem', portugal: 'Europe/Lisbon', hawaii: 'Pacific/Honolulu', tahiti: 'Pacific/Tahiti', california: 'America/Los_Angeles', adriatic: 'Europe/Zagreb', anywhere: undefined };
function region(p) { const [la, lo] = PLACES[p]; return la === null ? 'anywhere' : la < 0 ? 'tahiti' : lo > 34 ? 'israel' : lo > 13 ? 'adriatic' : lo > -12 ? 'portugal' : lo > -130 ? 'california' : 'hawaii'; }

let verse = { on: true, voice: false, state: 'wait', at: 0, page: 0, word: 0, words: [], poem: null, box: null, last: {}, next: 0 };
function verseInit() {
  const st = document.createElement('style'); st.textContent = `
    #verse{position:fixed;left:6vw;right:6vw;top:calc(3.5vh + 46px);z-index:2;pointer-events:none;text-align:center;direction:ltr;color:#fff;font-family:var(--face);-webkit-font-smoothing:antialiased;font-size:clamp(18px,1.75vw,30px);line-height:1.36;text-shadow:0 0 26px rgba(0,8,16,.95),0 0 8px rgba(0,8,16,.9);transition:opacity 1.6s}
    #verse .w{opacity:0;filter:blur(9px);display:inline-block;transform:translateY(.22em);transition:opacity 1.1s,filter 1.1s,transform 1.1s}
    #verse .w.on{opacity:1;filter:none;transform:none}
    #verse small{display:block;margin-top:.5em;font-size:max(13px,.55em);line-height:1.5;opacity:0;transition:opacity 1.6s}#verse small.on{opacity:.85}
    @media(prefers-reduced-motion:reduce){#verse .w{filter:none;transform:none;transition:opacity .3s}}`;
  document.head.append(st); verse.box = document.createElement('div'); verse.box.id = 'verse'; verse.box.lang = 'en'; document.body.append(verse.box);
}
function versePick() {                               // אקראי מתוך משוררי האזור, בלי לחזור על הקודם
  const r = region(place), all = POEMS[r]; let i; do i = Math.floor(Math.random() * all.length); while (all.length > 1 && i === verse.last[r]);
  verse.last[r] = i; verse.poem = all[i]; verse.page = 0; versePage();
}
function versePage() {
  const [who, src, pages] = verse.poem, last = verse.page === pages.length - 1; verse.box.textContent = ''; verse.words = [];
  pages[verse.page].forEach(line => { const d = document.createElement('div'); line.split(' ').forEach((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; if (i) d.append(' '); d.append(s); verse.words.push(s); }); verse.box.append(d); });
  const c = document.createElement('small'); c.textContent = who + ' · ' + src; verse.box.append(c); verse.credit = c;
  verse.box.style.opacity = 1; verse.word = 0; verse.state = 'read'; verse.at = millis(); if (verse.page) c.classList.add('on');
  if (verse.voice && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(pages[verse.page].join(' ')); u.lang = 'en-GB'; u.rate = 0.78; u.pitch = 0.9; const v = speechSynthesis.getVoices().find(v => /^en/.test(v.lang) && /natural|premium|enhanced|daniel|serena|samantha/i.test(v.name)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); }
}
function verseWord() {                               // נקרא כשצינור נדלק, או כשהים שותק יותר מדי זמן
  if (verse.state !== 'read' || millis() - verse.at < 230) return;
  verse.words[verse.word++].classList.add('on'); verse.at = millis();
  if (verse.word === verse.words.length) { verse.state = 'hold'; verse.credit.classList.add('on'); }
}
function verseTick() {
  if (!verse.on || mode === 'idle' || picking) { if (verse.box) verse.box.style.opacity = 0; return; }
  const wait = millis() - verse.at, more = verse.poem && verse.page < verse.poem[2].length - 1;
  if (verse.state === 'wait' && millis() > verse.next) versePick();
  else if (verse.state === 'read') { verse.box.style.opacity = 1; if (wait > (verse.voice ? 430 : 1300)) verseWord(); }
  else if (verse.state === 'hold' && wait > (more ? 3600 : 7500)) { verse.box.style.opacity = 0; verse.state = 'fade'; verse.at = millis(); }
  else if (verse.state === 'fade' && wait > 1700) { if (more) { verse.page++; versePage(); } else { verse.state = 'wait'; verse.next = millis() + 5000; verse.box.textContent = ''; } }
}
function verseNew(delay) { if (window.speechSynthesis) speechSynthesis.cancel(); verse.box.style.opacity = 0; verse.state = 'wait'; verse.next = millis() + (delay || 900); }

// ---------- השעה בעולם: איפה השמש עכשיו בחוף שנבחר ----------
let sky = { day: 0, warm: 0, night: 1, up: false, clock: '' };
function sunHeight(la, lo, t) {                      // גובה השמש במעלות מעל האופק
  const R = Math.PI / 180, n = t / 864e5 + 2440587.5 - 2451545, L = (280.46 + 0.9856474 * n) % 360, g = (357.528 + 0.9856003 * n) * R, l = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / R, H = ((280.46062 + 360.98564737 * n + lo - ra) % 360) * R;
  return Math.asin(Math.sin(la * R) * Math.sin(dec) + Math.cos(la * R) * Math.cos(dec) * Math.cos(H)) / R;
}
const placeClock = (p, t) => new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: ZONES[region(p)] }).format(t);
const placeSun = (p, t) => { const [la, lo] = PLACES[p]; return la === null ? sunHeight(32.1, 34.7, t) : sunHeight(la, lo, t); };
const dayWord = s => s > 6 ? 'יום' : s > -6 ? 'זריחה או שקיעה' : 'לילה';
function moveSky(dt) {
  const t = !info.hidden && skyShift ? Date.now() + skyShift * 36e5 : mode === 'day' && day ? Date.parse(SWELL_DAY + 'T00:00:00+02:00') + dayAt * 36e5 : Date.now(), s = placeSun(place, t);   // ביום הסוול השמש זזה עם השעה של הנתונים
  const k = 1 - Math.exp(-dt * (mode === 'day' || skyShift ? 4 : 1.2)), ease = (a, b) => { const x = constrain((s - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const goal = { day: ease(-4, 22), warm: Math.exp(-Math.pow((s - 1) / 7, 2)), night: 1 - ease(-14, -3) }; for (const q in goal) sky[q] += (goal[q] - sky[q]) * k;
  sky.up = s > -3; sky.sun = s; sky.clock = placeClock(place, t);
}
const STARS = Array.from({ length: 150 }, (_, i) => [((i * 73.137) % 101) / 101, Math.pow(((i * 37.77) % 97) / 97, 0.8), 0.35 + ((i * 11.3) % 10) / 12]);
function drawStars(g) { if (sky.night < 0.03) return; const h = horizon(); for (const [x, y, r] of STARS) { g.fillStyle = `rgba(205,225,245,${sky.night * 0.42 * r * (1 - y * 0.6)})`; g.beginPath(); g.arc(x * width, y * h, r, 0, 7); g.fill(); } }

// ---------- קלט: הים האמיתי ----------
async function ask(extra) {
  const [la, lo] = PLACES[place], v = 'wave_height,wave_period,wave_direction';
  const r = await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}&timezone=auto&${extra.replace('*', v)}`);
  if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
}
const slant = d => constrain(((d - PLACES[place][2] + 540) % 360) - 180, -55, 55) * Math.PI / 180;    // הזווית שבה הגל פוגש את החוף
const REFRESH_MIN = 10;       // כל כמה דקות "עכשיו" מביא נתונים חדשים
let liveAt = '', liveAsk = 0;
async function goLive() {
  if (PLACES[place][0] === null) return playHand();
  mode = 'live'; tidy(); stamp = 'טוענת את הים...'; liveAt = '';
  if (!await refreshLive()) { say('לא הגיעו נתונים. עברתי לנגינה ידנית'); playHand(); }
}
async function refreshLive() {                       // מחזיר false רק אם הבקשה האחרונה נכשלה ועוד אין נתונים לחוף הזה
  const id = ++liveAsk, p = place;
  try {
    const c = (await ask('current=*')).current; if (id !== liveAsk || mode !== 'live') return true;
    if (c.wave_height == null) throw new Error('empty');
    want = { h: c.wave_height, t: c.wave_period || 5, dir: slant(c.wave_direction ?? PLACES[p][2]) }; stamp = p; liveAt = (c.time || '').slice(11, 16);
  } catch (e) { console.warn(e); return id !== liveAsk || mode !== 'live' || stamp === p; }   // רענון שנכשל: ממשיכים עם הנתונים האחרונים
  return true;
}
setInterval(() => { if (mode === 'live') refreshLive(); }, REFRESH_MIN * 60000);
async function playDay() {
  if (!inIsrael(place)) { place = 'תל אביב, הילטון'; openRegion = 'israel'; tidy(); verseNew(2500); }   // הסוול הזה הגיע לחופי ישראל
  mode = 'day'; tidy(); day = null; stamp = 'טוענת את 5 בנובמבר...';
  try {
    const h = (await ask(`hourly=*&start_date=${SWELL_DAY}&end_date=${SWELL_DAY}`)).hourly;
    day = h.time.map((t, i) => ({ h: h.wave_height[i], t: h.wave_period[i] || 5, dir: slant(h.wave_direction[i] ?? PLACES[place][2]), at: t.slice(11, 16) })).filter(x => x.h != null);
    if (day.length < 2) throw new Error('empty'); dayAt = 0;
  } catch (e) { console.warn(e); say('אין נתונים ליום הזה. עברתי לנגינה ידנית'); playHand(); }
}
function playHand() { mode = 'hand'; stamp = 'נגינה ידנית'; tidy(); }
async function begin() {
  await startSound(); B.shelf.removeClass('start'); setSheet('low'); awake = performance.now(); verse.next = millis() + 5000; goLive();
}

// ---------- קלט: מצלמה. שבע רצועות במים, אחת לכל תחנה ----------
const SW = 20, SH = 64;                       // כל רצועה מוקטנת ל-20 על 64 פיקסלים
let eye = null, picking = false, drag = null, bumps = [];
async function camTab() {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser', frameRate: 30 }, audio: false });
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream; await v.play();
    camFree();
    stream.getVideoTracks()[0].onended = () => { if (eye && eye.stream === stream) camStop(); }; camStart(v, stream); eye.tab = true; picking = true;
  } catch (e) { console.warn(e); say('המצלמה לא חוברה. אפשר לנסות שוב'); }
}
async function camMine() {                     // המצלמה של הטלפון (האחורית) או של המחשב. התמונה נשארת במכשיר
  popup(null);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return say('המצלמה נפתחת רק כשהאפליקציה עולה מכתובת https');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, frameRate: { ideal: 30 } }, audio: false });
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream; await v.play(); camFree();
    stream.getVideoTracks()[0].onended = () => { if (eye && eye.stream === stream) camStop(); };
    camStart(v, stream); picking = true; stayAwake();
  } catch (e) { console.warn(e); if (stream) stream.getTracks().forEach(t => t.stop()); say(e.name === 'NotAllowedError' ? 'אין הרשאה למצלמה. אפשר לאשר אותה בהגדרות הדפדפן' : e.name === 'NotFoundError' ? 'לא נמצאה מצלמה במכשיר' : 'המצלמה לא נפתחה. אפשר לנסות שוב'); }
}
function camFilm() {                           // סרטון ים מהמחשב או מהטלפון, בלולאה. הקובץ לא עולה לשום מקום
  popup(null); const f = document.createElement('input'); f.type = 'file'; f.accept = 'video/*';
  f.onchange = async () => {
    if (!f.files[0]) return; const url = URL.createObjectURL(f.files[0]), v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = url;
    try { await v.play(); if (!v.videoWidth) throw new Error('no picture'); camFree(); camStart(v, null); eye.url = url; picking = true; }
    catch (e) { console.warn(e); URL.revokeObjectURL(url); say('הדפדפן לא פותח את הסרטון הזה. נסי קובץ MP4 (H.264)'); }
  };
  f.click();
}
let lock = null;
async function stayAwake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; } }   // שהמסך לא יכבה באמצע
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && eye && eye.stream && !eye.tab) { eye.src.play().catch(() => {}); stayAwake(); } });
function camFree() {
  if (lock) { lock.release().catch(() => {}); lock = null; } if (!eye) return;
  if (eye.stream) eye.stream.getTracks().forEach(t => t.stop()); if (eye.url) { eye.src.pause(); URL.revokeObjectURL(eye.url); }
}
function camDemo() { const d = demoSea(); camStart(d.canvas, null); eye.demo = d; }
function camStart(src, stream) {
  const c = document.createElement('canvas'); c.width = SW * 7; c.height = SH;
  eye = { src, stream, c, g: c.getContext('2d', { willReadFrequently: true }), area: { x: 0, y: 0, w: 1, h: 1 }, last: 0 }; eyeReset();
  if (mode === 'day') goLive();
  popup(null); setSheet('low'); tidy();
}
function eyeReset() { Object.assign(eye, { bg: null, born: millis(), dark: false, st: Array.from({ length: 7 }, () => ({ lo: 0, hi: 0, fast: 0, slow: 0, level: 0, up: 0, armed: true })) }); }
function camStop() {
  camFree(); eye = null; picking = false; bumps = []; tidy();
}
const srcW = () => eye.src.videoWidth || eye.src.width, srcH = () => eye.src.videoHeight || eye.src.height;
function watch() {                            // כמה כל רצועה הלבינה ביחס לעצמה בשניות האחרונות
  const now = millis(), dt = (now - eye.last) / 1000; if (dt < 0.04 || !srcW()) return; eye.last = now;
  const a = eye.area, W = SW * 7, N = W * SH, e = 1 - Math.exp(-Math.min(dt, 0.3) / 9);
  eye.g.drawImage(eye.src, srcW() * a.x, srcH() * a.y, srcW() * a.w, srcH() * a.h, 0, 0, W, SH);
  const px = eye.g.getImageData(0, 0, W, SH).data, lum = new Float32Array(N); let mean = 0;
  for (let i = 0; i < N; i++) { lum[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11; mean += lum[i] / N; }
  eye.dark = mean < 22;
  if (eye.prev) { let jump = 0; for (let i = 0; i < N; i++) if (Math.abs(lum[i] - eye.prev[i]) > 28) jump++; if (jump > N * 0.55) { eye.prev = lum.slice(); return eyeReset(); } }   // המצלמה זזה או התחלפה תמונה: לומדים מחדש
  eye.prev = lum.slice();
  const low = Float32Array.from(lum).sort()[Math.floor(N * 0.3)];          // המים הכהים הם נקודת הייחוס, כדי ששינוי חשיפה לא ינגן
  for (let i = 0; i < N; i++) lum[i] -= low;
  if (!eye.bg) eye.bg = lum.slice();
  const sum = new Float32Array(7), warm = now - eye.born < 3000;
  for (let i = 0; i < N; i++) { sum[((i % W) / SW) | 0] += Math.max(0, lum[i] - eye.bg[i] - 6); eye.bg[i] += (lum[i] - eye.bg[i]) * (warm ? 0.1 : e); }
  for (let s = 0; s < 7; s++) {
    const t = eye.st[s], v = sum[s] / (SW * SH), k = 1 - Math.exp(-dt / 0.12), q = 1 - Math.exp(-dt / 0.7);
    if (warm) { t.lo = t.fast = t.slow = v; t.hi = v; t.level = t.up = 0; continue; }
    t.fast += (v - t.fast) * k; t.slow += (v - t.slow) * q;
    t.lo += (t.fast - t.lo) * (t.fast < t.lo ? 0.3 : dt / 25); t.hi += (t.fast - t.hi) * (t.fast > t.hi ? 0.5 : dt / 25);
    const span = Math.max(t.hi - t.lo, EYE);
    t.level = constrain((t.fast - t.lo) / span, 0, 1); t.up = eye.dark ? 0 : constrain((t.fast - t.slow) / span * 3.2 - 0.12, 0, 1);
    if (t.up > 0.35 && t.armed) { t.armed = false; bumps.push({ s, at: now, a: 0.5 + 0.5 * t.up }); if (bumps.length > 14) bumps.shift(); }   // גל נשבר במצלמה: פסגה נולדת גם בציור
    if (t.up < 0.1) t.armed = true;
  }
}
function pickArea(g) {
  const k = Math.min(width * 0.94 / srcW(), height * 0.76 / srcH()), w = srcW() * k, h = srcH() * k, x = (width - w) / 2, y = height * 0.1;
  background(6, 13, 21); g.drawImage(eye.src, x, y, w, h); pickArea.box = { x, y, w, h };
  if (drag) { const a = Math.min(drag.x, drag.x2), b = Math.min(drag.y, drag.y2), dw = Math.abs(drag.x2 - drag.x), dh = Math.abs(drag.y2 - drag.y); noFill(); stroke(255, 190, 120); strokeWeight(2); rect(a, b, dw, dh); strokeWeight(1); for (let i = 1; i < 7; i++) line(a + dw * i / 7, b, a + dw * i / 7, b + dh); }
  if (width < 700) { label('גררי מלבן סביב המקום', height * 0.035, 18); label('שבו הגלים נשברים, בלי שמיים וחול', height * 0.068, 18); }
  else label('גררי מלבן סביב המקום שבו הגלים נשברים, בלי שמיים וחול', height * 0.05, 19);
}
addEventListener('pointerdown', e => { if (picking && eye && e.target.tagName === 'CANVAS') drag = { x: e.clientX, y: e.clientY, x2: e.clientX, y2: e.clientY }; });   // עכבר וגם אצבע
addEventListener('pointermove', e => { if (drag) { drag.x2 = e.clientX; drag.y2 = e.clientY; } });
addEventListener('pointercancel', () => { drag = null; });
addEventListener('pointerup', () => {
  if (!picking || !drag || !eye) return; const b = pickArea.box, c = (v, a, l) => constrain((v - a) / l, 0, 1);
  const x0 = c(Math.min(drag.x, drag.x2), b.x, b.w), x1 = c(Math.max(drag.x, drag.x2), b.x, b.w), y0 = c(Math.min(drag.y, drag.y2), b.y, b.h), y1 = c(Math.max(drag.y, drag.y2), b.y, b.h);
  drag = null; if (x1 - x0 < 0.05 || y1 - y0 < 0.03) return;
  eye.area = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; picking = false; eyeReset(); if (eye.stream && !eye.tab) say('הניחי את המצלמה במקום יציב, ובחרי במדף את החוף הקרוב אלייך');
});
function drawEye(g) {                         // חלון קטן: מה המצלמה רואה, ואיזו רצועה מנגנת עכשיו
  const w = Math.min(300, width * 0.42), h = constrain(w * (srcH() * eye.area.h) / (srcW() * eye.area.w), 46, 130), x = 16, y = height - h - (narrow.matches ? sheetHeights().low : B.shelf.elt.offsetHeight) - 40, a = eye.area;
  g.globalAlpha = 0.9; g.drawImage(eye.src, srcW() * a.x, srcH() * a.y, srcW() * a.w, srcH() * a.h, x, y, w, h); g.globalAlpha = 1;
  for (let s = 0; s < 7; s++) { const u = eye.st[s].up; noStroke(); fill(...PITCH[s], 40 + 215 * u); rect(x + w * s / 7 + 1, y - 7, w / 7 - 2, 5); if (u > 0.05) { fill(...PITCH[s], 80 * u); rect(x + w * s / 7, y, w / 7, h); } }
}
function demoSea() {                          // ים מצויר עם גלים שנשברים, כשאין מצלמה או כשחשוך
  const c = document.createElement('canvas'); c.width = 700; c.height = 260; const g = c.getContext('2d'), W = []; let next = 3500;
  const t0 = performance.now();
  return { canvas: c, W, step() {
    const t = performance.now() - t0; g.fillStyle = '#2f5f73'; g.fillRect(0, 0, 700, 260);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(120,170,185,0.25)'; g.fillRect((i * 97 + t * 0.01) % 700, (i * 53) % 260, 40, 2); }
    if (t > next) { W.push({ t, x: Math.random() * 500, w: 160 + Math.random() * 260, y: 60 + Math.random() * 60, dir: Math.random() < 0.5 ? 1 : -1 }); next = t + 1800 + Math.random() * 2600; if (W.length > 6) W.shift(); }
    for (const v of W) { const a = (t - v.t) / 1000, open = Math.min(1, a / 1.6), f = Math.max(0, 1 - Math.max(0, a - 1.2) / 2.6); if (f <= 0) continue;   // הקצף נפתח לצד אחד, כמו גל אמיתי
      const x = v.dir > 0 ? v.x : v.x + v.w * (1 - open); g.fillStyle = `rgba(240,248,248,${0.9 * f})`; g.fillRect(x, v.y + a * 22, v.w * open, 16 + a * 9); }
  } };
}

// ---------- פני הים: סכום של גלים סביב הגובה והמחזור שנמדדו ----------
let comps = [];
function moveSea(dt) {
  if (mode === 'hand') want = { h: sH.value(), t: sT.value(), dir: 0.25 };
  if (mode === 'day' && day) {
    dayAt = (dayAt + dt / HOUR_SECONDS) % day.length; const a = day[Math.floor(dayAt)], b = day[Math.min(day.length - 1, Math.floor(dayAt) + 1)], u = dayAt % 1;
    want = { h: lerp(a.h, b.h, u), t: lerp(a.t, b.t, u), dir: lerp(a.dir, b.dir, u) }; stamp = place + ', 5 בנובמבר, ' + a.at;
  }
  for (const k in sea) sea[k] += (want[k] - sea[k]) * Math.min(1, dt * 0.8);
  comps = F.map((f, i) => {
    const w = TWO_PI * f / sea.t, k = w * w / 9.81, th = sea.dir + (i - 3) * 0.17;            // גל ארוך נע מהר יותר, כמו בים עמוק
    ph[i] = (ph[i] + w * dt) % TWO_PI;
    return { w, a: sea.h / 4 * Math.sqrt(2 * Wt[i]), kx: k * Math.sin(th), kz: k * Math.cos(th), k };
  });
}
function water(x, z) {                                                                      // גובה, קצב עלייה, ומשיכת הפסגה קדימה
  let h = 0, v = 0, push_ = 0;
  for (let i = 0; i < comps.length; i++) { const c = comps[i], q = c.kx * x + c.kz * z + ph[i], s = Math.sin(q); h += c.a * Math.cos(q); v -= c.a * c.w * s; push_ += c.a * s; }
  return [h, v, push_];
}

// ---------- צליל ----------
async function startSound() {
  ctx = new AudioContext(); await ctx.resume();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 1.5; const dry = ctx.createGain(); dry.gain.value = 0.6; master.connect(dry).connect(comp);
  const L = ctx.sampleRate * 4, ir = ctx.createBuffer(2, L, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.pow(1 - i / L, 3.2); } }
  const rev = ctx.createConvolver(); rev.buffer = ir; const wet = ctx.createGain(); wet.gain.value = ECHO; master.connect(rev).connect(wet).connect(comp);
  const N = ctx.sampleRate * 3, nb = ctx.createBuffer(1, N, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < N; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();
  const timbre = ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.22, 0.16, 0.05, 0.05, 0.02]));   // צינור: בסיס חזק ומעט צלילים עיליים
  for (const p of pipes) {
    p.osc = ctx.createOscillator(); p.osc.setPeriodicWave(timbre); p.osc.frequency.value = p.f; p.osc.start();
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = p.f * 2; bp.Q.value = 7;
    const br = ctx.createGain(); br.gain.value = BREATH; p.g = ctx.createGain(); p.g.gain.value = 0;
    const pan = ctx.createStereoPanner(); pan.pan.value = (p.s / 6 - 0.5) * 1.5;
    p.osc.connect(p.g); noise.connect(bp).connect(br).connect(p.g); p.g.connect(pan).connect(master);
  }
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 480; wash = ctx.createGain(); wash.gain.value = 0; noise.connect(lp).connect(wash).connect(comp);
}
function playPipes() {
  const t = millis() / 1000, reach = Math.tanh(sea.h / 1.6), half = Math.max(0.03, sea.h / 2), rate = half * TWO_PI / sea.t; let near = 0;
  for (let s = 0; s < 7; s++) {
    const [h, v] = water((s - 3) * 10, s * 0.13 * 1.56 * sea.t * sea.t), e = eye && !picking && eye.st[s];
    const up = e ? e.up : Math.max(0, v / rate), level = e ? e.level : constrain((h / half + 1) / 2, 0, 1);       // עם מצלמה: הרגע מהווידאו, הגובה מהנתונים
      // רק מים שעולים דוחפים אוויר, וכל תחנה פוגשת את הגל ברגע אחר
    near += Math.abs(v) / rate / 7;
    for (let k = 0; k < 5; k++) {
      const p = pipes[s * 5 + k], at = level * (0.6 + 3.6 * reach);                         // גל גבוה יותר מגיע לצינורות גבוהים יותר
      const goal = Math.min(1, up) * Math.exp(-Math.pow((at - k) / 0.75, 2)) * (0.3 + 0.7 * reach);
      p.amp += (goal - p.amp) * (1 - Math.exp(-Math.min(0.3, deltaTime / 1000) / (goal > p.amp ? 0.17 : 0.47)));   // לפי זמן, ולא לפי מהירות המחשב
      if (p.amp > 0.22 && !p.lit) { p.lit = true; strike(p); } else if (p.amp < 0.1) p.lit = false;
      if (p.g) { p.g.gain.setTargetAtTime(p.amp * 0.16 * Math.pow(200 / p.f, 0.35), ctx.currentTime, 0.05); p.osc.detune.setTargetAtTime((p.amp - 0.5) * 14 + Math.sin(t * 4.2 + p.wob) * 5, ctx.currentTime, 0.08); }  // הלחץ מכופף מעט את הצליל
    }
  }
  if (wash) wash.gain.setTargetAtTime((0.02 + 0.1 * reach) * near, ctx.currentTime, 0.3);
}

// ---------- צורה זוהרת: הים נבנה בכרטיס המסך. כל צליל הוא זרם אור שזורם מהצינור אל הצופה ----------
let G = null, sparks = [];
const RATE = 25, SLOTS = 128;                                                  // זיכרון של חמש שניות לכל תחנה
const PITCH = [[47, 107, 255], [38, 146, 255], [36, 184, 255], [58, 218, 255], [110, 236, 250], [168, 246, 250], [226, 253, 255]];   // נמוך = כחול עמוק, גבוה = לבן
const tone = (s, a) => `rgba(${PITCH[s].join(',')},${a})`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 uRes; uniform float uLens, uHor, uDrama, uT, uH, uCalm, uHead, uPt, uDay, uWarm; uniform vec4 uC[7]; uniform float uW[7]; uniform vec4 uB[14]; uniform float uPX[7]; uniform vec3 uCol[7]; uniform sampler2D uHist;`;
const SEA = `
float depthOf(float r) { return 333.0 * pow(0.0036, r) - 3.2; }
vec3 wave(vec2 p) { vec3 o = vec3(0.0); for (int i = 0; i < 7; i++) { float q = uC[i].y * p.x + uC[i].z * p.y + uC[i].w, s = sin(q); o += uC[i].x * vec3(cos(q), -uW[i] * s, s); } return o; }
vec4 place(float x, float z, out float h, out float rise) {
  vec3 q = wave(vec2(x, z) * PACK); h = q.x * uCalm; rise = q.y;
  for (int i = 0; i < 14; i++) if (uB[i].z > 0.0) { float a = (z - uB[i].y) / (2.2 + uB[i].y * 0.09), s = uLens / (z + BACK), b = (x - uB[i].x / s) / (uB[i].w / s); float k = uB[i].z * exp(-a * a - b * b); h += k; rise += k * 2.0; }
  float zz = max(-3.5, z - q.z * 0.9), s = uLens / (zz + BACK);
  vec2 S = vec2(uRes.x * 0.5 + x * s, uHor + (CAM - h * uDrama) * s);
  return vec4(S.x / uRes.x * 2.0 - 1.0, 1.0 - S.y / uRes.y * 2.0, (zz + 6.0) / 400.0 * 2.0 - 1.0, 1.0);
}
float heard(int s, float r) { return texture(uHist, vec2((uHead - r * 4.6 * RATE) / SLOTS, (float(s) + 0.5) / 7.0)).r; }   // רחוק = עכשיו, קרוב = לפני כמה שניות
float path(int s, float r) { float b = uPX[s]; return b + (b - uRes.x * 0.5) * r * 0.3 + uRes.x * r * (0.045 * sin(r * 6.5 - uT * 0.22 + float(s) * 1.3) + 0.02 * sin(r * 13.0 + uT * 0.31 + float(s))); }
vec3 lightAt(float X, float r) { vec3 l = vec3(0.0); float w = uRes.x * (0.012 + 0.05 * r); for (int s = 0; s < 7; s++) { float d = (X - path(s, r)) / w; l += uCol[s] * heard(s, r) * exp(-d * d); } return l; }`;

function glowInit() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return;
  c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:0'; document.body.prepend(c);
  const P = document.querySelector('canvas.p5Canvas'); P.style.position = 'fixed'; P.style.top = P.style.left = 0; P.style.zIndex = 1; 
  const K = s => s.replace(/PACK/g, PACK.toFixed(3)).replace(/BACK/g, BACK.toFixed(1)).replace(/CAM/g, CAM.toFixed(1)).replace(/RATE/g, RATE.toFixed(1)).replace(/SLOTS/g, SLOTS.toFixed(1)).replace(/DOTS/g, DOTS.toFixed(3));
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const COL = `#version 300 es\nprecision highp float; in vec4 vC; out vec4 o; void main() { o = vC; }`;
  const mesh = K(HEAD + `layout(location=0) in vec2 a; uniform int uMode; out vec4 vC;` + SEA + `
    void main() { float r = a.y, z = depthOf(r), s = uLens / (z + BACK), x = a.x * uRes.x * 0.8 / s, h, rise; gl_Position = place(x, z, h, rise);
      float X = (gl_Position.x * 0.5 + 0.5) * uRes.x, tall = h / (uH * 0.5 + 0.25), crest = smoothstep(0.15, 1.05, tall), up = clamp(rise / (uH * 0.9 + 0.25), 0.0, 1.0), haze = mix(0.35, 1.0, smoothstep(0.0, 0.25, r));
      vec3 L = lightAt(X, r), silver = vec3(0.50, 0.70, 0.78), glow = vec3(0.10, 0.62, 1.0); silver = mix(silver, vec3(1.0, 0.56, 0.34), uWarm * 0.75) * (1.0 + 0.7 * uDay); vec3 air = (uDay * vec3(0.003, 0.026, 0.040) + uWarm * vec3(0.075, 0.022, 0.020)) * mix(1.0, 0.4, r);
      if (uMode == 0) vC = vec4(vec3(0.004, 0.013, 0.024) + air + glow * crest * up * 0.035 + L * 0.10, 1.0);                      // גוף המים
      else if (uMode == 1) vC = vec4((silver * (0.1 + 0.55 * crest * crest) * mix(1.0, 0.55, r) + glow * crest * up * 1.25) * haze + L * 1.7, 1.0) * DOTS;         // נקודות: פסגה שעולה נדלקת
      else vC = vec4((silver * (0.018 + 0.07 * crest) + glow * crest * up * 0.25) * haze + L * 0.4, 1.0);                      // רשת
      gl_PointSize = uPt * mix(0.9, 2.1, r) * (1.0 + 0.5 * crest + min(1.0, dot(L, vec3(0.5)))); }`);
  const stream = K(HEAD + `layout(location=0) in vec3 a; out vec4 vC;` + SEA + `
    void main() { int s = int(a.x + 0.5); float r = a.z, z = depthOf(r), k = uLens / (z + BACK), e = heard(s, r);
      float X = path(s, r) + a.y * uRes.x * (0.005 + 0.085 * r) * (0.55 + 0.45 * sin(r * 9.0 - uT * 0.5 + float(s) * 2.0)) * (0.5 + 0.9 * e), h, rise;
      gl_Position = place((X - uRes.x * 0.5) / k, z, h, rise); gl_Position.z -= 0.004;
      float run = 0.65 + 0.35 * sin(r * 70.0 - uT * 7.0 + a.y * 5.0);                                                        // הבזקים קטנים שרצים לאורך הזרם
      vC = vec4(mix(uCol[s], vec3(1.0), 0.3 * e) * e * run * (1.7 - 1.1 * abs(a.y)) * 0.42, 1.0); }`);
  // קווי הרוחב: כל קו הוא פס דק שעוקב אחרי פני המים, מתעבה בפסגה ונדלק היכן שהצליל עובר
  const rows = K(HEAD + `layout(location=0) in vec3 a; out vec4 vC;` + SEA + `
    void main() { float r = a.y, z = depthOf(r), s = uLens / (z + BACK), x = a.x * uRes.x * 0.8 / s, h, rise; gl_Position = place(x, z, h, rise);
      float X = (gl_Position.x * 0.5 + 0.5) * uRes.x, tall = h / (uH * 0.5 + 0.25), crest = smoothstep(0.2, 1.05, tall), up = clamp(rise / (uH * 0.9 + 0.25), 0.0, 1.0);
      vec3 L = lightAt(X, r); float lit = min(1.4, dot(L, vec3(0.6)));
      vec3 line = mix(vec3(0.20, 0.42, 0.47), vec3(1.0, 0.55, 0.36), uWarm * 0.6) * (1.0 + 0.45 * uDay), foam = mix(vec3(0.86, 0.96, 0.97), vec3(1.0, 0.80, 0.66), uWarm * 0.6);
      vC = vec4(line * mix(0.24, 0.50, r) + foam * crest * crest * mix(0.45, 1.0, r) + vec3(0.10, 0.62, 1.0) * crest * up * 0.6 + L * 2.3, 1.0);
      float w = mix(0.45, 0.62, r) + 0.75 * crest * r + 1.1 * lit * mix(0.4, 1.0, r);                                           // חצי עובי, בפיקסלים
      gl_Position.y += a.z * w / uRes.y * 2.0; gl_Position.z -= 0.003; }`);
  const quad = `#version 300 es\nlayout(location=0) in vec2 a; out vec2 v; void main() { v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.9999, 1.0); }`, F = `#version 300 es\nprecision highp float; in vec2 v; out vec4 o; uniform sampler2D t, t1, t2; uniform vec2 d; uniform float uHorN, uDay, uWarm;`;
  G = { c, gl, mesh: prog(mesh, COL), rows: prog(rows, COL), stream: prog(stream, COL),
    sky: prog(quad, F + `void main() { float y = (1.0 - v.y) / uHorN; vec3 c = mix(vec3(0.002, 0.006, 0.013), vec3(0.006, 0.036, 0.062), y * y); c += uDay * mix(vec3(0.006, 0.040, 0.085), vec3(0.050, 0.165, 0.215), y * y) + uWarm * (vec3(0.60, 0.19, 0.055) * pow(y, 4.5) + vec3(0.10, 0.025, 0.085) * y); c *= step(y, 1.0); vec4 p = y < 1.0 ? texture(t, vec2(v.x, y)) : vec4(0.0); o = vec4(c + p.rgb * 1.35, 1.0); }`),
    blur: prog(quad, F + `void main() { vec3 c = texture(t, v).rgb * 0.204; c += (texture(t, v + d * 1.4).rgb + texture(t, v - d * 1.4).rgb) * 0.304; c += (texture(t, v + d * 3.23).rgb + texture(t, v - d * 3.23).rgb) * 0.094; o = vec4(c, 1.0); }`),
    mix: prog(quad, F + `void main() { vec3 c = texture(t, v).rgb + texture(t1, v).rgb * 0.6 + texture(t2, v).rgb * 0.7; c = 1.0 - exp(-c * 1.6); float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5); o = vec4(pow(c, vec3(1.02)) + (g - 0.5) / 200.0, 1.0); }`),
    hist: new Uint8Array(SLOTS * 7), slot: -1, org: document.createElement('canvas') };
  G.og = G.org.getContext('2d');
  const vao = (data, n, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); } gl.bindVertexArray(null); return { v, n: idx ? idx.length : data.length / n }; };
  G.build = ([NX, NZ]) => { const pos = [], tri = [], wire = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { pos.push(i / (NX - 1) * 2 - 1, j / (NZ - 1)); const n = j * NX + i;
    if (i < NX - 1 && j < NZ - 1) tri.push(n, n + 1, n + NX, n + 1, n + NX + 1, n + NX);
    if (i < NX - 1 && j % 2 === 0) wire.push(n, n + 1); if (j < NZ - 1 && i % 7 === 0) wire.push(n, n + NX); }
  G.body = vao(pos, 2, tri); G.wire = vao(pos, 2, wire); G.dots = { v: G.body.v, n: NX * NZ }; };
  G.build(MESH); G.level = 0; G.slowFor = 0;
  const rp = [], ri = [], RN = 300; for (let j = 0; j < LINES; j++) for (let i = 0; i < RN; i++) { const n = rp.length / 3; rp.push(i / (RN - 1) * 2 - 1, j / (LINES - 1), -1, i / (RN - 1) * 2 - 1, j / (LINES - 1), 1); if (i < RN - 1) ri.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
  G.rowsV = vao(rp, 3, ri);
  const sp = [], si = []; for (let s = 0; s < 7; s++) for (let l = 0; l < 22; l++) for (let k = 0; k < 220; k++) { if (k) si.push(sp.length / 3 - 1, sp.length / 3); sp.push(s, l / 21 * 2 - 1, k / 219); }
  G.flow = vao(sp, 3, si); G.quad = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2);
  const tex = (f, w) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  G.tex = tex; G.hTex = tex(gl.LINEAR, gl.REPEAT); G.oTex = tex(gl.LINEAR, gl.CLAMP_TO_EDGE); G.hdr = !!gl.getExtension('EXT_color_buffer_float'); glowSize();
}
function glowSize() {
  if (!G) return; const gl = G.gl, d = Math.min(devicePixelRatio || 1, 1.5) * [1, 0.7, 0.45][G.level], w = G.c.width = Math.round(width * d), h = G.c.height = Math.round(height * d), I = G.hdr ? gl.RGBA16F : gl.RGBA8, T = G.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE; G.d = d;
  for (const f of G.fb || []) { gl.deleteFramebuffer(f.f); if (f.t) gl.deleteTexture(f.t); (f.rb || []).forEach(r => gl.deleteRenderbuffer(r)); }
  const target = (W, H) => { const t = G.tex(gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, I, W, H, 0, gl.RGBA, T, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, W, H }; };
  const ms = { f: gl.createFramebuffer(), W: w, H: h, rb: [gl.createRenderbuffer(), gl.createRenderbuffer()] }; gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f);
  [[I, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([fmt, at], i) => { const S = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES)[0] || 0); ms.s = i ? Math.min(ms.s, S) : S; });
  [[I, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([fmt, at], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, ms.rb[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms.s, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, ms.rb[i]); });
  const q = [w >> 2, h >> 2], e = [w >> 4, h >> 4]; G.fb = [ms, target(w, h), target(...q), target(...q), target(...e), target(...e)];
}
function glowDraw() {
  // מחשב איטי: מורידים איכות לבד, כדי שהתנועה והצליל יישארו חלקים
  G.slowFor = deltaTime > 42 && deltaTime < 2000 ? G.slowFor + deltaTime : Math.max(0, G.slowFor - deltaTime * 2);
  if (G.slowFor > 2500 && G.level < 2) { G.level++; G.slowFor = 0; G.build(MESH.map(v => Math.round(v * [1, 0.6, 0.36][G.level]))); glowSize(); }
  const gl = G.gl, t = millis() / 1000, [ms, full, q1, q2, e1, e2] = G.fb, hor = horizon();
  // הצינורות והניצוצות מצוירים בצד, ונכנסים לתמונה כדי שגם הם יזהרו
  const ow = Math.round(width * G.d), oh = Math.round(hor * G.d); if (G.org.width !== ow || G.org.height !== oh) { G.org.width = ow; G.org.height = oh; }
  G.og.setTransform(G.d, 0, 0, G.d, 0, 0); G.og.globalCompositeOperation = 'source-over'; G.og.fillStyle = '#000'; G.og.fillRect(0, 0, width, hor); drawStars(G.og); drawPipes(G.og); drawSparks(G.og);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, G.oTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, G.org);
  // כמה כל תחנה מנגנת עכשיו נכנס לזיכרון, והזיכרון זורם אל הצופה
  const now = Math.floor(t * RATE); if (G.slot < 0 || now - G.slot > SLOTS) G.slot = now - 1;
  for (let k = G.slot; k <= now; k++) for (let s = 0; s < 7; s++) { let m = 0; for (let i = 0; i < 5; i++) m = Math.max(m, pipes[s * 5 + i].amp); G.hist[s * SLOTS + k % SLOTS] = Math.min(255, m * 340); if (k === now) G.hist[s * SLOTS + (k + 1) % SLOTS] = Math.min(255, m * 340); }
  G.slot = now; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, G.hTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SLOTS, 7, 0, gl.RED, gl.UNSIGNED_BYTE, G.hist); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  const use = (P, ...tx) => { gl.useProgram(P.p); tx.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE0); return P.u; };
  const C = new Float32Array(28), B = new Float32Array(56), ms_ = millis(); comps.forEach((c, i) => C.set([c.a, c.kx, c.kz, ph[i]], i * 4));
  bumps = bumps.filter(b => ms_ - b.at < 5200); bumps.forEach((b, i) => { const age = (ms_ - b.at) / 1000; B.set([(b.s - 3) * 5.6 * Math.min(width / 42, 34), 95 * Math.pow(1 - age / 5.2, 1.6), b.a * (0.5 + sea.h * 0.55) * Math.min(1, age * 3), width / 11], i * 4); });
  const px = Array.from({ length: 7 }, (_, s) => width / 2 + (s - 3) * 5.6 * Math.min(width / 42, 34)), col = PITCH.flat().map(v => Math.pow(v / 255, 1.8));
  const common = P => { const u = use(P, G.hTex); gl.uniform1f(u.uDay, sky.day); gl.uniform1f(u.uWarm, sky.warm); gl.uniform2f(u.uRes, width, height); gl.uniform1f(u.uLens, lens()); gl.uniform1f(u.uHor, hor); gl.uniform1f(u.uDrama, DRAMA * (1.35 + 1.9 / (1 + sea.h))); gl.uniform1f(u.uT, t % 1000); gl.uniform1f(u.uH, sea.h); gl.uniform1f(u.uCalm, eye ? 0.55 : 1); gl.uniform1f(u.uHead, (t * RATE) % SLOTS); gl.uniform1f(u.uPt, G.d);
    gl.uniform4fv(u.uC, C); gl.uniform1fv(u.uW, comps.map(c => c.w)); gl.uniform4fv(u.uB, B); gl.uniform1fv(u.uPX, px); gl.uniform3fv(u.uCol, col); return u; };
  const full_ = () => { gl.bindVertexArray(G.quad.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, ms.W, ms.H); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.depthMask(false); let u = use(G.sky, G.oTex); gl.uniform1f(u.uHorN, hor / height); gl.uniform1f(u.uDay, sky.day); gl.uniform1f(u.uWarm, sky.warm); full_(); gl.depthMask(true);
  u = common(G.mesh); gl.uniform1i(u.uMode, 0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); gl.bindVertexArray(G.body.v); gl.drawElements(gl.TRIANGLES, G.body.n, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  gl.uniform1i(u.uMode, 1); gl.bindVertexArray(G.dots.v); gl.drawArrays(gl.POINTS, 0, G.dots.n);
  common(G.rows); gl.bindVertexArray(G.rowsV.v); gl.drawElements(gl.TRIANGLES, G.rowsV.n, gl.UNSIGNED_INT, 0);
  common(G.stream); gl.bindVertexArray(G.flow.v); gl.drawElements(gl.LINES, G.flow.n, gl.UNSIGNED_INT, 0);
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f); gl.blitFramebuffer(0, 0, ms.W, ms.H, 0, 0, ms.W, ms.H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  const pass = (from, to, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.W, to.H); const u = use(G.blur, from.t); gl.uniform2f(u.d, dx / to.W, dy / to.H); full_(); };
  pass(full, q1, 1, 0); pass(q1, q2, 0, 1); pass(q2, q1, 1.6, 0); pass(q1, q2, 0, 1.6); pass(q2, e1, 1, 0); pass(e1, e2, 0, 1); pass(e2, e1, 2, 0); pass(e1, e2, 0, 2);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.c.width, G.c.height); u = use(G.mix, full.t, q2.t, e2.t); gl.uniform1i(u.t, 0); gl.uniform1i(u.t1, 1); gl.uniform1i(u.t2, 2); full_();
  gl.bindVertexArray(null);
}
// ניצוץ = תו. כל צינור שנכנס מתיז כמה ניצוצות מהמים
function strike(p) { verseWord(); for (let i = 0; i < 9; i++) sparks.push({ x: pipeX(p) + random(-5, 5), y: horizon(), vx: random(-26, 26), vy: -random(30, 150) * (0.5 + p.amp), at: millis(), life: random(1200, 3000), s: p.s, warm: random() < 0.22, r: random(0.7, 1.9) }); if (sparks.length > 260) sparks.splice(0, sparks.length - 260); }
function drawSparks(g) {
  const now = millis(); sparks = sparks.filter(k => now - k.at < k.life); g.globalCompositeOperation = 'lighter';
  for (const k of sparks) { const a = (now - k.at) / 1000, u = (now - k.at) / k.life; g.fillStyle = k.warm ? `rgba(255,170,90,${1 - u})` : tone(k.s, 1 - u); g.beginPath(); g.arc(k.x + k.vx * a, k.y + k.vy * (1 - Math.exp(-a * 1.3)) / 1.3, k.r, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
}

// ---------- צורה ----------
const CAM = 8, BACK = 6;
const horizon = () => height * 0.42, lens = () => Math.max(width * 0.27, height * 0.34);
const spot = (x, z, h) => { const s = lens() / (z + BACK); return [width / 2 + x * s, horizon() + (CAM - h * DRAMA * (1.35 + 1.9 / (1 + sea.h))) * s]; };
function draw() {
  const dt = Math.min(0.06, deltaTime / 1000), g = drawingContext;
  shelfRest(); moveSea(dt); moveSky(dt); verseTick(); if (eye) { if (eye.demo) eye.demo.step(); watch(); }
  if (mode !== 'idle') playPipes(); infoPipes();
  if (eye && picking) return pickArea(g);
  if (G) { clear(); glowDraw(); if (eye) drawEye(g); drawText(); return; }                  // בלי WebGL2 נשאר הציור הקודם
  const sky = g.createLinearGradient(0, 0, 0, horizon()); sky.addColorStop(0, '#060d15'); sky.addColorStop(1, '#17303c'); g.fillStyle = sky; g.fillRect(0, 0, width, horizon() + 2);
  g.fillStyle = '#0b1e29'; g.fillRect(0, horizon(), width, height);
  drawPipes(g); drawSea(g); if (eye) drawEye(g); drawText();
}
const pipeX = p => width / 2 + ((p.s - 3) * 5.6 + (p.k - 2) * 0.86) * Math.min(width / 42, 34);
function drawPipes(g) {                                                                    // כל צינור הוא מיתר אוויר: אורכו לפי הצליל, וכשהוא מנגן רואים את הגל שבתוכו
  const base = horizon() + 1, t = millis() / 1000; g.lineCap = 'round';
  for (const p of pipes) {
    const x = pipeX(p), L = Math.min(height * 0.235, height * 0.25 * Math.pow(98 / p.f, 0.62)), w = Math.min(width / 42, 34) * 0.3;
    g.strokeStyle = 'rgba(150,205,225,0.2)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - L); g.stroke();
    if (p.amp < 0.015) continue;
    const path = new Path2D(), n = 2 + p.k, sw = Math.sin(t * (7 + p.s) + p.wob);
    for (let i = 0; i <= 40; i++) { const u = i / 40, X = x + Math.sin(u * Math.PI * n) * sw * w * 1.5 * Math.sqrt(p.amp), Y = base - u * L; i ? path.lineTo(X, Y) : path.moveTo(X, Y); }
    g.globalCompositeOperation = 'lighter';
    for (const [lw, a] of [[16, 0.07], [7, 0.16], [2.4, 0.95]]) { g.strokeStyle = tone(p.s, a * Math.min(1, p.amp * 1.9)); g.lineWidth = lw; g.stroke(path); }
    g.globalCompositeOperation = 'source-over';
  }
}
function drawSea(g) {
  const now = millis(); bumps = bumps.filter(b => now - b.at < 5200);
  const ROWS = 62, N = Math.min(190, Math.round(width / 7));
  for (let r = 0; r < ROWS; r++) {
    const near = r / (ROWS - 1), z = 330 * Math.pow(0.0042, near), s = lens() / (z + BACK), span = width / 2 / s * 1.6, path = new Path2D(), pts = [];
    const live = []; for (const b of bumps) { const age = (now - b.at) / 1000, front = 95 * Math.pow(1 - age / 5.2, 1.6), wide = 2.2 + front * 0.09, d = (z - front) / wide; if (Math.abs(d) < 3) live.push({ x: ((b.s - 3) * 5.6 * Math.min(width / 42, 34)) / s, a: b.a * (0.5 + sea.h * 0.55) * Math.exp(-d * d) * Math.min(1, age * 3), w: width / 11 / s }); }
    for (let i = 0; i <= N; i++) {
      const x = (i / N * 2 - 1) * span, q = water(x * PACK, z * PACK), v = q[1], f = q[2]; let h = eye ? q[0] * 0.55 : q[0];
      for (const b of live) h += b.a * Math.exp(-(((x - b.x) / b.w) ** 2));
      const [X, Y] = spot(x, Math.max(-6, z - f * 0.9), h);   // הפסגה נמשכת לכיוון החוף ומתחדדת
      pts.push([X, Y, h, v]); i ? path.lineTo(X, Y) : path.moveTo(X, Y);
    }
    const body = new Path2D(path); body.lineTo(width + 60, height + 60); body.lineTo(-60, height + 60); body.closePath();
    g.fillStyle = `rgb(${lerp(18, 6, near)},${lerp(44, 24, near)},${lerp(56, 34, near)})`; g.fill(body);
    g.lineJoin = 'round'; g.strokeStyle = `rgba(126,196,204,${lerp(0.14, 0.42, near)})`; g.lineWidth = lerp(0.6, 1.5, near); g.stroke(path);
    // קצף: רק היכן שהגל גבוה
    g.lineWidth = lerp(0.8, 2.2, near);
    for (const [c, al] of [[0.2, 0.22], [0.27, 0.35], [0.35, 0.6]]) {
      const crest = Math.max(0.3 + c, sea.h * c); g.strokeStyle = `rgba(236,248,246,${al * lerp(0.4, 1, near)})`; g.beginPath(); let on = false;
      for (const p of pts) { if (p[2] > crest) { on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } else on = false; } g.stroke();
    }
    // האור של הצינורות משתקף במים
    g.globalCompositeOperation = 'lighter'; g.lineWidth = lerp(1, 3, near);
    for (const p of pipes) if (p.amp > 0.05) {
      const x = pipeX(p) + (pipeX(p) - width / 2) * near * 0.5 + Math.sin(r * 1.9 + millis() / 500 + p.wob) * (3 + near * 12), half = 3 + near * 13; let a = Math.round((x - half - pts[0][0]) / (pts[N][0] - pts[0][0]) * N), b = Math.round((x + half - pts[0][0]) / (pts[N][0] - pts[0][0]) * N);
      a = constrain(a, 0, N); b = constrain(Math.max(b, a + 1), 0, N); if (b <= a) continue;
      g.strokeStyle = tone(p.s, p.amp * 0.5 * (1 - near * 0.65)); g.beginPath(); g.moveTo(pts[a][0], pts[a][1]); for (let i = a + 1; i <= b; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }
}
function label(t, y, size, a = 1) { noStroke(); fill(255, 255 * a); textAlign(CENTER, CENTER); textSize(size); drawingContext.font = `${size > 40 ? 600 : 500} ${size}px GSans, system-ui, sans-serif`; drawingContext.direction = 'rtl'; text(t, width / 2, y); }
function drawText() {
  if (mode === 'idle') { label('עוגב הים', height * 0.17, constrain(width * 0.09, 40, 86)); label('הגלים דוחפים אוויר. 35 צינורות עונים.', height * 0.17 + 66, constrain(width * 0.036, 15, 20), 0.85); return; }
  label(mode === 'live' ? stamp + ', ' + sky.clock + ', ' + dayWord(sky.sun) : stamp, height * 0.035, 17);
  const learning = eye && millis() - eye.born < 3000, credit = mode === 'hand' ? '' : mode === 'live' && liveAt ? ' · Open-Meteo, ' + liveAt : ' · Open-Meteo';
  label(eye && eye.dark ? 'המצלמה חשוכה מדי. נסי הקלטה מהיום או חוף אחר' : learning ? 'לומדת את המים...' : 'גובה ' + sea.h.toFixed(1) + ' מ׳ · מחזור ' + sea.t.toFixed(1) + ' שניות' + credit, height * 0.035 + 23, 14, 0.7);
  if (millis() < noteUntil) label(note, height * 0.62, 18);
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); glowSize(); }
