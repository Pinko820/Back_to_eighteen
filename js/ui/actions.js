import { gameState, createFreshMeta, createFreshRun } from '../models/gameState.js';
import {
  JOBS_DATA,
  STUDIES_DATA,
  LOOP_NODES_DATA,
  NPCS_DATA,
  PERM_UPGRADES_DATA,
  RUN_UPGRADES_DATA
} from '../data/gameData.js';
import {
  getProjectedChronons,
  getEnergyBreakdown,
  canGrandPrestige,
  unlockClue,
  setBanner
} from '../engine/formulas.js';
import { simulateOneDay, startGameLoop } from '../engine/simulation.js';
import { renderUI, renderCycleChart } from './render.js';

export function switchTab(tabId) {
  gameState.ui.activeTab = tabId;
  var tabs = [`lifestyle`, `work`, `lab`, `relations`, `journal`, `market`];
  tabs.forEach(function(id) {
    var btn = document.getElementById(`tab-btn-` + id);
    var panel = document.getElementById(`panel-` + id);
    if (btn) btn.setAttribute(`aria-selected`, id === tabId ? `true` : `false`);
    if (panel) {
      if (id === tabId) panel.classList.add(`active`);
      else panel.classList.remove(`active`);
    }
  });
  renderUI();
  if (tabId === `journal`) {
    renderCycleChart();
  }
}

export function setSpeed(spd) {
  if (spd === 10 && !gameState.meta.permUpgrades.includes(`fast_10x`)) return;
  gameState.ui.speed = spd;
  [0, 1, 2, 5, 10].forEach(function(v) {
    var btn = document.getElementById(`spd-` + v);
    if (btn) {
      if (v === spd) btn.classList.add(`active`);
      else btn.classList.remove(`active`);
    }
  });
  persistState();
}

export function adjustHours(field, delta) {
  var hrs = gameState.run.hours;
  var nextVal = hrs[field] + delta;
  if (nextVal < 0 || nextVal > 16) return;
  if (field === `sleep` && nextVal < 3) return;

  // Balance against another category so total always equals 24h
  var order = [`social`, `study`, `work`, `sleep`].filter(function(k) { return k !== field; });
  var adjusted = false;
  for (var i = 0; i < order.length; i++) {
    var donor = order[i];
    var minFloor = donor === `sleep` ? 3 : 0;
    if (hrs[donor] - delta >= minFloor && hrs[donor] - delta <= 16) {
      hrs[donor] -= delta;
      hrs[field] = nextVal;
      adjusted = true;
      break;
    }
  }
  if (adjusted) {
    renderUI();
    persistState();
  }
}

export function applyRoutinePreset(preset) {
  var hrs = gameState.run.hours;
  if (preset === `balanced`) {
    hrs.sleep = 8; hrs.work = 8; hrs.study = 5; hrs.social = 3;
  } else if (preset === `grind`) {
    hrs.sleep = 7; hrs.work = 7; hrs.study = 9; hrs.social = 1;
  } else if (preset === `social`) {
    hrs.sleep = 8; hrs.work = 6; hrs.study = 4; hrs.social = 6;
  }
  renderUI();
  persistState();
}

export function takeRestDay() {
  gameState.run.health = Math.min(100, gameState.run.health + 12);
  simulateOneDay();
  setBanner(`Tomaste un día tranquilo en El Péndulo para recuperar fuerzas (+12% Salud).`);
  renderUI();
  persistState();
}

export function selectHousing(id) {
  gameState.run.housingId = id;
  renderUI();
  persistState();
}

export function selectFood(id) {
  gameState.run.foodId = id;
  renderUI();
  persistState();
}

export function selectJob(id) {
  var job = JOBS_DATA.find(function(j) { return j.id === id; });
  if (!job || !job.checkReq(gameState)) return;
  gameState.run.activeJobId = id;
  renderUI();
  persistState();
}

export function selectStudy(id) {
  var st = STUDIES_DATA.find(function(s) { return s.id === id; });
  if (!st || !st.checkReq(gameState)) return;
  gameState.run.activeStudyId = id;
  renderUI();
  persistState();
}

export function investMoney(fraction) {
  var m = gameState.run.money;
  if (m <= 10) return;
  var keepBuffer = fraction === 1 ? Math.min(m, 30) : 0;
  var amount = Math.floor((m - keepBuffer) * fraction);
  if (amount <= 0) return;
  gameState.run.money -= amount;
  gameState.run.invested += amount;
  renderUI();
  persistState();
}

export function withdrawInvestments() {
  if (gameState.run.invested <= 0) return;
  gameState.run.money += gameState.run.invested;
  gameState.run.invested = 0;
  renderUI();
  persistState();
}

export function scanLoopNode(nodeId) {
  var node = LOOP_NODES_DATA.find(function(n) { return n.id === nodeId; });
  var st = gameState.meta.nodeState[nodeId];
  if (!node || !st) return;

  if (nodeId === `meseta_oscura` && (gameState.run.studies.quantum || 0) < 6) {
    setBanner(`Necesitas Física Cuántica Nv. 6 para sondear el Reactor de Meseta Oscura.`);
    return;
  }

  var energy = getEnergyBreakdown().total;
  if (energy < node.energyCost) {
    setBanner(`Tu Energía actual (×` + energy.toFixed(2) + `) es insuficiente para este escaneo (req. ×` + node.energyCost.toFixed(1) + `).`);
    return;
  }

  // Idle Loops X-Y-Z logic:
  // If unknown > 0, check an unknown item; otherwise collect remaining knownGood items!
  if (st.unknown > 0) {
    st.unknown -= 1;
    // Deterministic-feeling good discovery ratio
    var isGood = (st.unknown % 3 === 0) || (st.knownGood < node.goodCount && st.unknown < node.goodCount);
    if (isGood) {
      st.knownGood += 1;
      st.foundToday += 1;
      gameState.meta.chronons += node.rewardChronons;
      gameState.meta.totalChrononsEarned += node.rewardChronons;
      unlockClue(node.clueId);
      setBanner(`Escaneo en ${node.name}: ¡Hallaste +${node.rewardChronons} Cronones y marcaste un punto seguro para futuros ciclos!`);
    } else {
      setBanner(`Escaneo en ${node.name}: Sector vacío descartado de futuros bucles (${st.unknown} incógnitas restantes).`);
    }
  } else if (st.foundToday < st.knownGood) {
    st.foundToday += 1;
    gameState.meta.chronons += node.rewardChronons;
    gameState.meta.totalChrononsEarned += node.rewardChronons;
    unlockClue(node.clueId);
    setBanner(`Recolección rápida en ${node.name}: +${node.rewardChronons} Cronones asegurados.`);
  } else {
    setBanner(`Ya recolectaste todos los puntos conocidos de ${node.name} en este ciclo.`);
  }

  // Advance 5 days of loop effort
  for (var i = 0; i < 5; i++) simulateOneDay();
  renderUI();
  persistState();
}

export function selectNpc(npcId) {
  gameState.ui.selectedNpcId = npcId;
  renderUI();
}

export function interactNpc(npcId, mode) {
  var npc = NPCS_DATA.find(function(n) { return n.id === npcId; });
  var rel = gameState.run.relations[npcId];
  if (!npc || !rel) return;

  var romanceMult = gameState.meta.permUpgrades.includes(`romance_resonance`) ? 1.4 : 1.0;
  var voucherMult = gameState.run.runUpgrades.includes(`gift_voucher`) ? 1.3 : 1.0;
  var totalMult = romanceMult * voucherMult;

  if (mode === `talk`) {
    if (gameState.run.socialPoints < 1) {
      setBanner(`No tienes Puntos Sociales. Asigna horas a Ocio/Relaciones o avanza algunos días.`);
      return;
    }
    gameState.run.socialPoints -= 1;
    var gain = Math.round(6 * totalMult);
    rel.affection = Math.min(100, rel.affection + gain);
    rel.lastMessage = `Conversan largamente sobre los detalles pequeños que se repiten en la ciudad. (+${gain} afecto)`;
  } else if (mode === `date`) {
    if (gameState.run.socialPoints < 2 || gameState.run.money < 35) {
      setBanner(`Invitar a una cita requiere 2 Puntos Sociales y $35.`);
      return;
    }
    gameState.run.socialPoints -= 2;
    gameState.run.money -= 35;
    var dateGain = Math.round(14 * totalMult);
    rel.affection = Math.min(100, rel.affection + dateGain);
    rel.lastMessage = `Comparten una velada inolvidable lejos del ruido de los relojes. (+${dateGain} afecto)`;
  } else if (mode === `gift`) {
    if (gameState.meta.chronons < 1) {
      setBanner(`Regalar un Recuerdo Temporal cuesta 1 Cronón.`);
      return;
    }
    gameState.meta.chronons -= 1;
    var giftGain = Math.round(22 * totalMult);
    rel.affection = Math.min(100, rel.affection + giftGain);
    rel.lastMessage = `Le entregas un fragmento cristalizado del ciclo anterior. Sus ojos brillan con reconocimiento inmediato. (+${giftGain} afecto)`;
    unlockClue(npc.clueId);
  }

  if (rel.affection > (gameState.meta.maxAffection[npcId] || 0)) {
    gameState.meta.maxAffection[npcId] = rel.affection;
  }

  renderUI();
  persistState();
}

export function chooseNpcDialogue(npcId, eventId, choiceIdx) {
  var npc = NPCS_DATA.find(function(n) { return n.id === npcId; });
  var rel = gameState.run.relations[npcId];
  if (!npc || !rel) return;
  var ev = npc.events.find(function(e) { return e.id === eventId; });
  if (!ev || rel.triggeredEvents.includes(eventId)) return;
  var ch = ev.choices[choiceIdx];
  if (!ch) return;

  rel.triggeredEvents.push(eventId);
  rel.affection = Math.min(100, rel.affection + ch.aff);
  rel.lastMessage = ch.bonusMsg + ` (+${ch.aff} afecto)`;
  if (rel.affection > (gameState.meta.maxAffection[npcId] || 0)) {
    gameState.meta.maxAffection[npcId] = rel.affection;
  }
  if (ch.clue) unlockClue(ch.clue);

  renderUI();
  persistState();
}

export function buyPermUpgrade(id) {
  var upg = PERM_UPGRADES_DATA.find(function(u) { return u.id === id; });
  if (!upg || gameState.meta.permUpgrades.includes(id)) return;
  if (gameState.meta.chronons < upg.cost) return;

  gameState.meta.chronons -= upg.cost;
  gameState.meta.permUpgrades.push(id);
  setBanner(`Mejora permanente adquirida: ${upg.name}. Te acompañará en todos los ciclos futuros.`);
  renderUI();
  persistState();
}

export function buyRunUpgrade(id) {
  var upg = RUN_UPGRADES_DATA.find(function(u) { return u.id === id; });
  if (!upg || gameState.run.runUpgrades.includes(id)) return;
  if (gameState.run.money < upg.cost) return;

  gameState.run.money -= upg.cost;
  gameState.run.runUpgrades.push(id);
  setBanner(`Equipamiento adquirido para este ciclo: ${upg.name}.`);
  renderUI();
  persistState();
}

export function armPrestige() {
  gameState.ui.prestigeArmed = true;
  var box = document.getElementById(`prestige-confirm-box`);
  var btn = document.getElementById(`btn-prestige-arm`);
  if (box) box.style.display = `flex`;
  if (btn) btn.style.display = `none`;
}

export function cancelPrestige() {
  gameState.ui.prestigeArmed = false;
  var box = document.getElementById(`prestige-confirm-box`);
  var btn = document.getElementById(`btn-prestige-arm`);
  if (box) box.style.display = `none`;
  if (btn) btn.style.display = `inline-flex`;
}

function getTopBondSummary() {
  var bestName = `Ninguno`;
  var bestAff = 0;
  NPCS_DATA.forEach(function(n) {
    var a = (gameState.run.relations[n.id] && gameState.run.relations[n.id].affection) || 0;
    if (a > bestAff) {
      bestAff = a;
      bestName = n.name.split(` `)[0] + ` (` + a + `)`;
    }
  });
  return bestName;
}

export function executePrestige() {
  var gain = getProjectedChronons();
  var reason = gameState.run.age >= 60 ? `Ruptura 60 años` : `Reinicio voluntario`;
  var prevAge = gameState.run.age;

  gameState.meta.chronons += gain;
  gameState.meta.totalChrononsEarned += gain;

  gameState.meta.cycleHistory.push({
    cycle: gameState.meta.cycle,
    age: prevAge,
    reason: reason,
    topBond: getTopBondSummary(),
    chrononsGained: gain,
    baseEnergy: Math.pow(2, gameState.meta.grandPrestige || 0)
  });

  gameState.meta.cycle += 1;
  gameState.run = createFreshRun(gameState.meta);
  cancelPrestige();

  setBanner(`Ciclo #${gameState.meta.cycle} iniciado. Ganaste +${gain} Cronones y tus multiplicadores de aprendizaje permanecen intactos.`, true);
  renderUI();
  if (gameState.ui.activeTab === `journal`) renderCycleChart();
  persistState();
}

export function executeGrandPrestige() {
  if (!canGrandPrestige()) return;
  var prevAge = gameState.run.age;
  var bonusChronons = getProjectedChronons() + 15;

  gameState.meta.chronons += bonusChronons;
  gameState.meta.totalChrononsEarned += bonusChronons;
  gameState.meta.cycleHistory.push({
    cycle: gameState.meta.cycle,
    age: prevAge,
    reason: `Gran Prestigio (Nexo)`,
    topBond: getTopBondSummary(),
    chrononsGained: bonusChronons,
    baseEnergy: Math.pow(2, gameState.meta.grandPrestige + 1)
  });

  gameState.meta.grandPrestige += 1;
  gameState.meta.cycle += 1;
  // Grand Prestige resets max job/study levels like Groundhog Life, in exchange for 2x permanent base energy!
  Object.keys(gameState.meta.maxJobs).forEach(function(k) { gameState.meta.maxJobs[k] = 0; });
  Object.keys(gameState.meta.maxStudies).forEach(function(k) { gameState.meta.maxStudies[k] = 0; });

  gameState.run = createFreshRun(gameState.meta);
  setBanner(`¡Trascendiste la Anomalía! Tu Energía Base permanente ahora es ×${Math.pow(2, gameState.meta.grandPrestige)}.`, true);
  renderUI();
  persistState();
}

export function handleHardReset(btn) {
  if (btn.dataset.armed !== `true`) {
    btn.dataset.armed = `true`;
    btn.textContent = `Haz clic otra vez para confirmar`;
    return;
  }
  btn.dataset.armed = `false`;
  btn.textContent = `Borrar todo el progreso`;
  gameState.meta = createFreshMeta();
  gameState.run = createFreshRun(gameState.meta);
  gameState.ui.speed = 1;
  setSpeed(1);
  setBanner(`Memoria temporal reiniciada por completo. Comienzas un nuevo expediente en el Ciclo #1.`);
  renderUI();
  if (gameState.ui.activeTab === `journal`) renderCycleChart();
  persistState();
}

export function exportSaveData() {
  if (!window.notebookAppApi || !window.notebookAppApi.triggerFileDownload) return;
  var payload = JSON.stringify({ meta: gameState.meta, run: gameState.run }, null, 2);
  window.notebookAppApi.triggerFileDownload({
    content: payload,
    contentType: `text/plain`,
    encoding: `UTF-8`,
    filename: `cronica-del-bucle-save.json`
  });
  setBanner(`Archivo de respaldo exportado correctamente.`);
}

// ============================================================================
// RENDERIZADO DE INTERFAZ
// ============================================================================

Object.assign(window, {
  setSpeed,
  switchTab,
  adjustHours,
  applyRoutinePreset,
  takeRestDay,
  investMoney,
  withdrawInvestments,
  scanLoopNode,
  buyRunUpgrade,
  armPrestige,
  cancelPrestige,
  executePrestige,
  executeGrandPrestige,
  handleHardReset,
  exportSaveData,
  selectHousing,
  selectFood,
  selectJob,
  selectStudy,
  selectNpc,
  interactNpc,
  chooseNpcDialogue,
  buyPermUpgrade
});

export async function persistState() {
  if (!window.notebookAppApi || !window.notebookAppApi.setAppState) return;
  try {
    await window.notebookAppApi.setAppState({
      meta: gameState.meta,
      run: gameState.run,
      ui: {
        activeTab: gameState.ui.activeTab,
        selectedNpcId: gameState.ui.selectedNpcId,
        speed: gameState.ui.speed
      }
    });
    var ind = document.getElementById(`save-indicator`);
    if (ind) ind.textContent = `Sincronizado`;
  } catch (err) {
    // Silent fallback
  }
}

export async function initApp() {
  if (window.lucide && window.lucide.createIcons) {
    window.lucide.createIcons();
  }

  if (window.notebookAppApi && window.notebookAppApi.getAppState) {
    try {
      var saved = await window.notebookAppApi.getAppState();
      if (saved && saved.meta && saved.run) {
        gameState.meta = Object.assign(createFreshMeta(), saved.meta);
        gameState.run = Object.assign(createFreshRun(gameState.meta), saved.run);
        if (saved.ui) {
          gameState.ui.activeTab = saved.ui.activeTab || `lifestyle`;
          gameState.ui.selectedNpcId = saved.ui.selectedNpcId || `valentina`;
          gameState.ui.speed = typeof saved.ui.speed === `number` ? saved.ui.speed : 1;
        }
        setBanner(`Sesión restaurada en el Ciclo #${gameState.meta.cycle} (Edad ${gameState.run.age}).`);
      }
    } catch (e) {
      // Continue with fresh state
    }
  }

  setSpeed(gameState.ui.speed);
  switchTab(gameState.ui.activeTab);
  renderUI();

  if (window.notebookAppApi && window.notebookAppApi.notifyAppReady) {
    window.notebookAppApi.notifyAppReady();
  }

  startGameLoop();
}
