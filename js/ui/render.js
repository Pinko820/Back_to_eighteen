import { gameState } from '../models/gameState.js';
import {
  HOUSING_DATA,
  FOOD_DATA,
  JOBS_DATA,
  STUDIES_DATA,
  LOOP_NODES_DATA,
  NPCS_DATA,
  CLUES_DATA,
  PERM_UPGRADES_DATA,
  RUN_UPGRADES_DATA
} from '../data/gameData.js';
import {
  getDailyEconomy,
  getEnergyBreakdown,
  getHappinessBreakdown,
  getHousing,
  getFood,
  getMemoryMultiplier,
  getJobXpReq,
  getStudyXpReq,
  getStudyChainBonus,
  getAffectionBonusTotals,
  getNexusProgressPct,
  getProjectedChronons,
  canGrandPrestige
} from '../engine/formulas.js';

var cycleChartInstance = null;

function getBondStage(aff) {
  if (aff >= 85) return `Amor Temporal`;
  if (aff >= 60) return `Cómplice`;
  if (aff >= 40) return `Confidente`;
  if (aff >= 20) return `Cercano`;
  return `Conocido`;
}

export function renderNpcAvatar(npc) {
  // Geometric observatory portrait SVG using current accent color
  return `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <circle cx="16" cy="11" r="5" stroke="currentColor" stroke-width="1.6"/>
    <path d="M6 27c1.5-5.2 5.5-8 10-8s8.5 2.8 10 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="25" cy="7" r="2" fill="currentColor" opacity="0.6"/>
  </svg>`;
}

export function renderSidebar() {
  var r = gameState.run;
  var m = gameState.meta;
  var econ = getDailyEconomy();
  var energy = getEnergyBreakdown();
  var happy = getHappinessBreakdown();

  var hdrBadge = document.getElementById(`hdr-cycle-badge`);
  if (hdrBadge) hdrBadge.textContent = `Ciclo #${m.cycle} · Gran Prestigio ${m.grandPrestige}`;

  var spd10 = document.getElementById(`spd-10`);
  if (spd10) spd10.disabled = !m.permUpgrades.includes(`fast_10x`);

  var elAge = document.getElementById(`ui-age`);
  if (elAge) elAge.textContent = `Edad ` + r.age;

  var elDay = document.getElementById(`ui-day`);
  if (elDay) elDay.textContent = `Día ${r.dayOfYear} / 360`;

  var pctAge = Math.min(100, ((r.age - 18 + r.dayOfYear / 360) / 42) * 100);
  var elAgeBar = document.getElementById(`ui-age-bar`);
  if (elAgeBar) {
    elAgeBar.style.width = pctAge.toFixed(1) + `%`;
    elAgeBar.className = `progress-fill` + (r.age >= 60 ? ` danger` : r.age >= 50 ? ` warn` : ``);
  }

  var elAnomClock = document.getElementById(`ui-anomaly-clock`);
  if (elAnomClock) {
    elAnomClock.textContent = r.age >= 60 ? `¡Anomalía activa (×0.25 vel.)!` : `Anomalía: 60 años`;
  }

  var elMoney = document.getElementById(`ui-money`);
  if (elMoney) {
    var netSign = econ.net >= 0 ? `+` : ``;
    var netClass = econ.net >= 0 ? `pos` : `neg`;
    elMoney.innerHTML = `$${Math.floor(r.money).toLocaleString(`es-MX`)}<span class="stat-sub ${netClass}">${netSign}$${econ.net.toFixed(1)} / día</span>`;
  }

  var elEnergy = document.getElementById(`ui-energy`);
  if (elEnergy) {
    elEnergy.innerHTML = `×${energy.total.toFixed(2)}<span class="stat-sub">Base ×${energy.grandPrestige.toFixed(0)}</span>`;
  }

  var elHealth = document.getElementById(`ui-health`);
  if (elHealth) {
    elHealth.innerHTML = `${Math.round(r.health)}%<span class="stat-sub">${r.health < 35 ? `¡Fatiga severa!` : `Estable`}</span>`;
    elHealth.className = `stat-val ` + (r.health < 40 ? `neg` : `pos`);
  }

  var elHappy = document.getElementById(`ui-happiness`);
  if (elHappy) {
    elHappy.innerHTML = `×${happy.total.toFixed(2)}<span class="stat-sub">${getHousing().name}</span>`;
  }

  var elChronons = document.getElementById(`ui-chronons`);
  if (elChronons) {
    elChronons.innerHTML = `${m.chronons}<span class="stat-sub">Total hist.: ${m.totalChrononsEarned}</span>`;
  }

  var activeJob = JOBS_DATA.find(function(j) { return j.id === r.activeJobId; });
  var activeStudy = STUDIES_DATA.find(function(s) { return s.id === r.activeStudyId; });
  var elJob = document.getElementById(`ui-active-job`);
  if (elJob && activeJob) elJob.textContent = `${activeJob.name} (Nv.${r.jobs[activeJob.id] || 0})`;

  var elStudy = document.getElementById(`ui-active-study`);
  if (elStudy && activeStudy) elStudy.textContent = `${activeStudy.name} (Nv.${r.studies[activeStudy.id] || 0})`;

  var nexusPct = getNexusProgressPct();
  var elNexus = document.getElementById(`ui-nexus-pct`);
  if (elNexus) elNexus.textContent = nexusPct.toFixed(0) + `%`;
  var elNexusBar = document.getElementById(`ui-nexus-bar`);
  if (elNexusBar) elNexusBar.style.width = nexusPct + `%`;

  var gainC = getProjectedChronons();
  var elGainC = document.getElementById(`ui-gain-chronons`);
  if (elGainC) elGainC.textContent = `+` + gainC;

  var elNextE = document.getElementById(`ui-next-base-energy`);
  if (elNextE) elNextE.textContent = `×` + Math.pow(2, m.grandPrestige).toFixed(2);

  var pBox = document.getElementById(`prestige-box`);
  if (pBox) {
    if (r.age >= 60) pBox.classList.add(`urgent`);
    else pBox.classList.remove(`urgent`);
  }

  var grandBtn = document.getElementById(`btn-grand-prestige`);
  if (grandBtn) {
    grandBtn.style.display = canGrandPrestige() ? `inline-flex` : `none`;
  }
}

export function renderLifestyleTab() {
  var r = gameState.run;
  var hrs = r.hours;

  [`sleep`, `work`, `study`, `social`].forEach(function(k) {
    var el = document.getElementById(`hrs-` + k);
    if (el) el.textContent = hrs[k] + `h`;
    var bar = document.getElementById(`bar-` + k);
    if (bar) bar.style.width = ((hrs[k] / 24) * 100).toFixed(1) + `%`;
  });

  var sp = document.getElementById(`ui-social-pts`);
  if (sp) sp.textContent = `Puntos sociales disponibles: ` + r.socialPoints;

  // Breakdown table
  var energy = getEnergyBreakdown();
  var happy = getHappinessBreakdown();
  var tbody = document.getElementById(`energy-breakdown-body`);
  if (tbody) {
    var rows = [
      { mod: `Base del Ciclo (Gran Prestigio)`, src: `Ciclo #${gameState.meta.cycle}`, val: `×${energy.grandPrestige.toFixed(2)}` },
      { mod: `Vivienda`, src: getHousing().name, val: `+${happy.housing.toFixed(2)} Ánimo` },
      { mod: `Sueño y Ocio`, src: `${hrs.sleep}h sueño · ${hrs.social}h ocio`, val: `+${(happy.sleep + happy.social).toFixed(2)} Ánimo` },
      { mod: `Alimentación`, src: getFood().name, val: `×${energy.food.toFixed(2)}` },
      { mod: `Nutrición y Biología`, src: `Nv. ${r.studies.biology || 0}`, val: `×${energy.biology.toFixed(2)}` },
      { mod: `Salud Corporal`, src: `${Math.round(r.health)}%`, val: `×${energy.health.toFixed(2)}` },
      { mod: `Vínculo con Elena`, src: `Afecto ${(r.relations.elena && r.relations.elena.affection) || 0}`, val: `×${energy.elena.toFixed(2)}` },
      { mod: `Energía Efectiva Total`, src: `Multiplicador global XP`, val: `×${energy.total.toFixed(2)}`, strong: true }
    ];
    tbody.innerHTML = rows.map(function(row) {
      return `<tr>
        <td>${row.strong ? `<strong>${row.mod}</strong>` : row.mod}</td>
        <td style="color: var(--on-surface-variant);">${row.src}</td>
        <td class="num">${row.strong ? `<strong style="color: var(--primary);">${row.val}</strong>` : row.val}</td>
      </tr>`;
    }).join(``);
  }

  // Housing cards
  var hGrid = document.getElementById(`housing-grid`);
  if (hGrid) {
    hGrid.innerHTML = HOUSING_DATA.map(function(h) {
      var active = r.housingId === h.id;
      return `<article class="item-card ${active ? `active-choice` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${h.name}</h4>
            <span class="badge ${active ? `badge-brass` : ``}">$${h.cost}/día</span>
          </div>
          <p style="margin: var(--space-xs) 0; color: var(--on-surface-variant);">${h.desc}</p>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="tabular" style="color: var(--tertiary);">+${h.happy.toFixed(2)} Ánimo</span>
          <button type="button" class="btn btn-sm ${active ? `btn-primary` : `btn-secondary`}" onclick="selectHousing('${h.id}')">
            ${active ? `Habitando` : `Mudarse`}
          </button>
        </div>
      </article>`;
    }).join(``);
  }

  // Food cards
  var fGrid = document.getElementById(`food-grid`);
  if (fGrid) {
    fGrid.innerHTML = FOOD_DATA.map(function(f) {
      var active = r.foodId === f.id;
      var hTxt = (f.healthDelta >= 0 ? `+` : ``) + f.healthDelta.toFixed(2) + ` Salud/d`;
      return `<article class="item-card ${active ? `active-choice` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${f.name}</h4>
            <span class="badge ${active ? `badge-brass` : ``}">$${f.cost}/día</span>
          </div>
          <p style="margin: var(--space-xs) 0; color: var(--on-surface-variant);">${f.desc}</p>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="tabular" style="color: var(--positive);">×${f.energyMult.toFixed(2)} · ${hTxt}</span>
          <button type="button" class="btn btn-sm ${active ? `btn-primary` : `btn-secondary`}" onclick="selectFood('${f.id}')">
            ${active ? `Elegido` : `Seleccionar`}
          </button>
        </div>
      </article>`;
    }).join(``);
  }
}

export function renderWorkTab() {
  var r = gameState.run;
  var m = gameState.meta;
  var econ = getDailyEconomy();

  var incBadge = document.getElementById(`ui-job-income-badge`);
  if (incBadge) incBadge.textContent = `Ingreso laboral: +$${econ.jobIncome.toFixed(1)}/día`;

  var invBal = document.getElementById(`ui-invest-balance`);
  if (invBal) invBal.textContent = `$${Math.floor(r.invested).toLocaleString(`es-MX`)} invertidos`;

  var invYld = document.getElementById(`ui-invest-yield`);
  if (invYld) invYld.textContent = `+$${econ.investIncome.toFixed(2)} / día (${(econ.dailyRate * 100).toFixed(2)}% diario)`;

  var container = document.getElementById(`jobs-container`);
  if (!container) return;

  var branches = [`Comercio Local`, `Núcleo Horizonte`, `Meseta Oscura`];
  container.innerHTML = branches.map(function(branch) {
    var branchJobs = JOBS_DATA.filter(function(j) { return j.branch === branch; });
    var cardsHtml = branchJobs.map(function(j) {
      var unlocked = j.checkReq(gameState);
      var active = r.activeJobId === j.id;
      var lvl = r.jobs[j.id] || 0;
      var maxLvl = m.maxJobs[j.id] || 0;
      var memMult = getMemoryMultiplier(maxLvl);
      var reqXp = getJobXpReq(j, lvl);
      var xpPct = Math.min(100, ((r.jobXp[j.id] || 0) / reqXp) * 100);
      var pay = j.basePay * (1 + lvl * 0.14);

      return `<article class="item-card ${active ? `active-choice` : ``} ${!unlocked ? `locked` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${j.name}</h4>
            <span class="badge ${active ? `badge-brass` : ``}">Nv. ${lvl}</span>
          </div>
          <div class="item-meta" style="margin-top: var(--space-xs);">
            Salario base: $${pay.toFixed(1)}/día (8h) · Memoria: ×${memMult.toFixed(2)} (Máx Nv.${maxLvl})
          </div>
          <div class="progress-track" style="margin: var(--space-sm) 0;">
            <div class="progress-fill" style="width:${xpPct.toFixed(1)}%;"></div>
          </div>
          <div style="font-size: var(--label-size); color: var(--on-surface-variant);">
            ${unlocked ? `Progreso XP: ${Math.floor(r.jobXp[j.id] || 0)} / ${reqXp}` : `Requisito: ${j.reqDesc}`}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-sm ${active ? `btn-primary` : `btn-secondary`}" ${!unlocked ? `disabled` : ``} onclick="selectJob('${j.id}')">
            ${active ? `Trabajando aquí` : (unlocked ? `Activar empleo` : `Bloqueado`)}
          </button>
        </div>
      </article>`;
    }).join(``);

    return `<div>
      <div class="coord-label" style="margin-bottom: var(--space-sm);">${branch.toUpperCase()}</div>
      <div class="card-grid">${cardsHtml}</div>
    </div>`;
  }).join(``);
}

export function renderLabTab() {
  var r = gameState.run;
  var m = gameState.meta;
  var energy = getEnergyBreakdown().total;
  var affBonuses = getAffectionBonusTotals();

  var spdBadge = document.getElementById(`ui-study-speed-badge`);
  if (spdBadge) spdBadge.textContent = `Potencia estudio: ×${(energy * affBonuses.scienceMult).toFixed(2)}`;

  var sGrid = document.getElementById(`studies-grid`);
  if (sGrid) {
    sGrid.innerHTML = STUDIES_DATA.map(function(st) {
      var unlocked = st.checkReq(gameState);
      var active = r.activeStudyId === st.id;
      var lvl = r.studies[st.id] || 0;
      var maxLvl = m.maxStudies[st.id] || 0;
      var memMult = getMemoryMultiplier(maxLvl);
      var chain = getStudyChainBonus(st.id);
      var reqXp = getStudyXpReq(st, lvl);
      var xpPct = Math.min(100, ((r.studyXp[st.id] || 0) / reqXp) * 100);

      return `<article class="item-card ${active ? `active-choice` : ``} ${!unlocked ? `locked` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${st.name}</h4>
            <span class="badge ${active ? `badge-positive` : ``}">Nv. ${lvl}</span>
          </div>
          <p style="margin: var(--space-xs) 0; color: var(--on-surface-variant);">${st.effectDesc}</p>
          <div class="item-meta">Memoria: ×${memMult.toFixed(2)} (Máx ${maxLvl}) · Sinergia: ×${chain.toFixed(2)}</div>
          <div class="progress-track" style="margin: var(--space-sm) 0;">
            <div class="progress-fill positive" style="width:${xpPct.toFixed(1)}%;"></div>
          </div>
          <div style="font-size: var(--label-size); color: var(--on-surface-variant);">
            ${unlocked ? `XP: ${Math.floor(r.studyXp[st.id] || 0)} / ${reqXp}` : `Requisito: ${st.reqDesc}`}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-sm ${active ? `btn-primary` : `btn-secondary`}" ${!unlocked ? `disabled` : ``} onclick="selectStudy('${st.id}')">
            ${active ? `Investigando` : (unlocked ? `Estudiar` : `Bloqueado`)}
          </button>
        </div>
      </article>`;
    }).join(``);
  }

  var nGrid = document.getElementById(`loop-nodes-grid`);
  if (nGrid) {
    nGrid.innerHTML = LOOP_NODES_DATA.map(function(nd) {
      var st = m.nodeState[nd.id];
      var locked = nd.id === `meseta_oscura` && (r.studies.quantum || 0) < 6;
      var canScan = !locked && energy >= nd.energyCost && (st.unknown > 0 || st.foundToday < st.knownGood);
      return `<article class="observation-well">
        <div class="item-head">
          <h4 class="item-title">${nd.name}</h4>
          <span class="badge badge-brass">${st.foundToday} - ${st.knownGood} - ${st.unknown}</span>
        </div>
        <p style="margin: var(--space-xs) 0; font-family: var(--font-body); color: var(--on-surface-variant);">${nd.desc}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-sm); margin-top: var(--space-sm);">
          <span class="tabular" style="font-size: var(--label-size); color: var(--tertiary);">Req. ×${nd.energyCost.toFixed(1)} Energía · +${nd.rewardChronons} Cronones</span>
          <button type="button" class="btn btn-sky btn-sm" ${!canScan ? `disabled` : ``} onclick="scanLoopNode('${nd.id}')">
            ${locked ? `Req. Cuántica 6` : `Escanear (+5d)`}
          </button>
        </div>
      </article>`;
    }).join(``);
  }
}

export function renderRelationsTab() {
  var r = gameState.run;
  var badge = document.getElementById(`ui-rel-social-badge`);
  if (badge) badge.textContent = `Puntos Sociales disponibles: ` + r.socialPoints;

  var grid = document.getElementById(`npc-cards-grid`);
  if (grid) {
    grid.innerHTML = NPCS_DATA.map(function(npc) {
      var rel = r.relations[npc.id];
      var aff = rel.affection || 0;
      var selected = gameState.ui.selectedNpcId === npc.id;
      return `<button type="button" class="npc-card ${selected ? `selected` : ``}" onclick="selectNpc('${npc.id}')">
        <div class="npc-header">
          <div class="npc-avatar" style="color: ${npc.accent};">${renderNpcAvatar(npc)}</div>
          <div>
            <div style="font-family: var(--font-headline); font-size: var(--subhead-size); font-weight:500;">${npc.name}</div>
            <div style="font-size: var(--label-size); color: var(--on-surface-variant);">${npc.role}</div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="badge badge-love">${getBondStage(aff)}</span>
          <span class="tabular">${aff} / 100</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill love" style="width:${aff}%;"></div>
        </div>
      </button>`;
    }).join(``);
  }

  var detail = document.getElementById(`npc-detail-panel`);
  if (!detail) return;
  var npc = NPCS_DATA.find(function(n) { return n.id === gameState.ui.selectedNpcId; }) || NPCS_DATA[0];
  var rel = r.relations[npc.id];
  var aff = rel.affection || 0;
  var maxAff = gameState.meta.maxAffection[npc.id] || 0;

  // Check if an interactive Dating-Sim milestone event is pending
  var pendingEvent = npc.events.find(function(ev) {
    return aff >= ev.reqAff && !rel.triggeredEvents.includes(ev.id);
  });

  var eventHtml = ``;
  if (pendingEvent) {
    var choicesHtml = pendingEvent.choices.map(function(ch, idx) {
      return `<button type="button" class="btn btn-secondary" style="justify-content:flex-start; text-align:left;" onclick="chooseNpcDialogue('${npc.id}', '${pendingEvent.id}', ${idx})">${ch.text}</button>`;
    }).join(``);
    eventHtml = `<div class="observation-well" style="border-color: var(--love);">
      <div class="coord-label" style="color: var(--love); margin-bottom: var(--space-xs);">EVENTO DE VÍNCULO DESBLOQUEADO</div>
      <p style="margin: 0 0 var(--space-sm); font-family: var(--font-headline); font-size: var(--subhead-size);">${pendingEvent.prompt}</p>
      <div class="choice-list">${choicesHtml}</div>
    </div>`;
  }

  detail.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:var(--space-md);">
      <div style="display:flex; gap:var(--space-md); align-items:center;">
        <div class="npc-avatar" style="width:56px; height:56px; color:${npc.accent};">${renderNpcAvatar(npc)}</div>
        <div>
          <span class="coord-label">${npc.awareness}</span>
          <h3 class="section-title" style="margin-top:2px;">${npc.name} — ${npc.role}</h3>
          <div style="font-size: var(--label-size); color: var(--on-surface-variant);">Bono activo: ${npc.bonusDesc}</div>
        </div>
      </div>
      <div style="text-align:right;">
        <span class="badge badge-love">${getBondStage(aff)} (${aff}/100)</span>
        <div class="tabular" style="font-size: var(--label-size); color: var(--on-surface-variant); margin-top:4px;">Máx. histórico: ${maxAff}/100</div>
      </div>
    </div>

    <div class="dialogue-box">${rel.lastMessage}</div>
    <div style="font-size: var(--label-size); color: var(--on-surface-variant);"><strong>Afinidades:</strong> ${npc.likes}</div>

    ${eventHtml}

    <div style="display:flex; flex-wrap:wrap; gap:var(--space-sm);">
      <button type="button" class="btn btn-secondary" ${r.socialPoints < 1 ? `disabled` : ``} onclick="interactNpc('${npc.id}', 'talk')">
        Conversar (1 Pto. Social)
      </button>
      <button type="button" class="btn btn-love" ${(r.socialPoints < 2 || r.money < 35) ? `disabled` : ``} onclick="interactNpc('${npc.id}', 'date')">
        Invitar a cita en El Péndulo (2 Pts · $35)
      </button>
      <button type="button" class="btn btn-primary" ${gameState.meta.chronons < 1 ? `disabled` : ``} onclick="interactNpc('${npc.id}', 'gift')">
        Regalar Recuerdo Temporal (1 Cronón)
      </button>
    </div>
  `;
}

export function renderJournalTab() {
  var m = gameState.meta;
  var badge = document.getElementById(`ui-clues-count`);
  if (badge) badge.textContent = `${m.clues.length} / ${CLUES_DATA.length} pistas descubiertas`;

  var cList = document.getElementById(`clues-list`);
  if (cList) {
    cList.innerHTML = CLUES_DATA.map(function(cl) {
      var found = m.clues.includes(cl.id);
      return `<div class="observation-well" style="opacity: ${found ? `1` : `0.55`};">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color: ${found ? `var(--primary)` : `var(--on-surface-variant)`};">${found ? cl.title : `Pista aún cifrada`}</strong>
          <span class="badge ${found ? `badge-positive` : ``}">${found ? `Archivada` : `Pendiente`}</span>
        </div>
        <p style="margin: var(--space-xs) 0 0; font-family: var(--font-body); font-size: var(--body-size); color: var(--on-surface-variant);">
          ${found ? cl.text : `Explora nodos del laboratorio, avanza ciencias o profundiza vínculos para revelar esta evidencia.`}
        </p>
      </div>`;
    }).join(``);
  }

  var tbody = document.getElementById(`cycles-history-body`);
  if (tbody) {
    if (m.cycleHistory.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="color: var(--on-surface-variant);">Aún estás en tu primer ciclo. Cuando reinicies tu vida o alcances los 60 años, tu historial aparecerá aquí.</td></tr>`;
    } else {
      tbody.innerHTML = m.cycleHistory.slice().reverse().map(function(c) {
        return `<tr>
          <td class="tabular">#${c.cycle}</td>
          <td class="tabular">${c.age} años</td>
          <td>${c.reason}</td>
          <td>${c.topBond}</td>
          <td class="num" style="color: var(--primary);">+${c.chrononsGained}</td>
          <td class="num">×${c.baseEnergy.toFixed(2)}</td>
        </tr>`;
      }).join(``);
    }
  }
}

export function renderCycleChart() {
  var canvas = document.getElementById(`cycle-chart`);
  var emptyNote = document.getElementById(`chart-empty-note`);
  if (!canvas || typeof Chart === `undefined`) return;

  var hist = gameState.meta.cycleHistory;
  var labels = hist.length > 0 ? hist.map(function(h) { return `C` + h.cycle; }) : [`C1 (Actual)`];
  var chrononsSeries = hist.length > 0 ? hist.map(function(h) { return h.chrononsGained; }) : [getProjectedChronons()];
  var ageSeries = hist.length > 0 ? hist.map(function(h) { return h.age; }) : [gameState.run.age];

  if (emptyNote) {
    emptyNote.style.display = hist.length > 0 ? `none` : `block`;
  }

  if (cycleChartInstance) {
    cycleChartInstance.destroy();
  }

  var styles = getComputedStyle(document.documentElement);
  var col1 = styles.getPropertyValue(`--data-1`).trim();
  var col2 = styles.getPropertyValue(`--data-2`).trim();
  var gridCol = styles.getPropertyValue(`--outline-variant`).trim();
  var txtCol = styles.getPropertyValue(`--on-surface-variant`).trim();

  cycleChartInstance = new Chart(canvas.getContext(`2d`), {
    type: `line`,
    data: {
      labels: labels,
      datasets: [
        {
          label: `Cronones ganados`,
          data: chrononsSeries,
          borderColor: col1,
          backgroundColor: col1,
          tension: 0.25,
          borderWidth: 2,
          pointRadius: 4
        },
        {
          label: `Edad alcanzada`,
          data: ageSeries,
          borderColor: col2,
          backgroundColor: col2,
          tension: 0.25,
          borderWidth: 2,
          pointRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: txtCol } }
      },
      scales: {
        x: { ticks: { color: txtCol }, grid: { color: gridCol } },
        y: { ticks: { color: txtCol }, grid: { color: gridCol }, beginAtZero: true }
      }
    }
  });
}

export function renderMarketTab() {
  var m = gameState.meta;
  var r = gameState.run;

  var badge = document.getElementById(`ui-market-chronons`);
  if (badge) badge.textContent = `Cronones disponibles: ` + m.chronons;

  var pGrid = document.getElementById(`perm-upgrades-grid`);
  if (pGrid) {
    pGrid.innerHTML = PERM_UPGRADES_DATA.map(function(u) {
      var owned = m.permUpgrades.includes(u.id);
      var canBuy = !owned && m.chronons >= u.cost;
      return `<article class="item-card ${owned ? `active-choice` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${u.name}</h4>
            <span class="badge badge-brass">${owned ? `Adquirido` : `${u.cost} Cronones`}</span>
          </div>
          <p style="margin: var(--space-xs) 0; color: var(--on-surface-variant);">${u.desc}</p>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-sm ${owned ? `btn-secondary` : `btn-primary`}" ${!canBuy ? `disabled` : ``} onclick="buyPermUpgrade('${u.id}')">
            ${owned ? `Activo permanentemente` : `Desbloquear`}
          </button>
        </div>
      </article>`;
    }).join(``);
  }

  var rGrid = document.getElementById(`run-upgrades-grid`);
  if (rGrid) {
    rGrid.innerHTML = RUN_UPGRADES_DATA.map(function(u) {
      var owned = r.runUpgrades.includes(u.id);
      var canBuy = !owned && r.money >= u.cost;
      return `<article class="item-card ${owned ? `active-choice` : ``}">
        <div>
          <div class="item-head">
            <h4 class="item-title">${u.name}</h4>
            <span class="badge">${owned ? `Activo en ciclo` : `$${u.cost}`}</span>
          </div>
          <p style="margin: var(--space-xs) 0; color: var(--on-surface-variant);">${u.desc}</p>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-sm ${owned ? `btn-secondary` : `btn-sky`}" ${!canBuy ? `disabled` : ``} onclick="buyRunUpgrade('${u.id}')">
            ${owned ? `Comprado este ciclo` : `Comprar ($${u.cost})`}
          </button>
        </div>
      </article>`;
    }).join(``);
  }
}

export function renderUI() {
  renderSidebar();
  var tab = gameState.ui.activeTab;
  if (tab === `lifestyle`) renderLifestyleTab();
  else if (tab === `work`) renderWorkTab();
  else if (tab === `lab`) renderLabTab();
  else if (tab === `relations`) renderRelationsTab();
  else if (tab === `journal`) renderJournalTab();
  else if (tab === `market`) renderMarketTab();
}

// ============================================================================
// PERSISTENCIA CON GEMINI NOTEBOOK SHIM API & ARRANQUE
// ============================================================================
