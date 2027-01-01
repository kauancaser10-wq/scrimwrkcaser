# Scrimwrkcaser

<!DOCTYPE html>

<html lang="pt-BR">

<head>

  <meta charset="UTF-8" />

  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <title>Scrim Database — LoL / Wild Rift</title>

  <style>

    :root {

      --bg: #0b0e14;

      --card: #141923;

      --card-hover: #1a2130;

      --border: #252f42;

      --text: #e6edf3;

      --muted: #8b9bb4;

      --accent: #3b82f6;

      --blue: #38bdf8;

      --red: #f87171;

      --win: #34d399;

      --loss: #fb7185;

      --warn: #f59e0b;

    }



    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }

    body { background: var(--bg); color: var(--text); padding: 16px; line-height: 1.5; }

    .container { max-width: 1160px; margin: 0 auto; }



    header {

      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;

      gap: 12px; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid var(--border);

    }

    header h1 { font-size: 1.5rem; }

    header span { color: var(--blue); }

    .actions { display: flex; gap: 8px; flex-wrap: wrap; }



    button {

      background: var(--accent); color: #fff; border: none; padding: 9px 14px;

      border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.86rem;

    }

    button.secondary { background: var(--card); border: 1px solid var(--border); color: var(--text); }

    button.danger {

      background: rgba(248, 113, 113, 0.15); color: var(--red);

      border: 1px solid rgba(248, 113, 113, 0.35); padding: 5px 10px; font-size: 0.8rem;

    }



    .alert-banner {

      background: rgba(245, 158, 11, 0.12);

      border: 1px solid rgba(245, 158, 11, 0.45);

      color: #fde68a;

      border-radius: 10px;

      padding: 12px 16px;

      margin-bottom: 18px;

      font-size: 0.9rem;

    }



    .stats-grid {

      display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));

      gap: 12px; margin-bottom: 20px;

    }

    .stat-card {

      background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px;

    }

    .stat-card .label { color: var(--muted); font-size: 0.78rem; text-transform: uppercase; }

    .stat-card .value { font-size: 1.7rem; font-weight: 700; margin-top: 4px; }

    .win { color: var(--win); }

    .blue { color: var(--blue); }

    .red { color: var(--red); }

    .warn { color: var(--warn); }



    .tabs {

      display: flex; gap: 8px; margin-bottom: 16px; border-bottom: 1px solid var(--border);

      padding-bottom: 10px; flex-wrap: wrap;

    }

    .tab-btn { background: transparent; color: var(--muted); }

    .tab-btn.active { background: var(--card); color: var(--text); border: 1px solid var(--border); }



    .panel {

      display: none; background: var(--card); border: 1px solid var(--border);

      border-radius: 12px; padding: 18px;

    }

    .panel.active { display: block; }



    form .grid {

      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));

      gap: 12px; margin-bottom: 12px;

    }

    label.field { display: flex; flex-direction: column; gap: 5px; font-size: 0.84rem; color: var(--muted); }

    input, select, textarea {

      background: var(--bg); border: 1px solid var(--border); color: var(--text);

      padding: 10px 12px; border-radius: 8px; font-size: 0.92rem;

    }

    .hint { font-size: 0.78rem; color: var(--muted); margin-bottom: 12px; }



    .search-bar { width: 100%; max-width: 320px; margin-bottom: 12px; }

    .table-wrap { overflow-x: auto; }

    table { width: 100%; border-collapse: collapse; min-width: 760px; }

    th, td { padding: 11px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }

    th { color: var(--muted); font-size: 0.76rem; text-transform: uppercase; }

    tr:hover td { background: var(--card-hover); }



    .badge {

      display: inline-block; padding: 2px 7px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;

    }

    .badge.win { background: rgba(52, 211, 153, 0.16); color: var(--win); }

    .badge.loss { background: rgba(251, 113, 133, 0.16); color: var(--loss); }

    .badge.blue { background: rgba(56, 189, 248, 0.16); color: var(--blue); }

    .badge.red { background: rgba(248, 113, 113, 0.16); color: var(--red); }

    .badge.warn { background: rgba(245, 158, 11, 0.18); color: var(--warn); }



    .scrim-card {

      background: var(--bg); border: 1px solid var(--border); border-radius: 10px;

      padding: 14px; margin-bottom: 12px;

    }

    .scrim-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }

    .draft-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.86rem; }

    @media (max-width: 640px) { .draft-row { grid-template-columns: 1fr; } }

    .draft-box { background: var(--card); padding: 10px; border-radius: 8px; border: 1px solid var(--border); }

    .draft-box strong { display: block; font-size: 0.76rem; color: var(--muted); text-transform: uppercase; margin-bottom: 3px; }

    .empty { text-align: center; color: var(--muted); padding: 28px 12px; }

  </style>

</head>

<body>

  <div class="container">

    <header>

      <div>

        <h1><span>SCRIM</span> DATABASE</h1>

        <small style="color: var(--muted);">Picks, Bans, Aparição, Taxa de Ban e Contra-Problemas</small>

      </div>

      <div class="actions">

        <button class="secondary" onclick="exportData()">Exportar JSON</button>

        <button class="secondary" onclick="document.getElementById('importFile').click()">Importar JSON</button>

        <input type="file" id="importFile" accept=".json" style="display:none" onchange="importData(event)" />

      </div>

    </header>



    <div id="nemesisBanner" class="alert-banner" style="display:none;"></div>



    <div class="stats-grid">

      <div class="stat-card"><div class="label">Scrims</div><div class="value" id="statTotal">0</div></div>

      <div class="stat-card"><div class="label">Win Rate Geral</div><div class="value win" id="statWR">0%</div></div>

      <div class="stat-card"><div class="label">WR Azul</div><div class="value blue" id="statBlueWR">0%</div></div>

      <div class="stat-card"><div class="label">WR Vermelho</div><div class="value red" id="statRedWR">0%</div></div>

    </div>



    <div class="tabs">

      <button class="tab-btn active" onclick="openTab('register', this)">+ Registrar Scrim</button>

      <button class="tab-btn" onclick="openTab('champs', this)">Campeões & Aparição</button>

      <button class="tab-btn" onclick="openTab('problems', this)">Problemas no Contra</button>

      <button class="tab-btn" onclick="openTab('history', this)">Histórico</button>

    </div>



    <section id="tab-register" class="panel active">

      <form onsubmit="addScrim(event)">

        <div class="grid">

          <label class="field">Data <input type="date" id="date" required /></label>

          <label class="field">Adversário <input type="text" id="opponent" placeholder="Ex: Team Alpha" required /></label>

          <label class="field">Lado

            <select id="side">

              <option value="Azul">Azul</option>

              <option value="Vermelho">Vermelho</option>

            </select>

          </label>

          <label class="field">Resultado

            <select id="result">

              <option value="Vitória">Vitória</option>

              <option value="Derrota">Derrota</option>

            </select>

          </label>

        </div>



        <p class="hint">Separe por vírgula. Ex: <strong>Gwen, Hecarim, Aatrox, Smolder, Lulu</strong></p>



        <div class="grid">

          <label class="field">Nossos Picks <input type="text" id="ourPicks" required /></label>

          <label class="field">Picks Adversários <input type="text" id="enemyPicks" /></label>

        </div>

        <div class="grid">

          <label class="field">Nossos Bans <input type="text" id="ourBans" /></label>

          <label class="field">Bans Adversários <input type="text" id="enemyBans" /></label>

        </div>

        <label class="field" style="margin-bottom: 14px;">Observações <textarea id="notes" rows="2"></textarea></label>

        <button type="submit">Salvar Scrim</button>

      </form>

    </section>



    <section id="tab-champs" class="panel">

      <input type="text" class="search-bar" id="champSearch" placeholder="Buscar campeão..." oninput="renderAll()" />

      <div class="table-wrap">

        <table>

          <thead>

            <tr>

              <th>Campeão</th>

              <th>Nossos Picks</th>

              <th>WR Nosso</th>

              <th>Aparição (P+B %)</th>

              <th>Taxa de Ban %</th>

              <th>Derrotas Contra</th>

              <th>Status</th>

            </tr>

          </thead>

          <tbody id="champsBody"></tbody>

        </table>

      </div>

    </section>



    <section id="tab-problems" class="panel">

      <p class="hint">Campeões inimigos que mais causaram derrotas (destaque automático a partir de <strong>3 derrotas</strong>).</p>

      <div class="table-wrap">

        <table>

          <thead>

            <tr>

              <th>Campeão Inimigo</th>

              <th>Jogos Contra</th>

              <th>Derrotas Contra</th>

              <th>Win Rate Contra</th>

              <th>Prioridade</th>

            </tr>

          </thead>

          <tbody id="problemsBody"></tbody>

        </table>

      </div>

    </section>



    <section id="tab-history" class="panel">

      <div id="historyList"></div>

    </section>

  </div>



  <script>

    const KEY = 'scrim_db_v2';

    let scrims = JSON.parse(localStorage.getItem(KEY) || '[]');

    document.getElementById('date').valueAsDate = new Date();



    const parseList = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase());



    function save() {

      localStorage.setItem(KEY, JSON.stringify(scrims));

      renderAll();

    }



    function openTab(name, btn) {

      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

      document.getElementById('tab-' + name).classList.add('active');

      btn.classList.add('active');

    }



    function addScrim(e) {

      e.preventDefault();

      scrims.unshift({

        id: Date.now(),

        date: document.getElementById('date').value,

        opponent: document.getElementById('opponent').value.trim(),

        side: document.getElementById('side').value,

        result: document.getElementById('result').value,

        ourPicks: parseList(document.getElementById('ourPicks').value),

        enemyPicks: parseList(document.getElementById('enemyPicks').value),

        ourBans: parseList(document.getElementById('ourBans').value),

        enemyBans: parseList(document.getElementById('enemyBans').value),

        notes: document.getElementById('notes').value.trim()

      });

      save();

      e.target.reset();

      document.getElementById('date').valueAsDate = new Date();

      alert('Scrim salva!');

    }



    function deleteScrim(id) {

      if (!confirm('Excluir esta scrim?')) return;

      scrims = scrims.filter(s => s.id !== id);

      save();

    }



    function renderAll() {

      const total = scrims.length;

      const wins = scrims.filter(s => s.result === 'Vitória').length;

      const blue = scrims.filter(s => s.side === 'Azul');

      const red = scrims.filter(s => s.side === 'Vermelho');



      document.getElementById('statTotal').textContent = total;

      document.getElementById('statWR').textContent = total ? Math.round((wins / total) * 100) + '%' : '0%';

      document.getElementById('statBlueWR').textContent = blue.length ? Math.round((blue.filter(s => s.result === 'Vitória').length / blue.length) * 100) + '%' : '0%';

      document.getElementById('statRedWR').textContent = red.length ? Math.round((red.filter(s => s.result === 'Vitória').length / red.length) * 100) + '%' : '0%';



      const map = {};

      const ensure = n => map[n] || (map[n] = {

        name: n, ourPicks: 0, ourWins: 0,

        gamesBanned: 0, gamesAppeared: 0,

        enemyGames: 0, enemyLosses: 0

      });



      scrims.forEach(s => {

        const isWin = s.result === 'Vitória';

        const appearedInGame = new Set();

        const bannedInGame = new Set();



        s.ourPicks.forEach(c => {

          const o = ensure(c);

          o.ourPicks++;

          if (isWin) o.ourWins++;

          appearedInGame.add(c);

        });



        s.enemyPicks.forEach(c => {

          const o = ensure(c);

          o.enemyGames++;

          if (!isWin) o.enemyLosses++;

          appearedInGame.add(c);

        });



        [...s.ourBans, ...s.enemyBans].forEach(c => {

          ensure(c);

          bannedInGame.add(c);

          appearedInGame.add(c);

        });



        appearedInGame.forEach(c => map[c].gamesAppeared++);

        bannedInGame.forEach(c => map[c].gamesBanned++);

      });



      const allChamps = Object.values(map);

      const alerts = allChamps.filter(c => c.enemyLosses >= 3).sort((a, b) => b.enemyLosses - a.enemyLosses);

      const banner = document.getElementById('nemesisBanner');

      if (alerts.length) {

        banner.style.display = 'block';

        banner.innerHTML = '⚠️ <strong>Alerta de Contra:</strong> ' +

          alerts.map(a => `${a.name} (${a.enemyLosses} derrotas contra)`).join(' • ');

      } else {

        banner.style.display = 'none';

      }



      const q = (document.getElementById('champSearch').value || '').toLowerCase();

      const filtered = allChamps

        .filter(c => c.name.toLowerCase().includes(q))

        .sort((a, b) => b.gamesAppeared - a.gamesAppeared);



      document.getElementById('champsBody').innerHTML = filtered.length ? filtered.map(c => {

        const wr = c.ourPicks ? Math.round((c.ourWins / c.ourPicks) * 100) + '%' : '-';

        const appPct = total ? Math.round((c.gamesAppeared / total) * 100) + '%' : '0%';

        const banPct = total ? Math.round((c.gamesBanned / total) * 100) + '%' : '0%';

        const status = c.enemyLosses >= 3

          ? `<span class="badge warn">PERIGO (${c.enemyLosses}D)</span>`

          : (c.gamesBanned / (total || 1) >= 0.5 ? `<span class="badge red">BAN PRIORITÁRIO</span>` : `<span class="badge blue">NORMAL</span>`);

        return `

          <tr>

            <td><strong>${c.name}</strong></td>

            <td>${c.ourPicks}</td>

            <td>${wr}</td>

            <td>${appPct}</td>

            <td>${banPct}</td>

            <td class="${c.enemyLosses >= 3 ? 'warn' : ''}">${c.enemyLosses}</td>

            <td>${status}</td>

          </tr>

        `;

      }).join('') : '<tr><td colspan="7" class="empty">Sem dados ainda.</td></tr>';



      const problems = allChamps.filter(c => c.enemyGames > 0).sort((a, b) => b.enemyLosses - a.enemyLosses);

      document.getElementById('problemsBody').innerHTML = problems.length ? problems.map(c => {

        const wrAgainst = Math.round(((c.enemyGames - c.enemyLosses) / c.enemyGames) * 100) + '%';

        const prio = c.enemyLosses >= 3 ? '<span class="badge warn">ALTA — CONSIDERAR BAN</span>' : '<span class="badge blue">MONITORAR</span>';

        return `

          <tr>

            <td><strong>${c.name}</strong></td>

            <td>${c.enemyGames}</td>

            <td class="red"><strong>${c.enemyLosses}</strong></td>

            <td>${wrAgainst}</td>

            <td>${prio}</td>

          </tr>

        `;

      }).join('') : '<tr><td colspan="5" class="empty">Nenhum campeão inimigo registrado ainda.</td></tr>';



      document.getElementById('historyList').innerHTML = scrims.length ? scrims.map(s => `

        <div class="scrim-card">

          <div class="scrim-header">

            <div>

              <strong>vs ${s.opponent}</strong>

              <span style="color:var(--muted); margin-left:6px; font-size:0.84rem;">${s.date}</span>

              <span class="badge ${s.side === 'Azul' ? 'blue' : 'red'}">${s.side}</span>

              <span class="badge ${s.result === 'Vitória' ? 'win' : 'loss'}">${s.result}</span>

            </div>

            <button class="danger" onclick="deleteScrim(${s.id})">Excluir</button>

          </div>

          <div class="draft-row">

            <div class="draft-box">

              <strong>Nossos Picks</strong>${s.ourPicks.join(', ') || '-'}

              <strong style="margin-top:6px;">Nossos Bans</strong>${s.ourBans.join(', ') || '-'}

            </div>

            <div class="draft-box">

              <strong>Picks Inimigos</strong>${s.enemyPicks.join(', ') || '-'}

              <strong style="margin-top:6px;">Bans Inimigos</strong>${s.enemyBans.join(', ') || '-'}

            </div>

          </div>

          ${s.notes ? `<p style="margin-top:8px; font-size:0.84rem; color:var(--muted);">Obs: ${s.notes}</p>` : ''}

        </div>

      `).join('') : '<div class="empty">Nenhuma scrim registrada.</div>';

    }



    function exportData() {

      const a = document.createElement('a');

      a.href = URL.createObjectURL(new Blob([JSON.stringify(scrims, null, 2)], { type: 'application/json' }));

      a.download = 'scrims_backup.json';

      a.click();

    }



    function importData(ev) {

      const f = ev.target.files[0];

      if (!f) return;

      const r = new FileReader();

      r.onload = e => {

        try {

          const d = JSON.parse(e.target.result);

          if (Array.isArray(d)) { scrims = d; save(); alert('Backup importado!'); }

        } catch { alert('JSON inválido.'); }

      };

      r.readAsText(f);

    }



    renderAll();

  </script>

</body>

</html>

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://scrimwrkcaser.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/05246432-88ab-5489-9cd6-56e916c1b4ba).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
