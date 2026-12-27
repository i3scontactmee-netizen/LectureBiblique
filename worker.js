class E extends Error { constructor(c, m) { super(m); this.c = c; } }

const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const dn = s => Date.parse(s + 'T00:00:00Z') / 864e5;
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(dn(s));
const today = (tz = 1) => new Date(Date.now() + tz * 36e5).toISOString().slice(0, 10);

async function sha(t) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function purge(db, t) {
  await db.batch([
    db.prepare('DELETE FROM members WHERE challenge_id IN (SELECT id FROM challenges WHERE end < ?)').bind(t),
    db.prepare('DELETE FROM challenges WHERE end < ?').bind(t)
  ]);
}

async function pbkdf(pass, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256);
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}
const authTable = db => db.prepare('CREATE TABLE IF NOT EXISTS auth (account_id TEXT PRIMARY KEY, salt TEXT, pass TEXT, fails INTEGER DEFAULT 0, until INTEGER DEFAULT 0)').run();
const getAuth = (db, id) => db.prepare('SELECT * FROM auth WHERE account_id = ?').bind(id).first();
async function setPass(db, id, pass) {
  const salt = randomHex(16);
  await db.prepare('INSERT OR REPLACE INTO auth (account_id, salt, pass) VALUES (?, ?, ?)').bind(id, salt, await pbkdf(pass, salt)).run();
}
const goodPass = v => typeof v === 'string' && v.length >= 6 && v.length <= 72;

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    const p = u.pathname;

    // Si ce n'est pas une requête API, servir les fichiers statiques (index.html, manifest.json, etc.)
    if (!p.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    const db = env.DB;
    const tz = +(env.TZ_HOURS ?? 1);
    const resJson = (c, data, h = {}) => new Response(JSON.stringify(data), {
      status: c,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h }
    });

    try {
      if (!db) throw new E(500, 'Base de données D1 non liée (variable DB manquante)');
      const t = today(tz);

      const get = request.method === 'GET';
      const post = request.method === 'POST';

      let b = {};
      if (post) {
        const txt = await request.text();
        if (txt.length > (p === '/api/data' ? 4e5 : 1e4)) throw new E(413, 'Requête trop grande');
        try { b = JSON.parse(txt || '{}'); } catch { throw new E(400, 'JSON invalide'); }
      }

      const tok = request.headers.get('x-token');
      let me = null;
      if (tok) {
        const h = await sha(String(tok));
        me = await db.prepare('SELECT * FROM accounts WHERE hash = ?').bind(h).first();
      }
      const auth = () => { if (!me) throw new E(401, 'Compte requis ou expiré'); return me; };
      const total = c => dn(c.end) - dn(c.start) + 1;

      // 1. Liste des challenges
      if (get && p === '/api/challenges') {
        const q = u.searchParams;
        const type = q.get('type') || '';
        const country = (q.get('country') || '').toLowerCase();
        const city = (q.get('city') || '').toLowerCase();
        const { results } = await db.prepare(`
          SELECT c.*, COUNT(m.account_id) as n
          FROM challenges c LEFT JOIN members m ON c.id = m.challenge_id
          WHERE c.end >= ? GROUP BY c.id ORDER BY c.start ASC
        `).bind(t).all();
        const mineRows = me ? (await db.prepare('SELECT challenge_id FROM members WHERE account_id = ?').bind(me.id).all()).results : [];
        const mine = new Set(mineRows.map(r => r.challenge_id));
        return resJson(200, results
          .filter(c => (!type || c.type === type) && (!country || c.country.toLowerCase().includes(country)) && (!city || c.city.toLowerCase().includes(city)))
          .map(c => ({ id: c.id, type: c.type, title: c.title, book: c.book, cycles: c.cycles, start: c.start, end: c.end, country: c.country, city: c.city, n: c.n, total: total(c), mine: mine.has(c.id) }))
        );
      }

      if (['/api/accounts', '/api/login', '/api/me', '/api/update', '/api/delete-me'].includes(p)) await authTable(db);
      if (p === '/api/data' || p === '/api/delete-me') await db.prepare('CREATE TABLE IF NOT EXISTS userdata (account_id TEXT, kind TEXT, data TEXT, v INTEGER, PRIMARY KEY (account_id, kind))').run();

      // Mémo et Projet : chaque compte ne lit et n'écrit que ses propres données
      if (p === '/api/data') {
        const a = auth();
        const kind = get ? new URL(request.url).searchParams.get('kind') : b.kind;
        if (kind !== 'memo' && kind !== 'proj') throw new E(400, 'Type inconnu');
        const row = await db.prepare('SELECT data, v FROM userdata WHERE account_id = ? AND kind = ?').bind(a.id, kind).first();
        if (get) return resJson(200, row ? { data: row.data, v: row.v } : { data: '[]', v: 0 });
        let list; try { list = JSON.parse(b.data); } catch (e) { list = null; }
        if (!Array.isArray(list)) throw new E(400, 'Données invalides');
        if (b.data.length > 2e5) throw new E(413, 'Espace plein : supprimez des notes ou des projets');
        const v = row ? row.v : 0;
        if (b.v !== v) throw new E(409, 'Données modifiées ailleurs');
        await db.prepare('INSERT OR REPLACE INTO userdata (account_id, kind, data, v) VALUES (?, ?, ?, ?)').bind(a.id, kind, b.data, v + 1).run();
        return resJson(200, { v: v + 1 });
      }

      if (post && p === '/api/login') {
        const acc = await db.prepare('SELECT * FROM accounts WHERE LOWER(name) = LOWER(?)').bind(clean(b.username, 20)).first();
        const x = acc && await getAuth(db, acc.id);
        if (x && x.until > Date.now()) throw new E(429, 'Trop d’essais, réessayez dans 15 minutes.');
        if (!x || !goodPass(b.password) || await pbkdf(b.password, x.salt) !== x.pass) {
          if (x) await db.prepare('UPDATE auth SET fails = CASE WHEN fails >= 4 THEN 0 ELSE fails + 1 END, until = CASE WHEN fails >= 4 THEN ? ELSE 0 END WHERE account_id = ?').bind(Date.now() + 9e5, acc.id).run();
          throw new E(403, 'Nom d’utilisateur ou mot de passe incorrect');
        }
        const token = randomHex(24);
        await db.batch([
          db.prepare('UPDATE accounts SET hash = ? WHERE id = ?').bind(await sha(token), acc.id),
          db.prepare('UPDATE auth SET fails = 0, until = 0 WHERE account_id = ?').bind(acc.id)
        ]);
        return resJson(200, { token, username: acc.name });
      }
      if (get && p === '/api/me') {
        const a = auth();
        return resJson(200, { username: a.name, country: a.country, city: a.city, phone: a.phone, hasPassword: !!await getAuth(db, a.id) });
      }
      if (post && p === '/api/logout') {
        const a = auth();
        await db.prepare('UPDATE accounts SET hash = ? WHERE id = ?').bind(randomHex(32), a.id).run();
        return resJson(200, { ok: 1 });
      }
      if (post && p === '/api/update') {
        const a = auth(), x = await getAuth(db, a.id);
        const name = clean(b.username, 20), country = clean(b.country, 40), city = clean(b.city, 40);
        const phone = clean(b.phone, 20).replace(/[^\d+]/g, '');
        if (name.length < 3 || !country || !city) throw new E(400, 'Nom d’utilisateur (3 caractères minimum), pays et ville obligatoires');
        if (await db.prepare('SELECT id FROM accounts WHERE LOWER(name) = LOWER(?) AND id <> ?').bind(name, a.id).first()) throw new E(409, 'Ce nom d’utilisateur est déjà pris');
        if (b.password) {
          if (!goodPass(b.password)) throw new E(400, 'Mot de passe : 6 caractères minimum');
          if (x && await pbkdf(String(b.current), x.salt) !== x.pass) throw new E(403, 'Mot de passe actuel incorrect');
          await setPass(db, a.id, b.password);
        }
        await db.prepare('UPDATE accounts SET name = ?, country = ?, city = ?, phone = ? WHERE id = ?').bind(name, country, city, phone, a.id).run();
        return resJson(200, { username: name });
      }

      // 2. Création de compte
      if (post && p === '/api/accounts') {
        const name = clean(b.username, 20), country = clean(b.country, 40), city = clean(b.city, 40);
        const phone = clean(b.phone, 20).replace(/[^\d+]/g, '');
        if (name.length < 3 || !country || !city) throw new E(400, 'Nom d’utilisateur (3 caractères minimum), pays et ville obligatoires');
        // Un seul compte : refusé si ce navigateur possède déjà un compte valide, ou si le numéro de téléphone est déjà utilisé.
        const dev = ((request.headers.get('cookie') || '').match(/(?:^|;\s*)dev=([0-9a-f]{48})/) || [])[1];
        if (dev && await db.prepare('SELECT id FROM accounts WHERE hash = ?').bind(await sha(dev)).first()) throw new E(409, 'Un compte existe déjà sur cet appareil : un seul compte est autorisé.');
        if (phone.replace(/\D/g, '').length >= 6 && await db.prepare("SELECT id FROM accounts WHERE REPLACE(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '(', ''), ')', '') = ?").bind(phone).first()) throw new E(409, 'Un compte existe déjà avec ce numéro de téléphone : un seul compte est autorisé.');
        const count = await db.prepare('SELECT COUNT(*) as c FROM accounts').first('c');
        if (count > 20000) throw new E(503, 'Service saturé');
        const exists = await db.prepare('SELECT id FROM accounts WHERE LOWER(name) = LOWER(?)').bind(name).first();
        if (exists) throw new E(409, 'Ce nom d’utilisateur est déjà pris');
        if (!goodPass(b.password)) throw new E(400, 'Mot de passe : 6 caractères minimum');
        const id = crypto.randomUUID(), token = randomHex(24), hash = await sha(token);
        await db.prepare('INSERT INTO accounts (id, name, country, city, phone, hash, created, joined) VALUES (?, ?, ?, ?, ?, ?, ?, 0)')
          .bind(id, name, country, city, phone, hash, Date.now()).run();
        await setPass(db, id, b.password);
        return resJson(200, { token, username: name }, { 'set-cookie': `dev=${token}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax` });
      }

      // 3. Création de challenge
      if (post && p === '/api/challenges') {
        const a = auth();
        const type = ['nt', 'jean', 'cor', 'perso', 'livre', 'libre'].includes(b.type) ? b.type : '';
        const title = clean(b.title, 80), book = clean(b.book, 3).toUpperCase();
        const passages = clean(b.passages, 400);
        const cycles = Math.floor(+b.cycles);
        if (!(cycles >= 1) || cycles > 10) throw new E(400, 'Le nombre de lectures doit être compris entre 1 et 10');
        if (type === 'perso') {
          const ok = passages.split(';').length <= 10 && passages.split(';').every(x => {
            const q = x.match(/^([1-3A-Z]{3}) (\d{1,3})(?::(\d{1,3}))?-(\d{1,3})(?::(\d{1,3}))?$/);
            return q && +q[2] >= 1 && +q[4] >= +q[2] && (+q[2] < +q[4] || !q[3] || !q[5] || +q[3] <= +q[5]);
          });
          if (!ok) throw new E(400, 'Passages invalides');
        }
        if (!type || !title || !isDate(b.start) || !isDate(b.end)) throw new E(400, 'Type, intitulé et dates obligatoires');
        if (b.end < b.start || dn(b.end) - dn(b.start) > 399) throw new E(400, 'Période invalide (400 jours maximum)');
        if (b.end < t) throw new E(400, 'La date de fin est déjà passée');
        if (type === 'livre' && !/^[1-3A-Z]{3}$/.test(book)) throw new E(400, 'Livre invalide');
        const myCount = await db.prepare('SELECT COUNT(*) as c FROM challenges WHERE by_id = ?').bind(a.id).first('c');
        if (myCount >= 3) throw new E(400, 'Trois challenges maximum par compte');
        const id = crypto.randomUUID().slice(0, 8);
        const bk = type === 'livre' ? book : type === 'perso' ? passages : '';
        await db.batch([
          db.prepare('INSERT INTO challenges (id, type, title, book, cycles, start, end, country, city, by_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(id, type, title, bk, cycles, b.start, b.end, a.country, a.city, a.id),
          db.prepare('INSERT INTO members (challenge_id, account_id, done) VALUES (?, ?, 0)').bind(id, a.id),
          db.prepare('UPDATE accounts SET joined = 1 WHERE id = ?').bind(a.id)
        ]);
        const c = { id, type, title, book: bk, cycles, start: b.start, end: b.end, country: a.country, city: a.city };
        return resJson(200, { ...c, n: 1, total: total(c) });
      }

      // 4. Détail d'un challenge
      let m;
      if (get && (m = p.match(/^\/api\/challenges\/([\w-]+)$/))) {
        const c = await db.prepare('SELECT * FROM challenges WHERE id = ? AND end >= ?').bind(m[1], t).first();
        if (!c) throw new E(404, 'Challenge introuvable');
        const { results } = await db.prepare(`
          SELECT a.id, a.name, a.country, a.city, m.done
          FROM members m JOIN accounts a ON m.account_id = a.id
          WHERE m.challenge_id = ?
        `).bind(c.id).all();
        return resJson(200, {
          id: c.id, type: c.type, title: c.title, book: c.book, cycles: c.cycles, start: c.start, end: c.end, country: c.country, city: c.city,
          n: results.length, total: total(c),
          people: results.map(r => ({ username: r.name, country: r.country, city: r.city, done: r.done, me: !!me && me.id === r.id }))
        });
      }

      // 5. Adhérer ou valider une étape
      if (post && (m = p.match(/^\/api\/challenges\/([\w-]+)\/(join|step)$/))) {
        const a = auth();
        const c = await db.prepare('SELECT * FROM challenges WHERE id = ? AND end >= ?').bind(m[1], t).first();
        if (!c) throw new E(404, 'Challenge introuvable');
        if (m[2] === 'join') {
          await db.batch([
            db.prepare('INSERT OR IGNORE INTO members (challenge_id, account_id, done) VALUES (?, ?, 0)').bind(c.id, a.id),
            db.prepare('UPDATE accounts SET joined = 1 WHERE id = ?').bind(a.id)
          ]);
          return resJson(200, { ok: 1 });
        }
        const mem = await db.prepare('SELECT done FROM members WHERE challenge_id = ? AND account_id = ?').bind(c.id, a.id).first();
        if (!mem) throw new E(403, 'Adhérez d’abord au challenge');
        const tot = total(c), open = Math.min(tot, dn(t) - dn(c.start) + 1);
        if (mem.done >= open) throw new E(400, mem.done >= tot ? 'Déjà terminé' : 'La prochaine étape n’est pas encore ouverte');
        const nextDone = mem.done + 1;
        await db.prepare('UPDATE members SET done = ? WHERE challenge_id = ? AND account_id = ?').bind(nextDone, c.id, a.id).run();
        return resJson(200, { done: nextDone, total: tot });
      }

      // 6. Supprimer son compte
      if (post && p === '/api/delete-me') {
        const a = auth();
        await db.batch([
          db.prepare('DELETE FROM members WHERE account_id = ?').bind(a.id),
          db.prepare('DELETE FROM challenges WHERE id NOT IN (SELECT DISTINCT challenge_id FROM members)'),
          db.prepare('DELETE FROM auth WHERE account_id = ?').bind(a.id),
          db.prepare('DELETE FROM userdata WHERE account_id = ?').bind(a.id),
          db.prepare('DELETE FROM accounts WHERE id = ?').bind(a.id)
        ]);
        return resJson(200, { ok: 1 });
      }

      throw new E(404, 'Introuvable');
    } catch (e) {
      return resJson(e.c || 500, { error: e.c ? e.message : 'Erreur serveur' });
    }
  },

  // Tâche automatique (toutes les heures) : supprime les challenges terminés, puis les comptes sans challenge.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(purge(env.DB, today(+(env.TZ_HOURS ?? 1))));
  }
};
