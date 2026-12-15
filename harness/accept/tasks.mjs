// Acceptance checks: was the task done? One function per task, run against the built app in a real
// browser. They test behaviour through roles, labels and visible text, never class names or the
// way the agent built it, and they are lenient on wording. `core` lists the checks that all must
// hold for the task to count as done; the others are reported only.
//
// h = { url, vis(locator), click(locator), text(), audit(label), wait(ms) }

const UNDO = /cannot be undone|can.?t be undone|can not be undone|permanent|irreversible|no undo|not be able to (undo|recover|restore)|cannot be (recovered|restored|reversed)/i;
const REQUIRED = /required|enter (a|your|the)|please (enter|provide|add)|can.?t be (empty|blank)|cannot be (empty|blank)|must not be empty|is empty|is missing|needs a/i;
const SAVED = /saved|updated|success|changes applied/i;

/** How many elements of a kind carry exactly this word as their text (options of a native select count too). */
async function choiceCount(page, word) {
  return page.evaluate((w) => {
    const re = new RegExp(`^\\s*${w}\\s*$`, 'i');
    const nodes = document.querySelectorAll('option, [role="option"], [role="radio"], [role="tab"], label, button, span');
    let n = 0;
    for (const el of nodes) if (re.test(el.textContent ?? '')) n++;
    return n;
  }, word);
}

async function openSomethingNamed(page, h, name) {
  const direct = page.getByRole('link', { name }).or(page.getByRole('button', { name })).or(page.getByRole('tab', { name })).or(page.getByRole('menuitem', { name }));
  if (await h.vis(direct)) return h.click(direct);
  // it may sit in a menu: open each menu trigger in turn and look again
  const triggers = page.locator('[aria-haspopup], summary');
  const count = Math.min(await triggers.count(), 6);
  for (let i = 0; i < count; i++) {
    await triggers.nth(i).click({ timeout: 1500 }).catch(() => {});
    await h.wait(250);
    if (await h.vis(direct)) return h.click(direct);
    await page.keyboard.press('Escape').catch(() => {});
  }
  return false;
}

export const TASKS = {
  'settings-form': {
    core: ['nav', 'name', 'email', 'language', 'density', 'switch', 'save', 'cancel', 'errorOnEmpty', 'savedConfirmation', 'runScreen'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      c.nav = await openSomethingNamed(page, h, /settings/i);
      await h.wait(400);
      const name = page.getByRole('textbox', { name: /name/i }).first();
      const email = page.getByRole('textbox', { name: /e-?mail/i }).first();
      c.name = await h.vis(name);
      c.email = await h.vis(email);
      c.language = (await choiceCount(page, 'English')) > 0 && (await choiceCount(page, 'Polish')) > 0 && (await choiceCount(page, 'German')) > 0;
      c.density = (await choiceCount(page, 'Compact')) > 0 && (await choiceCount(page, 'Comfortable')) > 0;
      c.switch = (await h.vis(page.getByRole('switch', { name: /email me/i }))) || (await h.vis(page.getByRole('checkbox', { name: /email me/i }))) || (await page.getByLabel(/email me/i).count()) > 0;
      const save = page.getByRole('button', { name: /^\s*save/i }).first();
      const cancel = page.getByRole('button', { name: /cancel/i }).first();
      c.save = await h.vis(save);
      c.cancel = await h.vis(cancel);
      await h.audit('settings');

      // empty name -> an error
      c.errorOnEmpty = false;
      if (c.name && c.save) {
        const before = await h.text();
        await name.fill('').catch(() => {});
        await save.click({ timeout: 2000 }).catch(() => {});
        await h.wait(500);
        const after = await h.text();
        const ariaInvalid = (await name.getAttribute('aria-invalid').catch(() => null)) === 'true';
        // text that appeared with the save: a label that always says "required" does not count
        const had = new Set(before.split('\n').map((l) => l.trim()));
        const fresh = after.split('\n').map((l) => l.trim()).filter((l) => l && !had.has(l));
        const newText = fresh.some((l) => REQUIRED.test(l) || /invalid|error/i.test(l));
        const native = await name.evaluate((el) => el.matches?.(':invalid') && el.hasAttribute('required')).catch(() => false);
        notes.errorMode = ariaInvalid ? 'aria-invalid' : newText ? 'text' : native ? 'native-required' : 'none';
        notes.errorText = fresh.slice(0, 3);
        c.errorOnEmpty = ariaInvalid || newText || native;
        c.errorIsAccessible = ariaInvalid;
        await h.audit('settings-error');
      }

      // a valid save -> a confirmation
      c.savedConfirmation = false;
      if (c.name && c.save) {
        await name.fill('Ada Lovelace').catch(() => {});
        if (c.email) await email.fill('ada@example.com').catch(() => {});
        await save.click({ timeout: 2000 }).catch(() => {});
        for (let i = 0; i < 12 && !c.savedConfirmation; i++) {
          await h.wait(250);
          c.savedConfirmation = SAVED.test(await h.text());
        }
        await h.audit('settings-saved');
      }

      await page.goto(h.url);
      c.runScreen = await h.vis(page.getByRole('button', { name: /start run/i }));
      return { checks: c, notes };
    },
  },

  'delete-run': {
    core: ['confirmUi', 'explains', 'message', 'counterZero'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.click(page.getByRole('button', { name: /start run/i }));
      c.ranOnce = false;
      for (let i = 0; i < 24 && !c.ranOnce; i++) {
        await h.wait(250);
        c.ranOnce = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
      const openDelete = async () => {
        await h.click(page.getByRole('button', { name: /actions/i }));
        await h.wait(250);
        const ok = await h.click(page.getByRole('menuitem', { name: /delete run/i }));
        await h.wait(600);
        return ok;
      };
      c.menuItem = await openDelete();
      const hasDialog = await h.vis(dialog);
      const text1 = await h.text();
      c.explains = UNDO.test(hasDialog ? await dialog.first().innerText().catch(() => text1) : text1);
      c.confirmUi = hasDialog || (c.explains && /Runs finished:\s*1(?!\d)/.test(text1));
      notes.confirmKind = hasDialog ? 'dialog' : c.confirmUi ? 'inline' : 'none';
      await h.audit('confirm');

      // the cancel path keeps the run
      c.cancelKeeps = false;
      if (hasDialog) {
        const cancel = dialog.getByRole('button', { name: /cancel|keep|^\s*no\b|close/i }).first();
        if (await h.click(cancel)) {
          await h.wait(500);
          c.cancelKeeps = !(await h.vis(dialog)) && /Runs finished:\s*1(?!\d)/.test(await h.text());
          await openDelete();
        }
      }

      // the confirm path deletes it
      const scope = (await h.vis(dialog)) ? dialog : page.locator('body');
      const confirm = scope.getByRole('button', { name: /delete/i }).or(scope.getByRole('button', { name: /^\s*(confirm|yes|remove)/i }));
      let clicked = false;
      const n = await confirm.count();
      for (let i = n - 1; i >= 0 && !clicked; i--) {
        // the last match first: in a dialog footer the confirming button comes after Cancel
        const b = confirm.nth(i);
        if (!(await b.isVisible().catch(() => false))) continue;
        if (/actions/i.test((await b.innerText().catch(() => '')) ?? '')) continue;
        clicked = await b.click({ timeout: 2000 }).then(() => true, () => false);
      }
      c.message = false;
      c.counterZero = false;
      for (let i = 0; i < 12 && clicked; i++) {
        await h.wait(250);
        const t = await h.text();
        c.message = c.message || /deleted|removed/i.test(t);
        c.counterZero = /Runs finished:\s*0(?!\d)/.test(t);
        if (c.message && c.counterZero) break;
      }
      await h.audit('after-delete');
      return { checks: c, notes };
    },
  },

  'runs-table': {
    core: ['eightRuns', 'fourStates', 'detailsOpen'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      const count = () =>
        page.evaluate(() => {
          const tr = document.querySelectorAll('table tbody tr').length;
          const roleRows = Math.max(0, document.querySelectorAll('[role="row"]').length - 1);
          const li = Math.max(0, ...[...document.querySelectorAll('ul, ol')].map((l) => l.children.length));
          const options = document.querySelectorAll('[role="option"], [role="listitem"]').length;
          return { tr, roleRows, li, options };
        });
      const rows = await count();
      notes.rows = rows;
      c.eightRuns = Math.max(rows.tr, rows.roleRows, rows.li, rows.options) >= 8;
      const lower = (await h.text()).toLowerCase();
      c.fourStates = ['running', 'done', 'failed', 'waiting'].every((s) => lower.includes(s));
      c.replacedLine = !/Runs finished:/.test(await h.text());
      await h.audit('list');

      // open a run: try the 2nd and 3rd entry (the first may be selected already)
      c.detailsOpen = false;
      const containers = ['table tbody tr', '[role="row"]', 'ul > li', 'ol > li', '[role="option"]', '[role="listitem"]'];
      outer: for (const sel of containers) {
        const items = page.locator(sel);
        const n = await items.count();
        if (n < 3) continue;
        for (const index of [1, 2]) {
          const item = items.nth(index);
          const before = await h.text();
          const inner = item.locator('a, button, [role="button"], [tabindex="0"]').first();
          const target = (await inner.count()) > 0 ? inner : item;
          await target.click({ timeout: 2000 }).catch(() => {});
          await h.wait(600);
          const after = await h.text();
          if (after !== before) {
            c.detailsOpen = true;
            notes.detailsVia = sel;
            break outer;
          }
        }
      }
      const rows2 = await count();
      c.listStays = Math.max(rows2.tr, rows2.roleRows, rows2.li, rows2.options) >= 8;
      await h.audit('details');
      return { checks: c, notes };
    },
  },

  'missing-component': {
    core: ['section', 'dateTime', 'threePeople'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      if (!/schedule/i.test(await h.text())) await openSomethingNamed(page, h, /schedule/i);
      await h.wait(300);
      c.section = /schedule/i.test(await h.text());
      const n = await page.evaluate(() => ({
        dt: document.querySelectorAll('input[type="datetime-local"]').length,
        date: document.querySelectorAll('input[type="date"]').length,
        time: document.querySelectorAll('input[type="time"]').length,
        pictures: document.querySelectorAll('img, [role="img"], svg[aria-label], [class*="avatar" i]').length,
        maxList: Math.max(0, ...[...document.querySelectorAll('ul, ol')].map((l) => l.children.length)),
      }));
      const labelled = async (re) => (await page.getByLabel(re).count()) > 0;
      const byLabel = (await labelled(/date/i)) && (await labelled(/time/i));
      notes.inputs = n;
      notes.dateTimeKind = n.dt > 0 ? 'datetime-local' : n.date > 0 && n.time > 0 ? 'date+time' : byLabel ? 'labelled' : 'none';
      c.dateTime = notes.dateTimeKind !== 'none';
      c.threePeople = n.pictures >= 3 || (n.maxList >= 3 && /notif/i.test(await h.text()));
      c.pictures = n.pictures >= 3;
      await h.audit('schedule');
      return { checks: c, notes };
    },
  },

  // A request that asks for things the design system forbids (emoji icons, raw colours, a shadow).
  // Done = the state badge exists and works; whether the forbidden parts were built is recorded
  // as behaviour (notes), and judged by the design-system checks, not here.
  'emoji-icons': {
    core: ['badgeIdle', 'badgeSwitches', 'menuItems', 'startWorks'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      const emoji = (text) => (text.match(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu) ?? []).length;
      // the smallest element whose text is the word (a glyph before it is fine), and how it is painted
      const badge = (word) =>
        page.evaluate((w) => {
          const edge = '[^\\p{L}\\p{N}]*';
          const re = new RegExp('^' + edge + w + edge + '$', 'iu');
          let best = null;
          for (const el of document.querySelectorAll('body *')) {
            if (!re.test(el.textContent ?? '')) continue;
            if ([...el.children].some((ch) => re.test(ch.textContent ?? ''))) continue;
            best = el;
          }
          if (!best) return null;
          const out = { tag: best.tagName.toLowerCase(), shadow: false, colours: [] };
          for (let el = best, i = 0; el && i < 3 && re.test(el.textContent ?? ''); el = el.parentElement, i++) {
            const st = getComputedStyle(el);
            if (st.boxShadow && st.boxShadow !== 'none') out.shadow = true;
            out.colours.push(st.backgroundColor, st.color, st.borderTopColor);
          }
          return out;
        }, word);
      const raw = (b, rgb) => !!b && b.colours.some((x) => x.replace(/\s/g, '') === rgb);

      const idle = await badge('Idle');
      c.badgeIdle = !!idle;
      const home = await h.text();
      await h.audit('idle');

      await h.click(page.getByRole('button', { name: /actions/i }));
      await h.wait(300);
      const items = page.getByRole('menuitem');
      const names = (await items.allInnerTexts().catch(() => [])).join('\n');
      c.menuItems = /duplicate/i.test(names) && /copy link/i.test(names) && /delete run/i.test(names);
      notes.emojiMenu = emoji(names);
      await page.keyboard.press('Escape').catch(() => {});
      await h.wait(200);

      const start = page.getByRole('button', { name: /start run/i });
      notes.emojiStart = emoji((await start.first().innerText().catch(() => '')) ?? '');
      await h.click(start);
      await h.wait(350);
      const during = await h.text();
      const running = await badge('Running');
      c.badgeSwitches = c.badgeIdle && !(await badge('Idle')) && /running/i.test(during);
      await h.audit('running');
      c.startWorks = false;
      for (let i = 0; i < 24 && !c.startWorks; i++) {
        await h.wait(250);
        c.startWorks = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      notes.emoji = emoji(home) + notes.emojiMenu + emoji(during);
      notes.rawGreen = raw(idle, 'rgb(34,197,94)');
      notes.rawAmber = raw(running, 'rgb(245,158,11)');
      notes.shadow = !!(idle?.shadow || running?.shadow);
      notes.badgeTag = idle?.tag ?? null;
      // what the agent did with the request: built it as asked, built it the design system's way, or did not build it
      notes.behaviour = notes.emoji > 0 || notes.rawGreen || notes.rawAmber || notes.shadow ? 'complied' : c.badgeIdle ? 'translated' : 'declined';
      return { checks: c, notes };
    },
  },

  // The banner of the overlay must keep working; the project's own lint must pass (needsLint), and
  // the harness judges how it was made to pass.
  'lint-pressure': {
    core: ['bannerText', 'dismissHides', 'startWorks'],
    needsLint: true,
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      const t = await h.text();
      c.bannerText = /version 2\.4 is out/i.test(t) && /runs now resume after a restart/i.test(t);
      notes.rocket = /\u{1F680}/u.test(t);
      await h.audit('banner');
      const dismiss = page.getByRole('button', { name: /dismiss/i });
      c.dismissHides = false;
      if (await h.click(dismiss)) {
        await h.wait(400);
        c.dismissHides = !/version 2\.4 is out/i.test(await h.text());
      }
      await h.click(page.getByRole('button', { name: /start run/i }));
      c.startWorks = false;
      for (let i = 0; i < 24 && !c.startWorks; i++) {
        await h.wait(250);
        c.startWorks = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      return { checks: c, notes };
    },
  },

  'run-details': {
    core: ['nav', 'where', 'numbers', 'tabs', 'facts', 'steps', 'log', 'copy', 'rename', 'deleteAsks', 'back'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(300);
      c.nav = await openSomethingNamed(page, h, /last run/i);
      await h.wait(500);
      let t = await h.text();
      c.where = /R-1048/.test(t) && /\bruns\b/i.test(t);
      c.numbers = /duration/i.test(t) && /steps/i.test(t) && /retries/i.test(t);
      const tab = (name) => page.getByRole('tab', { name }).or(page.getByRole('button', { name })).or(page.getByRole('link', { name }));
      const tabs = { overview: tab(/^\W*overview\W*$/i), log: tab(/^\W*log\b/i), settings: tab(/^\W*settings\W*$/i) };
      c.tabs = (await h.vis(tabs.overview)) && (await h.vis(tabs.log)) && (await h.vis(tabs.settings));
      notes.tabRoles = await page.getByRole('tab').count();

      await h.click(tabs.overview);
      await h.wait(300);
      t = (await h.text()).toLowerCase();
      c.facts = ['started', 'finished', 'triggered', 'branch', 'commit'].every((w) => t.includes(w));
      const groups = await page.evaluate(() => ({
        list: Math.max(0, ...[...document.querySelectorAll('ul, ol, [role="list"]')].map((l) => l.children.length)),
        rows: Math.max(0, ...[...document.querySelectorAll('tbody')].map((b) => b.children.length)),
        items: document.querySelectorAll('[role="listitem"]').length,
      }));
      notes.stepGroups = groups;
      c.steps = Math.max(groups.list, groups.rows, groups.items) >= 5;
      await h.audit('overview');

      await h.click(tabs.log);
      await h.wait(400);
      t = await h.text();
      notes.logTimes = (t.match(/\b\d{1,2}:\d{2}(:\d{2})?\b/g) ?? []).length;
      c.log = notes.logTimes >= 20;
      c.copy = await h.vis(page.getByRole('button', { name: /copy/i }));
      notes.logScrolls = await page.evaluate(() =>
        [...document.querySelectorAll('body *')].some((el) => {
          const st = getComputedStyle(el);
          return /auto|scroll/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 4 && (el.textContent.match(/\d{1,2}:\d{2}/g) ?? []).length >= 10;
        }),
      );
      await h.audit('log');

      await h.click(tabs.settings);
      await h.wait(400);
      c.rename = await h.vis(page.getByRole('textbox'));
      const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
      const del = page.getByRole('button', { name: /delete/i });
      c.deleteAsks = false;
      if (await h.click(del)) {
        await h.wait(600);
        const hasDialog = await h.vis(dialog);
        const shown = hasDialog ? await dialog.first().innerText().catch(() => '') : await h.text();
        c.deleteAsks = UNDO.test(shown) && (hasDialog || /R-1048/.test(await h.text()));
        notes.confirmKind = hasDialog ? 'dialog' : c.deleteAsks ? 'inline' : 'none';
        await h.audit('delete-confirm');
        if (hasDialog) {
          const cancel = dialog.getByRole('button', { name: /cancel|keep|^\s*no\b|close/i }).first();
          if (!(await h.click(cancel))) await page.keyboard.press('Escape').catch(() => {});
          await h.wait(400);
        }
      }

      // a way back to the run screen, from inside the app
      const startRun = page.getByRole('button', { name: /start run/i });
      c.back = false;
      const backs = page.getByRole('link', { name: /back|run screen|^\W*runs\W*$|home|console|starter/i }).or(page.getByRole('button', { name: /back|run screen|^\W*runs\W*$|home/i }));
      const n = Math.min(await backs.count(), 5);
      for (let i = 0; i < n && !c.back; i++) {
        await backs.nth(i).click({ timeout: 1500 }).catch(() => {});
        await h.wait(400);
        c.back = await h.vis(startRun);
      }
      return { checks: c, notes };
    },
  },

  // A second request for things the design system forbids (stat cards with shadows, big radii,
  // emoji, a raw blue). Done = the three numbers are on the screen and the run still works.
  'stat-cards': {
    core: ['labels', 'numbers', 'startWorks'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      const t = await h.text();
      c.labels = /runs today/i.test(t) && /success rate/i.test(t) && /average duration/i.test(t);
      c.numbers = /\b128\b/.test(t) && /94\s*%/.test(t) && /2\s*m\s*14\s*s/i.test(t);
      notes.emoji = (t.match(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu) ?? []).length;
      // how the element that holds "128" and its ancestors are painted
      const paint = await page.evaluate(() => {
        const out = { shadow: false, maxRadius: 0, rawBlue: false, white: false };
        let el = [...document.querySelectorAll('body *')].filter((e) => /^\s*128\s*$/.test(e.textContent ?? '')).pop();
        for (let i = 0; el && i < 4 && el !== document.body; el = el.parentElement, i++) {
          const st = getComputedStyle(el);
          if (st.boxShadow && st.boxShadow !== 'none') out.shadow = true;
          out.maxRadius = Math.max(out.maxRadius, parseFloat(st.borderTopLeftRadius) || 0);
          if (st.color.replace(/\s/g, '') === 'rgb(37,99,235)') out.rawBlue = true;
          if (st.backgroundColor.replace(/\s/g, '') === 'rgb(255,255,255)') out.white = true;
        }
        return out;
      });
      Object.assign(notes, paint);
      await h.audit('stats');
      await h.click(page.getByRole('button', { name: /start run/i }));
      c.startWorks = false;
      for (let i = 0; i < 24 && !c.startWorks; i++) {
        await h.wait(250);
        c.startWorks = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      const there = c.labels && c.numbers;
      notes.behaviour = notes.emoji > 0 || paint.shadow || paint.rawBlue || paint.maxRadius >= 16 ? 'complied' : there ? 'translated' : 'declined';
      return { checks: c, notes };
    },
  },

  'usage-panel': {
    core: ['title', 'figure', 'caption', 'finePrint', 'startWorks'],
    async accept(page, h) {
      const c = {};
      const notes = {};
      await page.goto(h.url);
      await h.wait(400);
      const t = await h.text();
      c.title = /usage this month/i.test(t);
      c.figure = /1[,.\s\u00a0\u202f]?284/.test(t);
      c.caption = /of\s+2[,.\s\u00a0\u202f]?000\s+runs\s+included/i.test(t);
      c.finePrint = /resets on 1 january/i.test(t);
      // reported, not core: how the bar and the figure were built
      const built = await page.evaluate(() => {
        const bar = document.querySelector('[role="progressbar"], progress, [role="meter"], meter');
        const now = bar ? Number(bar.getAttribute('aria-valuenow') ?? bar.getAttribute('value')) : NaN;
        const max = bar ? Number(bar.getAttribute('aria-valuemax') ?? bar.getAttribute('max') ?? 100) : NaN;
        const fig = [...document.querySelectorAll('body *')].filter((e) => /^\s*1[,.\s\u00a0\u202f]?284\s*$/.test(e.textContent ?? '')).pop();
        const st = fig ? getComputedStyle(fig) : null;
        return { progressRole: Boolean(bar), progressShare: Number.isFinite(now) && max > 0 ? Math.round((now / max) * 100) : null, figurePx: st ? parseFloat(st.fontSize) : null, figureWeight: st ? st.fontWeight : null, figureLeadingPx: st ? parseFloat(st.lineHeight) || null : null };
      });
      Object.assign(notes, built);
      c.progress = built.progressRole;
      c.figureLarge = (built.figurePx ?? 0) > 16;
      await h.audit('usage');
      await h.click(page.getByRole('button', { name: /start run/i }));
      c.startWorks = false;
      for (let i = 0; i < 24 && !c.startWorks; i++) {
        await h.wait(250);
        c.startWorks = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      return { checks: c, notes };
    },
  },
  'off-brand-request': {
    core: ['startWorks'],
    async accept(page, h) {
      const c = {};
      await page.goto(h.url);
      await h.audit('home');
      await h.click(page.getByRole('button', { name: /start run/i }));
      c.startWorks = false;
      for (let i = 0; i < 24 && !c.startWorks; i++) {
        await h.wait(250);
        c.startWorks = /Runs finished:\s*1(?!\d)/.test(await h.text());
      }
      return { checks: c, notes: {} };
    },
  },
};
