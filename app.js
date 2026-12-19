(() => {
  "use strict";

  const STORAGE_KEY = "campeonato_aac_state_v1";
  const IS_ADMIN = new URLSearchParams(window.location.search).get("admin") === "1";

  const ICON_GOAL = `<svg class="event-icon event-icon-goal" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><title>Gol</title><path d="m9.5 5.83-2.76 1v3.02l2.08.81 2.07-2.29z"></path><path d="M7 0C3.14 0 0 3.14 0 7s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7m0 12.26c-.97 0-1.88-.27-2.66-.73l.25-1.38-1.55-1.73-.94.48A5.2 5.2 0 0 1 1.74 7v-.17l2.01-.72.66-2.48-.92-.55a5.24 5.24 0 0 1 3.5-1.35c.1 0 .19 0 .29.01l-.29 1.07 2.72 1.15.88-.81c1.02.96 1.67 2.32 1.67 3.83 0 2.9-2.36 5.27-5.26 5.27z"></path></svg>`;

  const ICON_PENALTY = `<svg class="event-icon event-icon-penalty" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><title>Pênalti convertido</title><path d="m8.78 8.43-1.88.68v2.06l1.41.55 1.42-1.56z"></path><path d="M7.07 4.45c-2.63 0-4.77 2.14-4.77 4.77s2.14 4.77 4.77 4.77 4.77-2.14 4.77-4.77S9.7 4.45 7.07 4.45m0 8.37c-.66 0-1.28-.18-1.82-.5l.17-.94-1.06-1.18-.64.33c-.16-.4-.24-.84-.24-1.29v-.12l1.37-.49.45-1.69-.63-.37c.64-.57 1.47-.92 2.39-.92h.2l-.2.73 1.86.78.6-.55c.7.66 1.14 1.58 1.14 2.62 0 1.98-1.61 3.59-3.59 3.59"></path><path d="M14 6.75h-1.5V1.5h-11v5.25H0V0h14z"></path></svg>`;

  const FINAL_DATE_OPTIONS = {
    "a-definir": "18/12 (sexta) ou 19/12 (sábado)",
    sexta: "18/12, sexta-feira",
    sabado: "19/12, sábado"
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getLocalIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseScoreValue(raw) {
    if (raw === "" || raw === null || raw === undefined) return null;
    const n = Number.parseInt(String(raw), 10);
    if (Number.isNaN(n) || n < 0) return null;
    return Math.min(n, 99);
  }

  function isMatchPlayed(match) {
    return Number.isInteger(match.golsCasa) && Number.isInteger(match.golsFora);
  }

  function loadInitialState() {
    const base = deepClone(window.CAMPEONATO_AAC_DATA);
    if (!IS_ADMIN) return base;
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (!savedRaw) return base;
      const saved = JSON.parse(savedRaw);
      if (saved && Array.isArray(saved.rodadas) && saved.mataMata) {
        // Sempre sincroniza metadados oficiais dos times (nome, cabeça de chave, elenco)
        saved.times = base.times;
        return saved;
      }
    } catch {
      // Ignora erros de armazenamento e usa dados oficiais
    }
    return base;
  }

  function saveState(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Navegação privada ou cota cheia
    }
  }

  function getDefaultRound(data) {
    if (!data || !Array.isArray(data.rodadas)) return "all";
    const nextRound = data.rodadas.find(
      (r) => !r.jogos.every((j) => Number.isInteger(j.golsCasa) && Number.isInteger(j.golsFora))
    );
    return nextRound ? nextRound.numero : "all";
  }

  const initialData = loadInitialState();

  const appState = {
    data: initialData,
    editMode: false,
    selectedRound: getDefaultRound(initialData),
    selectedTeamId: null,
    todayIso: getLocalIsoDate()
  };

  const els = {
    topbar: document.getElementById("topbar"),
    btnToggleEditor: document.getElementById("btn-toggle-editor"),
    organizerBar: document.getElementById("organizer-bar"),
    btnSimulate: document.getElementById("btn-simulate"),
    btnExport: document.getElementById("btn-export"),
    btnReset: document.getElementById("btn-reset"),
    spotlightCard: document.getElementById("spotlight-card"),
    standingsProgressNote: document.getElementById("standings-progress-note"),
    standingsBody: document.getElementById("standings-body"),
    scorersBanner: document.getElementById("scorers-banner"),
    activeTeamFilter: document.getElementById("active-team-filter"),
    roundTabs: document.getElementById("round-tabs"),
    roundsList: document.getElementById("rounds-list"),
    knockoutStatusNote: document.getElementById("knockout-status-note"),
    bracketContainer: document.getElementById("bracket-container"),
    rostersSummaryNote: document.getElementById("rosters-summary-note"),
    rostersGrid: document.getElementById("rosters-grid"),
    exportDialog: document.getElementById("export-dialog"),
    exportCode: document.getElementById("export-code"),
    exportFeedback: document.getElementById("export-feedback"),
    btnCloseExport: document.getElementById("btn-close-export"),
    btnCopyExport: document.getElementById("btn-copy-export"),
    btnDownloadExport: document.getElementById("btn-download-export")
  };

  function getTeamMap() {
    const map = new Map();
    for (const t of appState.data.times) {
      map.set(t.id, t);
    }
    return map;
  }

  const TEAM_SHIELD_ICONS = {
    maconhistas: `<svg class="team-badge-icon" viewBox="230 205 476 430" fill="currentColor" aria-hidden="true"><path d="M467.3 230.8c-3.6 9.1-9.9 27.6-13.2 38.7-1.8 6.1-6.1 24.6-8 34.5-8.7 46.4-9.2 88.1-1.2 123.5.5 2.2 1.2 5.6 1.6 7.5s1.2 4.3 1.7 5.2c1.6 3.3-.8 1.8-4.2-2.5-15.3-19.2-35.9-37.3-57.6-50.4-8.7-5.3-33.4-17.8-46.9-23.8-2.2-1-7.4-3.3-11.5-5.2s-8.5-3.9-9.7-4.4c-1.3-.5-3.3-1.3-4.5-1.8-6.5-2.6-16.8-6.5-20.8-7.7-2.5-.8-5.4-1.9-6.5-2.4-4.6-2.1-20.7-7.1-21.2-6.6-.6.6 12.2 23.3 18.1 32.1 18.9 28.3 48.8 57.8 83.6 82.6 12.1 8.6 31.5 21.4 37.8 24.9 2.3 1.3 4.2 2.7 4.2 3.2 0 1-1.8 1-16.1-.3-8.8-.8-13.8-.8-19.2.1-14 2.2-22.2 4.1-44.7 10.6-26.5 7.6-38.2 11.5-38.7 12.9-.7 2.3 31.2 13 54.2 18 8 1.8 25.1 3.5 35 3.5 19.4 0 38.4-3 58.9-9.5 2.7-.9 5.1-1.4 5.3-1.1.2.2-1.7 1.9-4.2 3.6-13.4 9.2-27.7 28-40.4 53.3-3.9 7.6-3.3 7.4 15.1-4.1 20.5-12.8 41.1-30 47.9-40.1 1.9-2.8 3.8-5.1 4.3-5.1.4 0 .4 7 0 15.7-.5 8.7-.9 24.3-.9 34.8v19h15v-19c0-10.5-.4-26.1-.8-34.8-.5-8.6-.5-15.7 0-15.7.4 0 2 2 3.6 4.4 3.4 5.4 15.6 17.2 26.2 25.2 8.8 6.7 24.3 17.4 25.1 17.4.3 0 1.8.8 3.2 1.9 4.6 3.2 10.4 6.2 11 5.7 1-1-9.4-20-18.2-33.4-5.6-8.5-17.3-20.6-24.8-25.6-5.8-3.9-5.4-4.4 1.9-2.1 14 4.4 24 6.6 39.3 8.5 15.4 1.9 39.5.8 54.5-2.5 13.6-2.9 17.2-3.9 29-7.7 14.6-4.8 25.5-9.2 25.2-10.3-.5-1.4-12.2-5.3-38.7-12.9-19.9-5.7-24.2-6.8-33-8.5-3-.5-8.3-1.5-11.6-2.2-4.6-.8-9.5-.8-19.4 0-7.3.6-13.9 1.1-14.6 1.1-2.6 0-1.4-1.6 2.9-4 13.2-7.3 50.2-33.4 64.7-45.7 28.7-24.2 53.9-54.1 67.8-80.3.7-1.4 2.7-4.9 4.4-7.8 1.6-2.9 2.8-5.5 2.5-5.8-.4-.5-15.5 4.3-25.8 8.1-2.4.9-8 3-12.4 4.7-4.4 1.6-9 3.4-10.2 3.9-1.3.5-3.3 1.3-4.5 1.8-1.3.5-6.1 2.6-10.8 4.8s-10.5 4.8-13 5.9c-2.5 1-12.6 5.9-22.5 10.9-18.6 9.4-34.5 19.4-47.5 29.9-8.9 7.2-24.4 22.8-30.8 30.9-2.5 3.1-4.7 5.5-4.9 5.3s.6-4.4 1.7-9.2c6.1-25.2 8.3-54.7 6-81.3-1.3-15.2-2.9-29.3-4.1-36.1-5-27.7-7.6-38.2-14.9-61-6.4-19.7-12.3-34-14-34-1 0-3 3.7-5.7 10.8"/></svg>`,
    tadalados: `<svg class="team-badge-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g transform="rotate(-45 12 12)"><path d="M7.5 6.8h3.8v10.4H7.5a5.2 5.2 0 0 1 0-10.4Zm5.2 0h3.8a5.2 5.2 0 0 1 0 10.4h-3.8V6.8Z"/></g></svg>`,
    alcoolatras: `<svg class="team-badge-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.4 2.1c1.2 0 2.2.5 2.9 1.3.4-.2.9-.3 1.4-.3 1.7 0 3.1 1.3 3.2 2.9.6.5 1 1.3 1 2.2 0 .6-.2 1.2-.5 1.7h1.2c1.6 0 2.9 1.3 2.9 2.9v3.4c0 1.6-1.3 2.9-2.9 2.9h-1.8l.2 1.4c.2 1.1-.7 2-1.8 2H6.4c-1.1 0-2-.9-1.8-2l.6-5.2c-.8-.3-1.4-1.1-1.4-2 0-.7.3-1.4.8-1.8-.3-.6-.4-1.2-.3-1.9-1.1-.5-1.9-1.6-1.9-2.9 0-1.7 1.4-3.1 3.1-3.1.4 0 .8.1 1.1.2.6-1 1.7-1.7 2.9-1.7h.9Zm7.2 9.7h2c.5 0 .9.4.9.9v3.4c0 .5-.4.9-.9.9h-2v-5.2ZM7.4 10.6c-.4 0-.7.3-.7.7v7.5c0 .4.3.7.7.7s.7-.3.7-.7v-7.5c0-.4-.3-.7-.7-.7Zm3.3 2.2c0 .6.4 1 1 1s1-.4 1-1v-2.1c.6.3 1.3.4 2 .3v7.8c0 .4.3.7.7.7s.7-.3.7-.7v-8.1c.5-.2.9-.6 1.2-1-.6.3-1.3.5-2.1.5-.8 0-1.6-.3-2.2-.8-.6.5-1.4.8-2.2.8-.8 0-1.5-.2-2.1-.6v.5c0 .7.4 1.3 1 1.6v1.1Zm-4.2 7.5c2.2.8 6.8.8 9 0v-.9c-2.2.7-6.8.7-9 0v.9Z"/></svg>`,
    "cachorro-preta": `<svg class="team-badge-icon" viewBox="620 540 1000 1000" fill="currentColor" aria-hidden="true"><path transform="translate(2260 -20) scale(-1 1)" d="M1330.1 567c-5.6 2.6-14.8 10-23.7 19.2-16.4 16.8-26.3 31.4-40.3 59.3-13.4 26.7-23.9 44.2-43 70.9-16.7 23.6-34.6 44.3-46.4 53.7-8.2 6.5-15.3 7.7-58.2 9.9-77.4 3.8-117.4 21.1-145 62.5-13.5 20.2-31.3 35-58.2 48.5-18.9 9.4-36 14.7-63.3 19.5-18.4 3.2-52.3 11.9-85 21.6-32.4 9.7-99.3 31.5-108.7 35.4-7.8 3.3-11.7 22.5-7.8 38.7 6.2 25.1 19.7 47.3 51.4 84.2 28.7 33.3 41.5 45.3 58.6 55 18.6 10.7 34.7 14.2 71.5 15.6 13.5.5 29 1.7 34.5 2.5 12.9 2 31.9 7 40.8 10.6 16.5 6.8 28.8 8 51.2 5.1 25.1-3.4 39.5-.2 68.5 15 26.9 14 51.5 32.6 79.9 60.3 37.1 36.2 43.4 49.5 58.2 124 7.4 37.2 12.9 59.2 18.5 74.1 3.2 8.6 10.6 23.4 14.7 29.4 4 5.8 17.1 19 18.8 18.9.8 0 3.8-3.4 6.7-7.5s9.2-12.2 13.9-18.2c81.2-101.4 216.2-186.4 353.1-222.2 4.2-1.1 4.2-1.1 4.2-5.6 0-6.3-1.8-9.2-12.4-19.7-14.7-14.6-33.4-40.8-64.3-90.2-26.6-42.5-70.6-122.2-99.7-180.3-19-37.9-26-53.9-29.6-67-4-14.8-8.5-24-16.7-34.1l-2.8-3.4.5-13.1c.3-7.2.5-23.2.4-35.6-.1-24.2-.3-26.4-6.9-53-1.8-7.4-4.1-17.9-5-23.3-2.9-17.6-1.7-46 2.7-59.7 1.6-5.1 4.4-10.4 10.4-19.7 6.8-10.4 7.6-13.5 4-15.8-3.5-2.3-14.1-3.1-21.8-1.6-9.8 1.9-18.3 6.7-26.4 14.6-3.9 3.8-8.1 8.3-9.3 10l-2.2 3 .6-5.2c1.1-10.2 11.8-48.8 19.4-70.3 3.2-9 3.9-14.8 1.9-16.8-1.6-1.6-2.5-1.5-7.7.8"/></svg>`,
    "os-nao-transa": `<svg class="team-badge-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><defs><mask id="ont-slash-cut"><rect width="24" height="24" fill="#fff"/><line x1="4.5" y1="4.5" x2="19.5" y2="19.5" stroke="#000" stroke-width="5.2"/></mask></defs><g mask="url(#ont-slash-cut)" transform="translate(3.6 3.6) scale(0.7)"><path d="M12 1.8c-1.1 0-1.9.8-1.9 1.8v.4a5.7 5.7 0 0 0-3.9 5.4v8.2h11.6V9.4A5.7 5.7 0 0 0 13.9 4v-.4c0-1-.8-1.8-1.9-1.8Zm-6.6 17a1.7 1.7 0 0 0 0 3.4h13.2a1.7 1.7 0 0 0 0-3.4H5.4Z"/></g><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="5.2" y1="5.2" x2="18.8" y2="18.8" stroke="currentColor" stroke-width="2.2"/></svg>`,
    monjauro: `<svg class="team-badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18.5 1.8 3.7 3.7"/><path d="m17.3 6.8 3-3"/><path d="M19.5 8.8 8.4 19.9c-1 1-2.6 1-3.6 0l-.7-.7c-1-1-1-2.6 0-3.6L15.2 4.5"/><path d="m8.8 11 4.2 4.2"/><path d="m4.8 19.2-3 3"/><path d="m14.2 3.5 6.3 6.3"/></svg>`
  };

  function renderTeamBadge(team, small = false) {
    if (!team) {
      return `<span class="team-badge ${small ? "team-badge-sm" : ""}" style="--team-color:#334155;--team-color-dark:#1e293b" aria-hidden="true">?</span>`;
    }
    const iconSvg = TEAM_SHIELD_ICONS[team.id];
    const content = iconSvg || escapeHtml(team.sigla);
    return `<span class="team-badge ${small ? "team-badge-sm" : ""}" style="--team-color:${escapeHtml(team.cor)};--team-color-dark:${escapeHtml(team.corEscura)}" title="${escapeHtml(team.nome)}" aria-hidden="true">${content}</span>`;
  }

  function computeStandings() {
    const { times, rodadas, regras } = appState.data;
    const statsMap = new Map();

    for (const time of times) {
      statsMap.set(time.id, {
        team: time,
        pts: 0,
        j: 0,
        v: 0,
        e: 0,
        d: 0,
        gp: 0,
        gc: 0,
        sg: 0,
        cv: 0,
        ca: 0,
        forma: []
      });
    }

    const headToHead = new Map();
    let totalGroupPlayed = 0;
    let totalGroupGoals = 0;

    for (const rodada of rodadas) {
      for (const jogo of rodada.jogos) {
        const home = statsMap.get(jogo.casa);
        const away = statsMap.get(jogo.fora);
        if (!home || !away) continue;

        if (Array.isArray(jogo.vermelhosCasa)) home.cv += jogo.vermelhosCasa.length;
        if (Array.isArray(jogo.vermelhosFora)) away.cv += jogo.vermelhosFora.length;
        if (Array.isArray(jogo.amarelosCasa)) home.ca += jogo.amarelosCasa.length;
        if (Array.isArray(jogo.amarelosFora)) away.ca += jogo.amarelosFora.length;

        if (!isMatchPlayed(jogo)) continue;

        totalGroupPlayed += 1;
        totalGroupGoals += jogo.golsCasa + jogo.golsFora;

        home.j += 1;
        away.j += 1;
        home.gp += jogo.golsCasa;
        home.gc += jogo.golsFora;
        away.gp += jogo.golsFora;
        away.gc += jogo.golsCasa;

        if (jogo.golsCasa > jogo.golsFora) {
          home.v += 1;
          home.pts += regras.vitoriaPontos;
          home.forma.push("V");
          away.d += 1;
          away.pts += regras.derrotaPontos;
          away.forma.push("D");
          headToHead.set(`${jogo.casa}|${jogo.fora}`, 1);
          headToHead.set(`${jogo.fora}|${jogo.casa}`, -1);
        } else if (jogo.golsCasa < jogo.golsFora) {
          away.v += 1;
          away.pts += regras.vitoriaPontos;
          away.forma.push("V");
          home.d += 1;
          home.pts += regras.derrotaPontos;
          home.forma.push("D");
          headToHead.set(`${jogo.casa}|${jogo.fora}`, -1);
          headToHead.set(`${jogo.fora}|${jogo.casa}`, 1);
        } else {
          home.e += 1;
          away.e += 1;
          home.pts += regras.empatePontos;
          away.pts += regras.empatePontos;
          home.forma.push("E");
          away.forma.push("E");
          headToHead.set(`${jogo.casa}|${jogo.fora}`, 0);
          headToHead.set(`${jogo.fora}|${jogo.casa}`, 0);
        }
      }
    }

    const rows = Array.from(statsMap.values()).map((row) => ({
      ...row,
      sg: row.gp - row.gc
    }));

    // Art. 12º: confronto direto somente quando houver empate entre 2 equipes em pontos e vitórias
    const pvCounts = new Map();
    for (const row of rows) {
      const key = `${row.pts}|${row.v}`;
      pvCounts.set(key, (pvCounts.get(key) || 0) + 1);
    }

    rows.sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.v !== a.v) return b.v - a.v;
      const pvKey = `${a.pts}|${a.v}`;
      if (pvCounts.get(pvKey) === 2) {
        const h2h = headToHead.get(`${a.team.id}|${b.team.id}`) || 0;
        if (h2h !== 0) return -h2h;
      }
      if (b.sg !== a.sg) return b.sg - a.sg;
      if (b.gp !== a.gp) return b.gp - a.gp;
      if (a.gc !== b.gc) return a.gc - b.gc;
      if (a.cv !== b.cv) return a.cv - b.cv;
      if (a.ca !== b.ca) return a.ca - b.ca;
      return a.team.nome.localeCompare(b.team.nome, "pt-BR");
    });

    const totalGroupMatches = rodadas.reduce((acc, r) => acc + r.jogos.length, 0);
    return {
      rows,
      totalGroupPlayed,
      totalGroupMatches,
      totalGroupGoals,
      groupStageComplete: totalGroupPlayed === totalGroupMatches
    };
  }

  function resolveKnockoutWinner(match, homeTeam, awayTeam) {
    if (!homeTeam || !awayTeam || !isMatchPlayed(match)) {
      return { winner: null, viaPenalties: false, isDrawWaitingPenalties: false };
    }
    if (match.golsCasa > match.golsFora) {
      return { winner: homeTeam, viaPenalties: false, isDrawWaitingPenalties: false };
    }
    if (match.golsFora > match.golsCasa) {
      return { winner: awayTeam, viaPenalties: false, isDrawWaitingPenalties: false };
    }
    if (Number.isInteger(match.penCasa) && Number.isInteger(match.penFora) && match.penCasa !== match.penFora) {
      return {
        winner: match.penCasa > match.penFora ? homeTeam : awayTeam,
        viaPenalties: true,
        isDrawWaitingPenalties: false
      };
    }
    return { winner: null, viaPenalties: false, isDrawWaitingPenalties: true };
  }

  function computeBracket(standings) {
    const { semifinais, final } = appState.data.mataMata;
    const totalRounds = appState.data.rodadas.length;
    const maxPts = (row) => row.pts + (totalRounds - row.j) * appState.data.regras.vitoriaPontos;

    // Só exibe um time na semifinal quando a 1ª fase terminar OU quando a posição exata já estiver matematicamente definida
    const isSeedMathematicallyLocked = (seedIndex) => {
      if (standings.groupStageComplete) return true;
      const idx = seedIndex - 1;
      const target = standings.rows[idx];
      if (!target || target.j === 0) return false;

      const targetMin = target.pts;
      const targetMax = maxPts(target);

      for (let i = 0; i < standings.rows.length; i += 1) {
        if (i === idx) continue;
        const other = standings.rows[i];
        if (i < idx) {
          // Todo time acima precisa estar estritamente garantido acima
          if (other.pts <= targetMax) return false;
        } else {
          // Todo time abaixo precisa estar estritamente garantido abaixo
          if (maxPts(other) >= targetMin) return false;
        }
      }
      return true;
    };

    const getSeedTeam = (seedIndex) => {
      if (!isSeedMathematicallyLocked(seedIndex)) return null;
      return standings.rows[seedIndex - 1]?.team || null;
    };

    const sf1Match = semifinais.jogos[0];
    const sf2Match = semifinais.jogos[1];

    const sf1Home = getSeedTeam(sf1Match.seedCasa);
    const sf1Away = getSeedTeam(sf1Match.seedFora);
    const sf2Home = getSeedTeam(sf2Match.seedCasa);
    const sf2Away = getSeedTeam(sf2Match.seedFora);

    const sf1Result = resolveKnockoutWinner(sf1Match, sf1Home, sf1Away);
    const sf2Result = resolveKnockoutWinner(sf2Match, sf2Home, sf2Away);

    const finalHome = sf1Result.winner;
    const finalAway = sf2Result.winner;
    const finalResult = resolveKnockoutWinner(final, finalHome, finalAway);

    let knockoutGoals = 0;
    let knockoutPlayed = 0;
    for (const m of [sf1Match, sf2Match, final]) {
      if (isMatchPlayed(m)) {
        knockoutPlayed += 1;
        knockoutGoals += m.golsCasa + m.golsFora;
      }
    }

    return {
      sf1: { match: sf1Match, home: sf1Home, away: sf1Away, result: sf1Result },
      sf2: { match: sf2Match, home: sf2Home, away: sf2Away, result: sf2Result },
      final: { match: final, home: finalHome, away: finalAway, result: finalResult },
      knockoutGoals,
      knockoutPlayed
    };
  }

  function renderSpotlight(standings, bracket) {
    const teamMap = getTeamMap();

    // 1. Campeão definido
    if (bracket.final.result.winner) {
      const champ = bracket.final.result.winner;
      const fin = bracket.final.match;
      const penText = bracket.final.result.viaPenalties
        ? ` (${fin.penCasa} x ${fin.penFora} nos pênaltis)`
        : "";
      els.spotlightCard.className = "matchday-strip is-champion";
      els.spotlightCard.innerHTML = `
        <div class="champion-strip-inner">
          <div class="champion-strip-left">
            ${renderTeamBadge(champ)}
            <div>
              <h2 class="champion-strip-name">Campeão: ${escapeHtml(champ.nome)}</h2>
              <p class="champion-strip-sub">Final: ${escapeHtml(bracket.final.home.nome)} ${fin.golsCasa} x ${fin.golsFora} ${escapeHtml(bracket.final.away.nome)}${escapeHtml(penText)}</p>
            </div>
          </div>
          <a href="#mata-mata" class="strip-link">Ver chaveamento completo</a>
        </div>
      `;
      return;
    }

    els.spotlightCard.className = "matchday-strip";

    // 2. Próxima rodada da 1ª fase com jogo pendente
    const nextRound = appState.data.rodadas.find((r) => r.jogos.some((j) => !isMatchPlayed(j)));
    if (nextRound) {
      const isToday = nextRound.dataIso === appState.todayIso;
      const statusLabel = isToday
        ? `Hoje, ${nextRound.data} (${nextRound.diaSemana.toLowerCase()})`
        : `${nextRound.data}, ${nextRound.diaSemana.toLowerCase()}`;

      const rowsHtml = nextRound.jogos
        .map((j) => {
          const home = teamMap.get(j.casa);
          const away = teamMap.get(j.fora);
          const played = isMatchPlayed(j);
          const scoreText = played ? `${j.golsCasa} x ${j.golsFora}` : "x";
          return `
            <div class="strip-match">
              <span class="strip-time">${escapeHtml(j.horario)}</span>
              <div class="strip-pairing">
                <span class="strip-team" title="${escapeHtml(home.nome)}">${escapeHtml(home.nome)}</span>
                <span class="strip-score ${played ? "has-score" : ""}">${scoreText}</span>
                <span class="strip-team" title="${escapeHtml(away.nome)}">${escapeHtml(away.nome)}</span>
              </div>
            </div>
          `;
        })
        .join("");

      els.spotlightCard.innerHTML = `
        <div class="strip-head">
          <h2 class="strip-title"><span class="strip-title-light">Estamos na</span> <strong>Rodada ${nextRound.numero}</strong></h2>
          <span class="strip-meta ${isToday ? "" : "is-upcoming"}">${escapeHtml(statusLabel)}</span>
        </div>
        <div class="strip-marquee">
          <div class="strip-marquee-track">
            <div class="strip-marquee-group">${rowsHtml}</div>
            <div class="strip-marquee-group" aria-hidden="true">${rowsHtml}</div>
          </div>
        </div>
      `;
      return;
    }

    // 3. Semifinais pendentes
    const semisPending = !bracket.sf1.result.winner || !bracket.sf2.result.winner;
    if (semisPending) {
      const { semifinais } = appState.data.mataMata;
      const semiItems = [bracket.sf1, bracket.sf2]
        .map((sf) => {
          const hName = sf.home ? sf.home.nome : `${sf.match.seedCasa}º colocado`;
          const aName = sf.away ? sf.away.nome : `${sf.match.seedFora}º colocado`;
          const played = isMatchPlayed(sf.match);
          const scoreText = played ? `${sf.match.golsCasa} x ${sf.match.golsFora}` : "x";
          return `
            <div class="strip-match">
              <span class="strip-time">${escapeHtml(sf.match.horario)}</span>
              <div class="strip-pairing">
                <span class="strip-team">${escapeHtml(hName)}</span>
                <span class="strip-score ${played ? "has-score" : ""}">${scoreText}</span>
                <span class="strip-team">${escapeHtml(aName)}</span>
              </div>
            </div>
          `;
        })
        .join("");

      els.spotlightCard.innerHTML = `
        <div class="strip-head">
          <h2 class="strip-title">Semifinais definidas</h2>
          <span class="strip-meta is-upcoming">${escapeHtml(semifinais.data)}, quinta-feira</span>
        </div>
        <div class="strip-matches is-two">${semiItems}</div>
      `;
      return;
    }

    // 4. Grande Final pendente
    const fin = bracket.final.match;
    const home = bracket.final.home;
    const away = bracket.final.away;
    const dateText = FINAL_DATE_OPTIONS[fin.opcaoData] || FINAL_DATE_OPTIONS["a-definir"];
    const timeFormatted = (fin.horario || "16:30").replace(":", "h");
    const rowMap = new Map(standings.rows.map((r) => [r.team.id, r]));
    const homeRow = rowMap.get(home.id);
    const awayRow = rowMap.get(away.id);
    const recordText = (row) => (row ? `${row.pts} pts • ${row.v}V ${row.e}E ${row.d}D` : "");
    const crest = (team) => {
      const icon = TEAM_SHIELD_ICONS[team.id] || escapeHtml(team.sigla);
      return `<span class="final-banner-crest" style="--team-c1:${escapeHtml(team.cor)};--team-c2:${escapeHtml(team.corEscura)}" aria-hidden="true">${icon}</span>`;
    };

    els.spotlightCard.className = "matchday-strip is-final-spotlight";
    els.spotlightCard.style.setProperty("--c-home", home.cor);
    els.spotlightCard.style.setProperty("--c-away", away.cor);
    els.spotlightCard.innerHTML = `
      <div class="final-banner-accent" aria-hidden="true"></div>
      <div class="final-banner-inner">
        <div class="final-banner-head">
          <div class="final-banner-title-wrap">
            <span class="final-banner-kicker">Decisão do Campeonato</span>
            <h2 class="final-banner-title">Grande Final</h2>
          </div>
          <span class="final-banner-pill">${escapeHtml(dateText)} • ${escapeHtml(timeFormatted)}</span>
        </div>
        <div class="final-banner-stage">
          <div class="final-banner-team is-home">
            ${crest(home)}
            <div class="final-banner-team-info">
              <span class="final-banner-team-name">${escapeHtml(home.nome)}</span>
              <span class="final-banner-team-record">${escapeHtml(recordText(homeRow))}</span>
            </div>
          </div>
          <span class="final-banner-vs" aria-hidden="true">VS</span>
          <div class="final-banner-team is-away">
            <div class="final-banner-team-info">
              <span class="final-banner-team-name">${escapeHtml(away.nome)}</span>
              <span class="final-banner-team-record">${escapeHtml(recordText(awayRow))}</span>
            </div>
            ${crest(away)}
          </div>
        </div>
      </div>
    `;
  }

  function renderStandings(standings, bracket) {
    const totalMatches = standings.totalGroupMatches + 3;
    const playedTotal = standings.totalGroupPlayed + bracket.knockoutPlayed;
    const totalGoals = standings.totalGroupGoals + bracket.knockoutGoals;
    if (els.standingsProgressNote) {
      els.standingsProgressNote.textContent =
        playedTotal > 0
          ? `${playedTotal} de ${totalMatches} jogos, ${totalGoals} gols marcados`
          : "Quatro primeiros avançam às semifinais";
    }

    const html = standings.rows
      .map((row, idx) => {
        const pos = idx + 1;
        const isLeader = pos === 1 && standings.totalGroupPlayed > 0;
        const isG4 = pos <= appState.data.regras.classificadosMataMata;
        const isCutoff = pos === appState.data.regras.classificadosMataMata;
        const isSelected = appState.selectedTeamId === row.team.id;

        const sgClass = row.sg > 0 ? "sg-pos" : row.sg < 0 ? "sg-neg" : "";
        const sgText = row.sg > 0 ? `+${row.sg}` : String(row.sg);

        const lastFive = row.forma.slice(-5);
        const formHtml =
          lastFive.length > 0
            ? `<div class="form-dots" aria-label="Últimos resultados: ${lastFive.join(", ")}">${lastFive
                .map((res) => `<span class="form-dot is-${res.toLowerCase()}" title="${res === "V" ? "Vitória" : res === "E" ? "Empate" : "Derrota"}">${res}</span>`)
                .join("")}</div>`
            : `<span class="form-empty">-</span>`;

        const rowClasses = [
          "standings-row",
          isG4 ? "zone-g4" : "",
          isLeader ? "zone-leader" : "",
          isCutoff ? "is-cutoff" : "",
          isSelected ? "is-selected" : ""
        ]
          .filter(Boolean)
          .join(" ");

        return `
          <tr class="${rowClasses}" data-team-id="${escapeHtml(row.team.id)}" tabindex="0" role="button" aria-pressed="${isSelected}" aria-label="${pos}º lugar: ${escapeHtml(row.team.nome)}, ${row.pts} pontos. Clique para filtrar partidas.">
            <td class="col-pos">${pos}</td>
            <td class="col-team">
              <div class="team-cell">
                ${renderTeamBadge(row.team)}
                <span class="team-name">${escapeHtml(row.team.nome)}</span>
              </div>
            </td>
            <td class="col-pts">${row.pts}</td>
            <td>${row.j}</td>
            <td>${row.v}</td>
            <td>${row.e}</td>
            <td>${row.d}</td>
            <td class="col-hide-xs">${row.gp}</td>
            <td class="col-hide-xs">${row.gc}</td>
            <td class="${sgClass}">${sgText}</td>
            <td class="col-hide-sm">${formHtml}</td>
          </tr>
        `;
      })
      .join("");

    els.standingsBody.innerHTML = html;
  }

  function renderTeamFilterPill() {
    if (!appState.selectedTeamId) {
      els.activeTeamFilter.hidden = true;
      els.activeTeamFilter.innerHTML = "";
      return;
    }
    const team = getTeamMap().get(appState.selectedTeamId);
    if (!team) return;
    els.activeTeamFilter.hidden = false;
    els.activeTeamFilter.innerHTML = `
      <button type="button" id="btn-clear-team-filter" class="active-filter-btn" aria-label="Remover filtro de ${escapeHtml(team.nome)}">
        <span>Filtrando: ${escapeHtml(team.nome)}</span>
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;
  }

  function renderRoundTabs() {
    const allSelected = appState.selectedRound === "all";
    let html = `
      <button type="button" class="round-tab" role="tab" aria-selected="${allSelected}" data-round="all">
        Todas
      </button>
    `;

    const currentRound = appState.data.rodadas.find((r) => !r.jogos.every(isMatchPlayed));
    for (const r of appState.data.rodadas) {
      const selected = appState.selectedRound === r.numero;
      const isCurrent = currentRound && currentRound.numero === r.numero;
      html += `
        <button type="button" class="round-tab" role="tab" aria-selected="${selected}" data-round="${r.numero}">
          ${isCurrent ? '<span class="round-tab-dot" aria-hidden="true"></span>' : ""}
          <span>R${r.numero} (${escapeHtml(r.data)})</span>
        </button>
      `;
    }

    els.roundTabs.innerHTML = html;
  }

  function renderRounds() {
    const teamMap = getTeamMap();
    const visibleRounds = appState.data.rodadas.filter((r) =>
      appState.selectedRound === "all" ? true : r.numero === appState.selectedRound
    );

    const html = visibleRounds
      .map((rodada) => {
        const playedCount = rodada.jogos.filter(isMatchPlayed).length;
        const isDone = playedCount === rodada.jogos.length;
        const isToday = rodada.dataIso === appState.todayIso;

        let statusClass = "";
        let statusLabel = playedCount > 0 ? `${playedCount}/${rodada.jogos.length} jogos` : "Agendada";
        if (isDone) {
          statusClass = "is-done";
          statusLabel = "Encerrada";
        } else if (isToday) {
          statusClass = "is-today";
          statusLabel = "Hoje às 20h";
        }

        const filteredJogos = appState.selectedTeamId
          ? rodada.jogos.filter((j) => j.casa === appState.selectedTeamId || j.fora === appState.selectedTeamId)
          : rodada.jogos;

        if (filteredJogos.length === 0) return "";

        const matchesHtml = filteredJogos
          .map((jogo) => {
            const home = teamMap.get(jogo.casa);
            const away = teamMap.get(jogo.fora);
            const played = isMatchPlayed(jogo);
            const homeWon = played && jogo.golsCasa > jogo.golsFora;
            const awayWon = played && jogo.golsFora > jogo.golsCasa;
            const isHighlighted =
              appState.selectedTeamId &&
              (jogo.casa === appState.selectedTeamId || jogo.fora === appState.selectedTeamId);

            const homeClass = played ? (homeWon ? "is-winner" : "") : "is-neutral";
            const awayClass = played ? (awayWon ? "is-winner" : "") : "is-neutral";

            const centerHtml = appState.editMode
              ? `
                <div class="score-editor">
                  <input
                    type="number"
                    min="0"
                    max="99"
                    inputmode="numeric"
                    class="score-input"
                    data-scope="group"
                    data-match-id="${escapeHtml(jogo.id)}"
                    data-side="golsCasa"
                    value="${jogo.golsCasa ?? ""}"
                    placeholder="-"
                    aria-label="Gols de ${escapeHtml(home.nome)} contra ${escapeHtml(away.nome)}"
                  >
                  <span class="score-sep" aria-hidden="true">x</span>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    inputmode="numeric"
                    class="score-input"
                    data-scope="group"
                    data-match-id="${escapeHtml(jogo.id)}"
                    data-side="golsFora"
                    value="${jogo.golsFora ?? ""}"
                    placeholder="-"
                    aria-label="Gols de ${escapeHtml(away.nome)} contra ${escapeHtml(home.nome)}"
                  >
                </div>
              `
              : `
                <div class="score-display ${played ? "is-played" : "is-upcoming"}" aria-label="${played ? `Placar ${jogo.golsCasa} a ${jogo.golsFora}` : "Partida ainda não realizada"}">
                  <span>${played ? jogo.golsCasa : "-"}</span>
                  <span class="score-sep" aria-hidden="true">x</span>
                  <span>${played ? jogo.golsFora : "-"}</span>
                </div>
              `;

            const scorersCasa = Array.isArray(jogo.artilheirosCasa) ? jogo.artilheirosCasa : [];
            const scorersFora = Array.isArray(jogo.artilheirosFora) ? jogo.artilheirosFora : [];
            const hasScorers = scorersCasa.length > 0 || scorersFora.length > 0;
            const scorersHtml = hasScorers
              ? `
                <div class="match-scorers">
                  <span class="scorers-side home">${formatScorerList(scorersCasa)}</span>
                  <span class="scorers-label goals-label" aria-label="Gols" title="Gols">${ICON_GOAL}</span>
                  <span class="scorers-side away">${formatScorerList(scorersFora)}</span>
                </div>
              `
              : "";

            const yellowsCasa = Array.isArray(jogo.amarelosCasa) ? jogo.amarelosCasa : [];
            const yellowsFora = Array.isArray(jogo.amarelosFora) ? jogo.amarelosFora : [];
            const hasYellows = yellowsCasa.length > 0 || yellowsFora.length > 0;
            const yellowsHtml = hasYellows
              ? `
                <div class="match-scorers match-yellows">
                  <span class="scorers-side home">${escapeHtml(yellowsCasa.join(", "))}</span>
                  <span class="scorers-label yellows-label" aria-label="Cartão amarelo" title="Cartão amarelo"><i class="yellow-card-chip" aria-hidden="true"></i></span>
                  <span class="scorers-side away">${escapeHtml(yellowsFora.join(", "))}</span>
                </div>
              `
              : "";

            const redsCasa = Array.isArray(jogo.vermelhosCasa) ? jogo.vermelhosCasa : [];
            const redsFora = Array.isArray(jogo.vermelhosFora) ? jogo.vermelhosFora : [];
            const hasReds = redsCasa.length > 0 || redsFora.length > 0;
            const redsHtml = hasReds
              ? `
                <div class="match-scorers match-reds">
                  <span class="scorers-side home">${escapeHtml(redsCasa.join(", "))}</span>
                  <span class="scorers-label reds-label" aria-label="Cartão vermelho" title="Cartão vermelho"><i class="red-card-chip" aria-hidden="true"></i></span>
                  <span class="scorers-side away">${escapeHtml(redsFora.join(", "))}</span>
                </div>
              `
              : "";

            const homeRedInline = redsCasa.length > 0
              ? `<i class="inline-red-card" title="Expulsão: ${escapeHtml(redsCasa.join(", "))}" aria-label="Cartão vermelho"></i>`
              : "";
            const awayRedInline = redsFora.length > 0
              ? `<i class="inline-red-card" title="Expulsão: ${escapeHtml(redsFora.join(", "))}" aria-label="Cartão vermelho"></i>`
              : "";

            return `
              <div class="match-row ${isHighlighted ? "is-highlighted" : ""}">
                <div class="match-time-col">
                  <span class="match-time">${escapeHtml(jogo.horario)}</span>
                  <span class="match-duration ${played ? "is-finished" : ""}">${played ? "Enc." : "2x15'"}</span>
                </div>
                <div class="match-content-col">
                  <div class="match-main">
                    <div class="match-side home ${homeClass}">
                      <span class="match-team-name" title="${escapeHtml(home.nome)}">${homeRedInline}${escapeHtml(home.nome)}</span>
                      ${renderTeamBadge(home, true)}
                    </div>
                    ${centerHtml}
                    <div class="match-side away ${awayClass}">
                      ${renderTeamBadge(away, true)}
                      <span class="match-team-name" title="${escapeHtml(away.nome)}">${escapeHtml(away.nome)}${awayRedInline}</span>
                    </div>
                  </div>
                  ${scorersHtml}
                  ${yellowsHtml}
                  ${redsHtml}
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <article class="round-group" id="rodada-${rodada.numero}">
            <div class="round-header">
              <div class="round-title-group">
                <h3 class="round-number">Rodada ${rodada.numero}</h3>
                <span class="round-date">${escapeHtml(rodada.data)}, ${escapeHtml(rodada.diaSemana.toLowerCase())}</span>
              </div>
              <span class="round-status-text ${statusClass}">${statusLabel}</span>
            </div>
            <div class="matches-stack">${matchesHtml}</div>
          </article>
        `;
      })
      .join("");

    els.roundsList.innerHTML = html;
  }

  function formatScorerList(list) {
    return list
      .map((entry) => {
        const isPen = /\(p(en\.?)?\)/i.test(entry);
        const clean = escapeHtml(entry.replace(/\s*\(p(en\.?)?\)\s*/gi, "").trim());
        return isPen
          ? `<span class="scorer-entry">${clean} ${ICON_PENALTY}</span>`
          : `<span class="scorer-entry">${clean}</span>`;
      })
      .join(", ");
  }

  function renderKnockoutCard({ id, scope, title, dateLabel, horario, home, away, seedHomeLabel, seedAwayLabel, match, result, isFinal, isProvisional }) {
    const played = isMatchPlayed(match);
    const homeWon = result.winner && home && result.winner.id === home.id;
    const awayWon = result.winner && away && result.winner.id === away.id;
    const isTied = played && match.golsCasa === match.golsFora;

    const renderSlot = (team, seedLabel, sideKey, penKey, isWinner, goalsVal, penVal, sideScorers) => {
      const teamNameHtml = team
        ? `<span class="ko-team-name">${escapeHtml(team.nome)}</span>`
        : `<span class="ko-team-name is-tbd">${escapeHtml(seedLabel)}</span>`;

      const subHtml = team
        ? `<span class="ko-team-sub">${escapeHtml(seedLabel)}</span>`
        : `<span class="ko-team-sub">Aguardando definição</span>`;

      const scoreControl = appState.editMode
        ? `<input
            type="number"
            min="0"
            max="99"
            inputmode="numeric"
            class="score-input"
            data-scope="${scope}"
            data-match-id="${escapeHtml(id)}"
            data-side="${sideKey}"
            value="${goalsVal ?? ""}"
            placeholder="-"
            aria-label="Gols de ${escapeHtml(team ? team.nome : seedLabel)} na ${escapeHtml(title)}"
          >`
        : `<span class="ko-score-num ${played ? "" : "is-empty"}">${played ? goalsVal : "-"}</span>`;

      const penBadge =
        !appState.editMode && result.viaPenalties && Number.isInteger(penVal)
          ? `<span class="pen-tag">(${penVal} pên.)</span>`
          : "";

      const scorersList = Array.isArray(sideScorers) ? sideScorers : [];
      const scorersLine =
        !appState.editMode && scorersList.length > 0
          ? `<span class="ko-team-scorers">${ICON_GOAL} ${formatScorerList(scorersList)}</span>`
          : "";

      return `
        <div class="ko-slot ${isWinner ? "is-winner" : ""}">
          <div class="ko-slot-team">
            ${renderTeamBadge(team, true)}
            <div class="ko-team-label">
              ${teamNameHtml}
              ${subHtml}
              ${scorersLine}
            </div>
          </div>
          <div class="ko-score-box">
            ${penBadge}
            ${scoreControl}
          </div>
        </div>
      `;
    };

    let penaltiesHtml = "";
    if (isTied && appState.editMode) {
      penaltiesHtml = `
        <div class="ko-penalties-bar">
          <span>Empate no tempo regulamentar: informe os <strong>pênaltis</strong> (3 cobranças e alternadas)</span>
          <div class="score-editor">
            <input
              type="number"
              min="0"
              max="99"
              inputmode="numeric"
              class="score-input"
              data-scope="${scope}"
              data-match-id="${escapeHtml(id)}"
              data-side="penCasa"
              value="${match.penCasa ?? ""}"
              placeholder="0"
              aria-label="Pênaltis do mandante na ${escapeHtml(title)}"
            >
            <span class="score-sep" aria-hidden="true">x</span>
            <input
              type="number"
              min="0"
              max="99"
              inputmode="numeric"
              class="score-input"
              data-scope="${scope}"
              data-match-id="${escapeHtml(id)}"
              data-side="penFora"
              value="${match.penFora ?? ""}"
              placeholder="0"
              aria-label="Pênaltis do visitante na ${escapeHtml(title)}"
            >
          </div>
        </div>
      `;
    } else if (isTied && result.isDrawWaitingPenalties) {
      penaltiesHtml = `
        <div class="ko-penalties-bar">
          <span>Empate no tempo regulamentar (${match.golsCasa} x ${match.golsFora}): aguardando placar dos pênaltis.</span>
        </div>
      `;
    }

    let finalDateControlHtml = "";
    if (isFinal && appState.editMode) {
      finalDateControlHtml = `
        <div class="final-date-picker">
          <label for="final-date-select">Data da grande final:</label>
          <select id="final-date-select" class="final-date-select">
            <option value="a-definir" ${match.opcaoData === "a-definir" ? "selected" : ""}>18/12 (sexta) ou 19/12 (sábado)</option>
            <option value="sexta" ${match.opcaoData === "sexta" ? "selected" : ""}>Sexta-feira, 18/12</option>
            <option value="sabado" ${match.opcaoData === "sabado" ? "selected" : ""}>Sábado, 19/12</option>
          </select>
        </div>
      `;
    }

    let championBannerHtml = "";
    if (isFinal && result.winner) {
      championBannerHtml = `
        <div class="ko-champion-banner">
          <span>Campeão AAC</span>
          <strong>${escapeHtml(result.winner.nome)}</strong>
        </div>
      `;
    }

    return `
      <article class="ko-card ${isFinal ? "is-final" : ""}">
        <div class="ko-header">
          <h3 class="ko-title">${escapeHtml(title)}</h3>
          <span class="ko-meta">${escapeHtml(dateLabel)}, ${escapeHtml(horario)}</span>
        </div>
        <div class="ko-teams">
          ${renderSlot(home, seedHomeLabel, "golsCasa", "penCasa", homeWon, match.golsCasa, match.penCasa, match.artilheirosCasa)}
          ${renderSlot(away, seedAwayLabel, "golsFora", "penFora", awayWon, match.golsFora, match.penFora, match.artilheirosFora)}
        </div>
        ${penaltiesHtml}
        ${finalDateControlHtml}
        ${championBannerHtml}
      </article>
    `;
  }

  function renderKnockout(standings, bracket) {
    const isProvisional = !standings.groupStageComplete;

    if (els.knockoutStatusNote) {
      const confirmedCount = [bracket.sf1.home, bracket.sf1.away, bracket.sf2.home, bracket.sf2.away].filter(Boolean).length;
      if (standings.groupStageComplete) {
        els.knockoutStatusNote.textContent = "Classificados da 1ª fase confirmados";
      } else if (confirmedCount > 0) {
        els.knockoutStatusNote.textContent = "Exibindo apenas posições já definidas matematicamente";
      } else {
        els.knockoutStatusNote.textContent = "Definido após confirmação matemática ou ao fim das 5 rodadas";
      }
    }

    const { semifinais, final } = appState.data.mataMata;
    const sfDate = `${semifinais.data}, quinta-feira`;
    const finalDate = FINAL_DATE_OPTIONS[final.opcaoData] || FINAL_DATE_OPTIONS["a-definir"];

    const sf1Html = renderKnockoutCard({
      id: bracket.sf1.match.id,
      scope: "semi",
      title: bracket.sf1.match.titulo,
      dateLabel: sfDate,
      horario: bracket.sf1.match.horario,
      home: bracket.sf1.home,
      away: bracket.sf1.away,
      seedHomeLabel: "1º colocado",
      seedAwayLabel: "4º colocado",
      match: bracket.sf1.match,
      result: bracket.sf1.result,
      isFinal: false,
      isProvisional
    });

    const sf2Html = renderKnockoutCard({
      id: bracket.sf2.match.id,
      scope: "semi",
      title: bracket.sf2.match.titulo,
      dateLabel: sfDate,
      horario: bracket.sf2.match.horario,
      home: bracket.sf2.home,
      away: bracket.sf2.away,
      seedHomeLabel: "2º colocado",
      seedAwayLabel: "3º colocado",
      match: bracket.sf2.match,
      result: bracket.sf2.result,
      isFinal: false,
      isProvisional
    });

    const finalHtml = renderKnockoutCard({
      id: bracket.final.match.id,
      scope: "final",
      title: bracket.final.match.titulo,
      dateLabel: finalDate,
      horario: bracket.final.match.horario,
      home: bracket.final.home,
      away: bracket.final.away,
      seedHomeLabel: "Vencedor Semifinal 1",
      seedAwayLabel: "Vencedor Semifinal 2",
      match: bracket.final.match,
      result: bracket.final.result,
      isFinal: true,
      isProvisional
    });

    els.bracketContainer.innerHTML = `
      <div class="bracket-semis">
        ${sf1Html}
        ${sf2Html}
      </div>
      <div class="bracket-connector" aria-hidden="true">
        <svg viewBox="0 0 56 280" preserveAspectRatio="none" fill="none">
          <path d="M0 68 H28 V140 H56" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
          <path d="M0 212 H28 V140 H56" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
        </svg>
      </div>
      <div class="bracket-final">
        ${finalHtml}
      </div>
    `;
  }

  function computeSuspendedPlayers() {
    const suspended = new Map();
    const rodadas = appState.data.rodadas;
    const nextRound = rodadas.find((r) => r.jogos.some((j) => !isMatchPlayed(j)));
    if (!nextRound) return suspended;

    // Suspenso na próxima rodada quem levou vermelho na rodada imediatamente anterior (Art. 9º)
    const prevRound = rodadas.find((r) => r.numero === nextRound.numero - 1);
    if (!prevRound) return suspended;

    for (const jogo of prevRound.jogos) {
      if (Array.isArray(jogo.vermelhosCasa)) {
        for (const p of jogo.vermelhosCasa) {
          suspended.set(`${jogo.casa}|${p.trim().toLowerCase()}`, nextRound.numero);
        }
      }
      if (Array.isArray(jogo.vermelhosFora)) {
        for (const p of jogo.vermelhosFora) {
          suspended.set(`${jogo.fora}|${p.trim().toLowerCase()}`, nextRound.numero);
        }
      }
    }
    return suspended;
  }

  function renderRosters() {
    if (!els.rostersGrid) return;
    const teams = appState.data.times;
    const suspendedMap = computeSuspendedPlayers();
    const totalPlayers = teams.reduce(
      (acc, t) => acc + (t.cabecaDeChave ? 1 : 0) + (Array.isArray(t.elenco) ? t.elenco.length : 0),
      0
    );

    if (els.rostersSummaryNote) {
      els.rostersSummaryNote.textContent = `${teams.length} equipes, ${totalPlayers} atletas inscritos`;
    }

    els.rostersGrid.innerHTML = teams
      .map((team) => {
        const players = Array.isArray(team.elenco) ? team.elenco : [];
        const count = (team.cabecaDeChave ? 1 : 0) + players.length;

        const injuredSet = new Set(
          (Array.isArray(team.lesionados) ? team.lesionados : []).map((n) => n.trim().toLowerCase())
        );

        const captainSuspRound = team.cabecaDeChave
          ? suspendedMap.get(`${team.id}|${team.cabecaDeChave.trim().toLowerCase()}`)
          : null;
        const captainInjured = team.cabecaDeChave
          ? injuredSet.has(team.cabecaDeChave.trim().toLowerCase())
          : false;

        const playersHtml = players
          .map((rawName) => {
            const isFixo = /\(fixo\)/i.test(rawName);
            const cleanName = rawName.replace(/\s*\(fixo\)\s*/i, "").trim();
            const suspRound = suspendedMap.get(`${team.id}|${cleanName.toLowerCase()}`);
            const isInjured = injuredSet.has(cleanName.toLowerCase());
            const roleTags = [
              isFixo ? '<span class="roster-role-note">Fixo</span>' : "",
              isInjured
                ? '<span class="roster-injured-note" title="Atleta lesionado"><i class="injury-cross" aria-hidden="true">+</i>Lesionado</span>'
                : "",
              suspRound
                ? `<span class="roster-suspended-note" title="Suspenso na Rodada ${suspRound} (Art. 9º)"><i class="red-card-chip" aria-hidden="true"></i>Suspenso R${suspRound}</span>`
                : ""
            ]
              .filter(Boolean)
              .join("");
            return `
              <li class="roster-player ${isFixo ? "is-fixo" : ""} ${isInjured ? "is-injured" : ""}">
                <span>${escapeHtml(cleanName)}</span>
                ${roleTags ? `<span class="roster-tags">${roleTags}</span>` : ""}
              </li>
            `;
          })
          .join("");

        return `
          <article class="roster-card" style="--team-color:${escapeHtml(team.cor)}">
            <div class="roster-head">
              <div class="roster-team">
                ${renderTeamBadge(team)}
                <h3 class="roster-team-name">${escapeHtml(team.nome)}</h3>
              </div>
              <span class="roster-count">${count} atletas</span>
            </div>
            ${
              team.cabecaDeChave
                ? `
                  <div class="roster-captain">
                    <span class="roster-captain-label">Cabeça de chave</span>
                    <span class="roster-captain-right">
                      <span class="roster-captain-name">${escapeHtml(team.cabecaDeChave)}</span>
                      ${
                        captainSuspRound
                          ? `<span class="roster-suspended-note" title="Suspenso na Rodada ${captainSuspRound} (Art. 9º)"><i class="red-card-chip" aria-hidden="true"></i>Suspenso R${captainSuspRound}</span>`
                          : ""
                      }
                    </span>
                  </div>
                `
                : ""
            }
            <ul class="roster-list">${playersHtml}</ul>
          </article>
        `;
      })
      .join("");
  }

  function parseScorerEntry(entry) {
    const str = String(entry).trim();
    if (/\((gc|contra)\)/i.test(str)) {
      return { name: str, goals: 0 };
    }
    const match = str.match(/^(.*?)\s*\((\d+)\)$/);
    if (match) {
      return { name: match[1].trim(), goals: Number.parseInt(match[2], 10) };
    }
    return { name: str, goals: 1 };
  }

  function computeTopScorers(standings) {
    const teamMap = getTeamMap();
    const teamRank = new Map();
    standings.rows.forEach((row, idx) => teamRank.set(row.team.id, idx));

    const totals = new Map();
    const addScorers = (list, teamId) => {
      if (!Array.isArray(list)) return;
      for (const entry of list) {
        const { name, goals } = parseScorerEntry(entry);
        if (!name || goals <= 0) continue;
        const key = `${teamId}|${name.toLowerCase()}`;
        const prev = totals.get(key) || { name, team: teamMap.get(teamId), goals: 0 };
        prev.goals += goals;
        totals.set(key, prev);
      }
    };

    for (const rodada of appState.data.rodadas) {
      for (const jogo of rodada.jogos) {
        addScorers(jogo.artilheirosCasa, jogo.casa);
        addScorers(jogo.artilheirosFora, jogo.fora);
      }
    }

    const bracket = computeBracket(standings);
    for (const matchInfo of [bracket.sf1, bracket.sf2, bracket.final]) {
      if (matchInfo.home) addScorers(matchInfo.match.artilheirosCasa, matchInfo.home.id);
      if (matchInfo.away) addScorers(matchInfo.match.artilheirosFora, matchInfo.away.id);
    }

    return Array.from(totals.values()).sort((a, b) => {
      if (b.goals !== a.goals) return b.goals - a.goals;
      const rankA = teamRank.get(a.team?.id) ?? 99;
      const rankB = teamRank.get(b.team?.id) ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name, "pt-BR");
    });
  }

  function selectFairTopScorers(scorers, maxCount = 3) {
    const selected = [];
    let i = 0;
    while (i < scorers.length) {
      const goals = scorers[i].goals;
      let j = i;
      while (j < scorers.length && scorers[j].goals === goals) j += 1;
      const groupSize = j - i;
      if (selected.length + groupSize <= maxCount) {
        selected.push(...scorers.slice(i, j));
      } else {
        break;
      }
      i = j;
    }
    // Se até o 1º lugar tiver mais de 3 empatados, exibe o 1º para não ficar vazio
    if (selected.length === 0 && scorers.length > 0) {
      selected.push(scorers[0]);
    }
    return selected;
  }

  let scorersMorphTimer = null;

  function renderScorersBanner(standings) {
    if (!els.scorersBanner) return;
    if (scorersMorphTimer) {
      clearInterval(scorersMorphTimer);
      scorersMorphTimer = null;
    }

    const allScorers = computeTopScorers(standings);
    if (allScorers.length === 0) {
      els.scorersBanner.hidden = true;
      els.scorersBanner.innerHTML = "";
      return;
    }

    const scorers = selectFairTopScorers(allScorers, 3);
    const topGoals = scorers[0].goals;
    const tiedCount = scorers.filter((s) => s.goals === topGoals).length;
    const goalWord = (n) => (n === 1 ? "gol" : "gols");
    const scorerKey = (s) => `${s.team?.id || "t"}::${s.name}`;

    let activeOffset = 0;
    let prevOffset = 0;
    let isHovered = false;
    const prefersReducedMotion =
      typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (animate = false) => {
      // Captura posições atuais para FLIP morph
      const beforeRects = new Map();
      if (animate && !prefersReducedMotion) {
        els.scorersBanner.querySelectorAll("[data-morph-id]").forEach((el) => {
          beforeRects.set(el.dataset.morphId, el.getBoundingClientRect());
        });
      }

      // Rotaciona apenas os líderes empatados no topo
      const rotated =
        tiedCount > 1
          ? [
              ...scorers.slice(activeOffset, tiedCount),
              ...scorers.slice(0, activeOffset),
              ...scorers.slice(tiedCount)
            ]
          : scorers;

      const leader = rotated[0];
      const runners = rotated.slice(1, 3);
      const leaderKey = scorerKey(leader);

      const runnersHtml = runners
        .map((item, idx) => {
          const isTiedFirst = item.goals === topGoals;
          const key = scorerKey(item);
          return `
            <div class="scorer-runner">
              ${isTiedFirst ? "" : `<span class="scorer-runner-rank">${idx + 2}º</span>`}
              <span class="scorer-morph-badge" data-morph-id="badge-${escapeHtml(key)}">${renderTeamBadge(item.team, true)}</span>
              <div class="scorer-runner-info">
                <span class="scorer-runner-name" data-morph-id="name-${escapeHtml(key)}">${escapeHtml(item.name)}</span>
                <span class="scorer-runner-team" data-morph-id="team-${escapeHtml(key)}">${escapeHtml(item.team?.nome || "")}</span>
              </div>
              <span class="scorer-runner-goals">${item.goals} ${goalWord(item.goals)}</span>
            </div>
          `;
        })
        .join("");

      const DOT_STEP_PX = 14;
      const dotsHtml =
        tiedCount > 1
          ? `<span class="scorer-morph-dots" aria-hidden="true">${Array.from({ length: tiedCount })
              .map(() => `<span class="scorer-morph-dot"></span>`)
              .join("")}<span class="scorer-morph-indicator" style="transform:translate3d(${(animate && !prefersReducedMotion ? prevOffset : activeOffset) * DOT_STEP_PX}px, 0, 0)"></span></span>`
          : "";

      els.scorersBanner.hidden = false;
      els.scorersBanner.classList.toggle("is-single", runners.length === 0);
      els.scorersBanner.innerHTML = `
        <div class="scorer-leader">
          <div class="scorer-kicker-row">
            <span class="scorer-kicker">${tiedCount > 1 ? "Artilharia • Empate" : "Artilharia"}</span>
            ${dotsHtml}
          </div>
          <h3 class="scorer-leader-name" data-morph-id="name-${escapeHtml(leaderKey)}">${escapeHtml(leader.name)}</h3>
          <div class="scorer-leader-meta">
            <span class="scorer-morph-badge" data-morph-id="badge-${escapeHtml(leaderKey)}">${renderTeamBadge(leader.team, true)}</span>
            <span class="scorer-leader-team" data-morph-id="team-${escapeHtml(leaderKey)}">${escapeHtml(leader.team?.nome || "")}</span>
            <span class="scorer-leader-goals"><strong>${leader.goals}</strong> ${goalWord(leader.goals)}</span>
          </div>
        </div>
        ${runners.length > 0 ? `<div class="scorer-runners">${runnersHtml}</div>` : ""}
      `;

      if (animate && prefersReducedMotion) {
        const targets = els.scorersBanner.querySelectorAll("[data-morph-id]");
        targets.forEach((el) => {
          el.style.transition = "none";
          el.style.opacity = "0";
        });

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const indicator = els.scorersBanner.querySelector(".scorer-morph-indicator");
            if (indicator) {
              indicator.style.transition = "transform 280ms cubic-bezier(0.77, 0, 0.175, 1)";
              indicator.style.transform = `translate3d(${activeOffset * DOT_STEP_PX}px, 0, 0)`;
            }
            targets.forEach((el) => {
              el.addEventListener(
                "transitionend",
                () => {
                  el.style.opacity = "";
                  el.style.transition = "";
                },
                { once: true }
              );
              el.style.transition = "opacity 200ms ease";
              el.style.opacity = "1";
            });
          });
        });
      } else if (animate && beforeRects.size > 0) {
        const targets = els.scorersBanner.querySelectorAll("[data-morph-id]");
        targets.forEach((el) => {
          const prev = beforeRects.get(el.dataset.morphId);
          if (!prev) return;
          const next = el.getBoundingClientRect();
          const dx = prev.left - next.left;
          const dy = prev.top - next.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
          el.style.transition = "none";
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          el.style.willChange = "transform";
        });

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const indicator = els.scorersBanner.querySelector(".scorer-morph-indicator");
            if (indicator) {
              indicator.style.transition = "transform 280ms cubic-bezier(0.77, 0, 0.175, 1)";
              indicator.style.transform = `translate3d(${activeOffset * DOT_STEP_PX}px, 0, 0)`;
            }
            targets.forEach((el) => {
              if (!el.style.transform) return;
              el.addEventListener(
                "transitionend",
                () => {
                  el.style.willChange = "";
                  el.style.transition = "";
                  el.style.transform = "";
                },
                { once: true }
              );
              el.style.transition = "transform 280ms cubic-bezier(0.77, 0, 0.175, 1)";
              el.style.transform = "translate3d(0, 0, 0)";
            });
          });
        });
      }
    };

    paint(false);

    if (tiedCount > 1) {
      els.scorersBanner.onmouseenter = () => {
        isHovered = true;
      };
      els.scorersBanner.onmouseleave = () => {
        isHovered = false;
      };
      scorersMorphTimer = setInterval(() => {
        if (isHovered || document.hidden) return;
        prevOffset = activeOffset;
        activeOffset = (activeOffset + 1) % tiedCount;
        paint(true);
      }, 3400);
    }
  }

  function renderAll() {
    const standings = computeStandings();
    const bracket = computeBracket(standings);

    renderSpotlight(standings, bracket);
    renderStandings(standings, bracket);
    renderScorersBanner(standings);
    renderTeamFilterPill();
    renderRoundTabs();
    renderRounds();
    renderKnockout(standings, bracket);
    renderRosters();
    syncEditorChrome();
  }

  function renderDerivedOnly(skipContainer) {
    const standings = computeStandings();
    const bracket = computeBracket(standings);

    renderSpotlight(standings, bracket);
    renderStandings(standings, bracket);
    renderRoundTabs();

    if (skipContainer !== "rounds") {
      renderRounds();
    }
    if (skipContainer !== "knockout") {
      renderKnockout(standings, bracket);
    }
  }

  function syncEditorChrome() {
    els.btnToggleEditor.hidden = !IS_ADMIN;
    if (!IS_ADMIN) {
      els.organizerBar.hidden = true;
      els.topbar.classList.remove("is-editing");
      return;
    }
    els.btnToggleEditor.setAttribute("aria-pressed", String(appState.editMode));
    const labelSpan = els.btnToggleEditor.querySelector("span");
    if (labelSpan) {
      labelSpan.textContent = appState.editMode ? "Concluir edição" : "Editar placares";
    }
    els.organizerBar.hidden = !appState.editMode;
    els.topbar.classList.toggle("is-editing", appState.editMode);
  }

  function syncTopbarScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    els.topbar.classList.toggle("is-scrolled", scrollTop > 12);
  }

  function updateMatchField(scope, matchId, side, value) {
    if (scope === "group") {
      for (const r of appState.data.rodadas) {
        const match = r.jogos.find((j) => j.id === matchId);
        if (match) {
          match[side] = value;
          saveState(appState.data);
          return true;
        }
      }
    } else if (scope === "semi") {
      const match = appState.data.mataMata.semifinais.jogos.find((j) => j.id === matchId);
      if (match) {
        match[side] = value;
        if ((side === "golsCasa" || side === "golsFora") && match.golsCasa !== match.golsFora) {
          match.penCasa = null;
          match.penFora = null;
        }
        saveState(appState.data);
        return true;
      }
    } else if (scope === "final") {
      const match = appState.data.mataMata.final;
      match[side] = value;
      if ((side === "golsCasa" || side === "golsFora") && match.golsCasa !== match.golsFora) {
        match.penCasa = null;
        match.penFora = null;
      }
      saveState(appState.data);
      return true;
    }
    return false;
  }

  function simulateSampleChampionship() {
    const sampleScores = [
      [[3, 2], [1, 1], [0, 2]],
      [[2, 1], [4, 2], [2, 3]],
      [[2, 2], [1, 3], [2, 0]],
      [[3, 1], [2, 1], [1, 2]],
      [[2, 1], [1, 0], [3, 2]]
    ];

    appState.data.rodadas.forEach((rodada, rIdx) => {
      rodada.jogos.forEach((jogo, jIdx) => {
        const pair = sampleScores[rIdx][jIdx];
        jogo.golsCasa = pair[0];
        jogo.golsFora = pair[1];
      });
    });

    appState.data.mataMata.semifinais.jogos[0].golsCasa = 3;
    appState.data.mataMata.semifinais.jogos[0].golsFora = 1;
    appState.data.mataMata.semifinais.jogos[0].penCasa = null;
    appState.data.mataMata.semifinais.jogos[0].penFora = null;

    appState.data.mataMata.semifinais.jogos[1].golsCasa = 2;
    appState.data.mataMata.semifinais.jogos[1].golsFora = 2;
    appState.data.mataMata.semifinais.jogos[1].penCasa = 4;
    appState.data.mataMata.semifinais.jogos[1].penFora = 3;

    appState.data.mataMata.final.opcaoData = "sabado";
    appState.data.mataMata.final.golsCasa = 2;
    appState.data.mataMata.final.golsFora = 1;
    appState.data.mataMata.final.penCasa = null;
    appState.data.mataMata.final.penFora = null;

    saveState(appState.data);
    renderAll();
  }

  function clearAllScores() {
    appState.data = deepClone(window.CAMPEONATO_AAC_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    renderAll();
  }

  function buildExportSource() {
    return `/**
 * Dados oficiais do Campeonato da Associação Alto do Calhau
 * Exportado em ${new Date().toLocaleString("pt-BR")}
 */
window.CAMPEONATO_AAC_DATA = ${JSON.stringify(appState.data, null, 2)};
`;
  }

  // Event Listeners
  window.addEventListener("scroll", syncTopbarScroll, { passive: true });

  els.btnToggleEditor.addEventListener("click", () => {
    appState.editMode = !appState.editMode;
    renderAll();
  });

  els.btnSimulate.addEventListener("click", () => {
    simulateSampleChampionship();
  });

  els.btnReset.addEventListener("click", () => {
    const ok = window.confirm("Deseja limpar todos os placares preenchidos e restaurar o estado inicial?");
    if (ok) {
      clearAllScores();
    }
  });

  els.btnExport.addEventListener("click", () => {
    els.exportCode.value = buildExportSource();
    els.exportFeedback.textContent = "";
    if (typeof els.exportDialog.showModal === "function") {
      els.exportDialog.showModal();
    }
  });

  els.btnCloseExport.addEventListener("click", () => {
    els.exportDialog.close();
  });

  els.exportDialog.addEventListener("click", (e) => {
    if (e.target === els.exportDialog) {
      els.exportDialog.close();
    }
  });

  els.btnCopyExport.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.exportCode.value);
      els.exportFeedback.textContent = "Código copiado para a área de transferência!";
    } catch {
      els.exportCode.select();
      document.execCommand("copy");
      els.exportFeedback.textContent = "Código copiado!";
    }
  });

  els.btnDownloadExport.addEventListener("click", () => {
    const blob = new Blob([els.exportCode.value], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "campeonato-data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    els.exportFeedback.textContent = "Download de campeonato-data.js iniciado!";
  });

  const handleTeamToggle = (tr) => {
    if (!tr) return;
    const teamId = tr.getAttribute("data-team-id");
    appState.selectedTeamId = appState.selectedTeamId === teamId ? null : teamId;
    if (appState.selectedTeamId) {
      appState.selectedRound = "all";
    }
    renderAll();
  };

  els.standingsBody.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-team-id]");
    handleTeamToggle(tr);
  });

  els.standingsBody.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const tr = e.target.closest("tr[data-team-id]");
      if (tr) {
        e.preventDefault();
        handleTeamToggle(tr);
      }
    }
  });

  els.activeTeamFilter.addEventListener("click", (e) => {
    if (e.target.closest("#btn-clear-team-filter")) {
      appState.selectedTeamId = null;
      renderAll();
    }
  });

  els.roundTabs.addEventListener("click", (e) => {
    const tab = e.target.closest("button[data-round]");
    if (!tab) return;
    const val = tab.getAttribute("data-round");
    appState.selectedRound = val === "all" ? "all" : Number.parseInt(val, 10);
    renderRoundTabs();
    renderRounds();
  });

  els.roundsList.addEventListener("input", (e) => {
    const input = e.target.closest("input.score-input");
    if (!input) return;
    const val = parseScoreValue(input.value);
    const updated = updateMatchField(
      input.dataset.scope,
      input.dataset.matchId,
      input.dataset.side,
      val
    );
    if (updated) {
      renderDerivedOnly("rounds");
    }
  });

  els.bracketContainer.addEventListener("input", (e) => {
    const input = e.target.closest("input.score-input");
    if (!input) return;
    const scope = input.dataset.scope;
    const matchId = input.dataset.matchId;
    const side = input.dataset.side;
    const val = parseScoreValue(input.value);
    const updated = updateMatchField(scope, matchId, side, val);
    if (updated) {
      const selector = `input.score-input[data-scope="${scope}"][data-match-id="${matchId}"][data-side="${side}"]`;
      renderDerivedOnly("none");
      const restored = els.bracketContainer.querySelector(selector);
      if (restored) {
        restored.focus();
      }
    }
  });

  els.bracketContainer.addEventListener("change", (e) => {
    const select = e.target.closest("#final-date-select");
    if (!select) return;
    appState.data.mataMata.final.opcaoData = select.value;
    saveState(appState.data);
    renderAll();
  });

  // Botão expandir/recolher capítulos do Regulamento Oficial
  const btnToggleRegulamento = document.getElementById("btn-toggle-regulamento");
  if (btnToggleRegulamento) {
    const syncRegButton = () => {
      const chapters = Array.from(document.querySelectorAll(".reg-chapter"));
      const allOpen = chapters.length > 0 && chapters.every((el) => el.open);
      btnToggleRegulamento.setAttribute("aria-expanded", String(allOpen));
      btnToggleRegulamento.textContent = allOpen ? "Recolher capítulos" : "Expandir todos os capítulos";
    };

    btnToggleRegulamento.addEventListener("click", () => {
      const chapters = Array.from(document.querySelectorAll(".reg-chapter"));
      const allOpen = chapters.every((el) => el.open);
      chapters.forEach((el) => {
        el.open = !allOpen;
      });
      syncRegButton();
    });

    document.querySelectorAll(".reg-chapter").forEach((el) => {
      el.addEventListener("toggle", syncRegButton);
    });
  }

  const SEMIS_POPUP_STORAGE_KEY = "campeonato_aac_semis_popup_seen";

  function maybeShowSemifinalsPopup() {
    const dialog = document.getElementById("semifinals-dialog");
    const body = document.getElementById("semifinals-dialog-body");
    const subtitle = document.getElementById("semifinals-dialog-subtitle");
    const btnClose = document.getElementById("btn-close-semifinals");
    const btnGoto = document.getElementById("btn-semis-goto-bracket");

    if (!dialog || !body || typeof dialog.showModal !== "function") return;
    if (localStorage.getItem(SEMIS_POPUP_STORAGE_KEY)) return;

    const standings = computeStandings();
    const bracket = computeBracket(standings);
    const { semifinais } = appState.data.mataMata;
    const sf1 = bracket.sf1;
    const sf2 = bracket.sf2;

    if (!sf1.home || !sf1.away || !sf2.home || !sf2.away) return;
    if (isMatchPlayed(sf1.match) || isMatchPlayed(sf2.match)) return;

    if (subtitle) {
      subtitle.textContent = `Confrontos definidos para ${semifinais.diaSemana.toLowerCase()}, ${semifinais.data}.`;
    }

    const renderPopupCard = (sf) => `
      <div class="semis-popup-card">
        <div class="semis-popup-card-head">
          <span>${escapeHtml(sf.match.titulo)}</span>
          <span>${escapeHtml(semifinais.data)} • ${escapeHtml(sf.match.horario)}</span>
        </div>
        <div class="semis-popup-match">
          <div class="semis-popup-team">
            ${renderTeamBadge(sf.home, true)}
            <div class="semis-popup-team-info">
              <span class="semis-popup-team-name">${escapeHtml(sf.home.nome)}</span>
              <span class="semis-popup-seed">${sf.match.seedCasa}º colocado</span>
            </div>
          </div>
          <span class="semis-popup-vs">VS</span>
          <div class="semis-popup-team is-away">
            ${renderTeamBadge(sf.away, true)}
            <div class="semis-popup-team-info">
              <span class="semis-popup-team-name">${escapeHtml(sf.away.nome)}</span>
              <span class="semis-popup-seed">${sf.match.seedFora}º colocado</span>
            </div>
          </div>
        </div>
      </div>
    `;

    body.innerHTML = renderPopupCard(sf1) + renderPopupCard(sf2);

    const markSeenAndClose = () => {
      localStorage.setItem(SEMIS_POPUP_STORAGE_KEY, "1");
      if (dialog.open) dialog.close();
    };

    if (btnClose) btnClose.addEventListener("click", markSeenAndClose);
    if (btnGoto) btnGoto.addEventListener("click", markSeenAndClose);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) markSeenAndClose();
    });
    dialog.addEventListener("cancel", () => {
      localStorage.setItem(SEMIS_POPUP_STORAGE_KEY, "1");
    });

    dialog.showModal();
  }

  const FINAL_POPUP_STORAGE_KEY = "campeonato_aac_final_popup_seen";

  function maybeShowFinalPopup() {
    const dialog = document.getElementById("final-dialog");
    const body = document.getElementById("final-dialog-body");
    const subtitle = document.getElementById("final-dialog-subtitle");
    const btnClose = document.getElementById("btn-close-final");
    const btnGoto = document.getElementById("btn-final-goto-bracket");

    if (!dialog || !body || typeof dialog.showModal !== "function") return;
    if (localStorage.getItem(FINAL_POPUP_STORAGE_KEY)) return;

    const standings = computeStandings();
    const bracket = computeBracket(standings);
    const fin = bracket.final;

    if (!fin.home || !fin.away) return;
    if (isMatchPlayed(fin.match)) return;

    const dateLabel = FINAL_DATE_OPTIONS[fin.match.opcaoData] || FINAL_DATE_OPTIONS["sabado"];
    const timeLabel = fin.match.horario || "16:30";
    const timeFormatted = timeLabel.replace(":", "h");

    // Injeta as cores oficiais dos finalistas no modal
    dialog.style.setProperty("--c-home", fin.home.cor);
    dialog.style.setProperty("--c-away", fin.away.cor);

    const rowMap = new Map(standings.rows.map((r) => [r.team.id, r]));
    const homeRow = rowMap.get(fin.home.id);
    const awayRow = rowMap.get(fin.away.id);

    const formatSemiPath = (sf) => {
      if (!sf || !isMatchPlayed(sf.match) || !sf.result?.winner) return "Finalista";
      const winnerIsHome = sf.result.winner.id === sf.home?.id;
      const opp = winnerIsHome ? sf.away : sf.home;
      const score = `${sf.match.golsCasa}×${sf.match.golsFora}`;
      const penText =
        Number.isInteger(sf.match.penCasa) && Number.isInteger(sf.match.penFora)
          ? ` (${winnerIsHome ? sf.match.penCasa : sf.match.penFora}×${winnerIsHome ? sf.match.penFora : sf.match.penCasa} pên.)`
          : "";
      return `SF: ${score}${penText} vs ${opp?.nome || ""}`;
    };

    const renderCrest = (team) => {
      const icon = TEAM_SHIELD_ICONS[team.id] || escapeHtml(team.sigla);
      return `<div class="final-popup-crest" style="--team-c1:${escapeHtml(team.cor)};--team-c2:${escapeHtml(team.corEscura)}" aria-hidden="true">${icon}</div>`;
    };

    const formatRecord = (row) => (row ? `${row.pts} pts • ${row.v}V ${row.e}E ${row.d}D` : "");

    if (subtitle) {
      subtitle.textContent = "A taça do Alto do Calhau está em jogo.";
    }

    body.innerHTML = `
      <div class="final-popup-stage">
        <div class="final-popup-team" style="--team-c1:${escapeHtml(fin.home.cor)}">
          ${renderCrest(fin.home)}
          <span class="final-popup-team-name">${escapeHtml(fin.home.nome)}</span>
          <span class="final-popup-team-record">${escapeHtml(formatRecord(homeRow))}</span>
          <span class="final-popup-team-path">${escapeHtml(formatSemiPath(bracket.sf1))}</span>
        </div>
        <div class="final-popup-vs-wrap">
          <span class="final-popup-vs">VS</span>
          <span class="final-popup-date">${escapeHtml(timeFormatted)}</span>
        </div>
        <div class="final-popup-team" style="--team-c1:${escapeHtml(fin.away.cor)}">
          ${renderCrest(fin.away)}
          <span class="final-popup-team-name">${escapeHtml(fin.away.nome)}</span>
          <span class="final-popup-team-record">${escapeHtml(formatRecord(awayRow))}</span>
          <span class="final-popup-team-path">${escapeHtml(formatSemiPath(bracket.sf2))}</span>
        </div>
      </div>
      <div class="final-popup-meta-strip">
        <span>${escapeHtml(dateLabel)}</span>
        <span class="final-popup-meta-sep">•</span>
        <span>${escapeHtml(timeFormatted)}</span>
        <span class="final-popup-meta-sep">•</span>
        <span>Campo ao lado do Beer Bar</span>
      </div>
    `;

    const markSeenAndClose = () => {
      localStorage.setItem(FINAL_POPUP_STORAGE_KEY, "1");
      if (dialog.open) dialog.close();
    };

    if (btnClose) btnClose.addEventListener("click", markSeenAndClose);
    if (btnGoto) btnGoto.addEventListener("click", markSeenAndClose);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) markSeenAndClose();
    });
    dialog.addEventListener("cancel", () => {
      localStorage.setItem(FINAL_POPUP_STORAGE_KEY, "1");
    });

    dialog.showModal();
  }

  syncTopbarScroll();
  renderAll();
  maybeShowSemifinalsPopup();
  maybeShowFinalPopup();
})();
