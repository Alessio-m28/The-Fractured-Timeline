#!/usr/bin/env node
/**
 * Test de fumée de The Fractured Timeline.
 *
 * Sert le build autonome index.html, pilote Chromium et vérifie qu'aucune
 * exception ne casse le jeu dans les parcours courants : chargement, panneaux,
 * esquive, frappe, boule, énigme, boss, trois donjons, export/import.
 *
 * Usage : python3 build.py && node tests/smoke.mjs
 * Échec si : exception JS (pageerror), bandeau #errb, ou étape fonctionnelle cassée.
 */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(url.pathname);
    if (p === '/') p = '/index.html';
    const file = path.resolve(ROOT, '.' + p);
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { 'content-type': 'text/plain' }).end('forbidden');
      return;
    }
    const body = await readFile(file);
    res.writeHead(200, {
      'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store'
    });
    res.end(body);
  } catch {
    // assets/ n'existe pas : les 45 sondes d'art.js passent ici, c'est attendu.
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required']
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();

const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error('  pageerror:', e.message);
});
// Les confirm()/alert() du jeu (import, redémarrage) sont acceptés d'office.
page.on('dialog', (d) => d.accept());

const consoleErrors = [];
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  const t = m.text();
  // 404 des assets optionnels et favicon : connus, hors périmètre du test.
  if (/assets\/|favicon|status of 404/i.test(t)) return;
  consoleErrors.push(t);
});

async function clean(where) {
  if (errors.length) {
    throw new Error(`${where} : exception JS — ${errors.slice(-3).join(' | ')}`);
  }
  const banner = await page.evaluate(() => {
    const b = document.getElementById('errb');
    return b ? b.textContent : null;
  });
  if (banner) throw new Error(`${where} : bandeau d'erreur — ${banner}`);
}

const results = [];
async function step(name, fn) {
  const t = Date.now();
  try {
    await fn();
    await clean(name);
    results.push({ name, ok: true });
    console.log(`  ok   ${name} (${Date.now() - t} ms)`);
  } catch (e) {
    e.step = name;
    throw e;
  }
}

const isOpen = '#dlg:not([hidden])';

try {
  await step('chargement de la timeline', async () => {
    await page.goto(`${base}/index.html`, { waitUntil: 'load' });
    await page.waitForSelector('#tl .node', { timeout: 15000 });
    const n = await page.locator('#tl .node').count();
    if (n !== 21) throw new Error(`21 donjons attendus, ${n} cartes`);
    // Prologue du premier lancement : « Touche pour continuer ».
    for (let i = 0; i < 12 && (await page.locator(isOpen).count()); i++) {
      await page.click('#dlg', { position: { x: 30, y: 30 } });
      await page.waitForTimeout(100);
    }
    if (await page.locator(isOpen).count()) throw new Error('le prologue ne se ferme pas');
  });

  const panels = [
    ['inventaire', 'openInv()'],
    ['succès', 'showAch()'],
    ['journal', 'showJournal()'],
    ['boutique', 'showShop()'],
    ['bestiaire', 'Best.show()'],
    ['galerie des fins', 'FinS.gallery()'],
    ['réglages', 'panel(false)'],
    ['sauvegarde', 'saveDlg()']
  ];
  for (const [name, code] of panels) {
    await step(`panneau ${name}`, async () => {
      const r = await page.evaluate((c) => {
        try {
          eval(c);
          const d = document.getElementById('dlg');
          return !!(d && !d.hidden && d.querySelector('.box'));
        } catch (e) {
          return 'erreur: ' + e.message;
        }
      }, code);
      if (r !== true) throw new Error(String(r));
      await page.waitForTimeout(80);
      await page.evaluate(() => {
        const d = document.getElementById('dlg');
        if (d) {
          d.hidden = true;
          d.onclick = null;
          d.innerHTML = '';
        }
      });
    });
  }

  await step('entrée dans le donjon I', async () => {
    await page.evaluate(() => {
      document.getElementById('tl').hidden = true;
      document.getElementById('ctl').hidden = false;
      enter(0);
    });
    // rdLoad() affiche l'écran de chargement et met le jeu en pause : on l'attend.
    await page.waitForTimeout(300);
    await page.waitForFunction(() => !RD.lw, null, { timeout: 20000 });
    await page.evaluate(() => {
      G.cin = null;
      G.paused = false;
    });
    await page.waitForTimeout(150);
    const st = await page.evaluate(() => ({
      d: G.d,
      r: G.r,
      e: G.room.e.length,
      w: document.getElementById('c').width
    }));
    if (st.d !== 0 || st.r !== 0) throw new Error(`état inattendu ${JSON.stringify(st)}`);
    if (!(st.e > 0)) throw new Error('aucun ennemi dans la salle');
    if (!(st.w > 0)) throw new Error('canvas sans largeur');
    // v92 : le tutoriel s'ouvre à la première salle et se coupe par « Passer ».
    await page.waitForSelector('#tuto:not([hidden])', { timeout: 5000 });
    const first = await page.locator('#tuto .tt').textContent();
    if (first !== 'Frappe') throw new Error(`tutoriel : « ${first} » au lieu de « Frappe »`);
    await page.click('#tuto .ts');
    const tutOff = await page.evaluate(() => S.tut === 1 && document.getElementById('tuto').hidden);
    if (!tutOff) throw new Error("le tutoriel ne se ferme pas avec Passer");
  });

  await step('esquive ×5', async () => {
    for (let i = 0; i < 5; i++) {
      // Attendre le cooldown en temps de jeu : la boucle plafonne dt à 50 ms.
      await page.waitForFunction(() => G && !G.paused && G.p.dc <= 0, null, { timeout: 20000 });
      await page.keyboard.press('q');
      const ok = await page.evaluate(
        () =>
          new Promise((r) => {
            let n = 0;
            const f = () => {
              if (G && G.p.dash > 0) return r(true);
              if (++n > 40) return r(false);
              requestAnimationFrame(f);
            };
            f();
          })
      );
      if (!ok) throw new Error(`esquive ${i + 1} non déclenchée`);
    }
  });

  await step('frappe à la souris', async () => {
    await page.waitForFunction(() => G && !G.paused && G.p.cd <= 0, null, { timeout: 20000 });
    const b = await page.locator('#c').boundingBox();
    if (!b) throw new Error('canvas introuvable');
    await page.mouse.click(b.x + b.width * 0.62, b.y + b.height * 0.5);
    const ok = await page.evaluate(
      () =>
        new Promise((r) => {
          let n = 0;
          const f = () => {
            if (G && G.p.pa) return r(true);
            if (++n > 40) return r(false);
            requestAnimationFrame(f);
          };
          f();
        })
    );
    if (!ok) throw new Error('aucune attaque déclenchée');
  });

  await step("boule à l'endurance", async () => {
    await page.waitForFunction(() => G && !G.paused && G.p.cd <= 0 && G.p.en >= 25, null, { timeout: 20000 });
    const b = await page.locator('#c').boundingBox();
    await page.mouse.click(b.x + b.width * 0.55, b.y + b.height * 0.45, { button: 'right' });
    const en = await page.evaluate(
      () =>
        new Promise((r) => {
          let n = 0;
          const f = () => {
            if (G && G.p.en < 100) return r(G.p.en);
            if (++n > 40) return r(-1);
            requestAnimationFrame(f);
          };
          f();
        })
    );
    if (en < 0) throw new Error("la boule n'a pas consommé d'endurance");
  });

  await step('énigme', async () => {
    await page.evaluate(() => {
      startRoom(1);
      G.cin = null;
      G.paused = false;
    });
    await page.waitForTimeout(250);
    const has = await page.evaluate(() => !!(G.room.pz && G.room.pz.sw && G.room.pz.sw.length));
    if (!has) throw new Error('pas de runes dans la salle 2');
    await page.evaluate(() => pzHit(G.room.pz.sw[0]));
    await page.waitForTimeout(120);
    await page.evaluate(() => pzSolve());
    const done = await page.evaluate(() => !!(G.room.pz && G.room.pz.done && G.room.ch));
    if (!done) throw new Error("l'énigme ne se termine pas");
  });

  await step('boss vaincu', async () => {
    await page.evaluate(() => {
      startRoom(5);
      G.cin = null;
      G.paused = false;
    });
    await page.waitForTimeout(350);
    const r = await page.evaluate(() => {
      const b = G.room.bs;
      if (!b) return 'aucun boss';
      hit(b, b.hp * 10, 1, 0);
      return G.bossDead === 1 ? 'ok' : 'bossDead=' + G.bossDead;
    });
    if (r !== 'ok') throw new Error(r);
  });

  await step('trois donjons', async () => {
    for (const d of [1, 2, 3]) {
      await page.evaluate((i) => {
        enter(i);
        G.cin = null;
        G.paused = false;
      }, d);
      await page.waitForTimeout(350);
      const st = await page.evaluate(() => ({
        d: G.d,
        r: G.r,
        w: document.getElementById('c').width
      }));
      if (st.d !== d) throw new Error(`donjon ${d} non chargé (${st.d})`);
      if (!(st.w > 0)) throw new Error(`canvas vide dans le donjon ${d}`);
    }
  });

  await step('export puis import de la sauvegarde', async () => {
    const code = await page.evaluate(() => {
      const o = svDec(svEnc(S));
      o.gold = 123456789;
      return svEnc(o);
    });
    await page.evaluate(() => saveDlg());
    const shown = await page.locator('#svo').inputValue();
    if (!shown.startsWith('TFT1:')) throw new Error('export vide ou invalide');
    const loaded = page.waitForEvent('load', { timeout: 15000 });
    await page.fill('#svi', code);
    await page.click('#svi2');
    await loaded;
    await page.waitForSelector('#tl .node', { timeout: 15000 });
    const gold = await page.evaluate(() => S.gold);
    if (!(gold >= 123456789)) throw new Error('sauvegarde non restaurée (or ' + gold + ')');
  });

  console.log(`\n${results.length} étapes OK`);
  if (consoleErrors.length) {
    console.log(`console : ${consoleErrors.length} erreur(s) hors périmètre — ${consoleErrors.slice(0, 3).join(' | ')}`);
  }
  await browser.close();
  server.closeAllConnections?.();
  server.close();
} catch (e) {
  console.error(`\nÉCHEC — ${e.step || 'test'} : ${e.message}`);
  if (errors.length) console.error('Exceptions JS :\n - ' + errors.join('\n - '));
  if (consoleErrors.length) console.error('Console :\n - ' + consoleErrors.join('\n - '));
  try {
    await mkdir(path.join(ROOT, 'test-results'), { recursive: true });
    await page.screenshot({ path: path.join(ROOT, 'test-results', 'smoke-failure.png'), fullPage: true });
    console.error('Capture : test-results/smoke-failure.png');
  } catch {
    /* capture best-effort */
  }
  await browser.close().catch(() => {});
  server.closeAllConnections?.();
  server.close();
  process.exit(1);
}
