import { gameState } from '../models/gameState.js';
import { JOBS_DATA, STUDIES_DATA } from '../data/gameData.js';
import {
  getDailyEconomy,
  getFood,
  getAffectionBonusTotals,
  getEnergyBreakdown,
  getMemoryMultiplier,
  getJobXpReq,
  getStudyChainBonus,
  getStudyXpReq,
  unlockClue,
  setBanner
} from './formulas.js';
import { renderUI } from '../ui/render.js';
import { persistState } from '../ui/actions.js';

var lastSaveTimestamp = 0;
var tickAccumulator = 0;
var lastFrameTime = 0;

export function simulateOneDay() {
  var r = gameState.run;
  var m = gameState.meta;

  // 1. Advance Calendar
  r.totalDays += 1;
  r.dayOfYear += 1;
  if (r.dayOfYear > 360) {
    r.dayOfYear = 1;
    r.age += 1;
    r.socialPoints = Math.min(20, r.socialPoints + 1 + Math.floor(r.hours.social / 2));
    if (r.age > m.maxAgeEver) m.maxAgeEver = r.age;

    if (r.age === 60 && !r.anomalySlowdownWarned) {
      r.anomalySlowdownWarned = true;
      unlockClue(`clue_biology`);
      setBanner(`Has cumplido 60 años. La anomalía temporal frena el flujo del mundo: ahora puedes reencarnar con todo tu potencial o resistir brevemente.`, true);
    }
  }

  // 2. Economy
  var econ = getDailyEconomy();
  r.money += econ.net;
  if (r.money < 0) {
    // Fallback to cheaper lifestyle if broke
    r.money = 0;
    if (r.housingId !== `basement`) {
      r.housingId = `basement`;
      setBanner(`Tus fondos se agotaron; regresaste al Sótano Familiar para evitar deudas.`);
    } else if (r.foodId !== `noodles`) {
      r.foodId = `noodles`;
      setBanner(`Sin efectivo suficiente, cambiaste temporalmente a Fideos Instantáneos.`);
    }
  }

  // 3. Health
  var food = getFood();
  var affBonuses = getAffectionBonusTotals();
  var sleepRecovery = (r.hours.sleep - 6) * 0.08;
  var bioRecovery = (r.studies.biology || 0) * 0.01;
  var ageDecay = r.age >= 50 ? (r.age - 48) * -0.025 : 0;
  var healthDelta = food.healthDelta + sleepRecovery + bioRecovery + affBonuses.mateoHealth + ageDecay;
  r.health = Math.max(15, Math.min(100, r.health + healthDelta));

  // 4. Energy & Learning Multipliers
  var energy = getEnergyBreakdown().total;

  // 5. Job XP
  if (r.hours.work > 0) {
    var job = JOBS_DATA.find(function(j) { return j.id === r.activeJobId; }) || JOBS_DATA[0];
    var memJobMult = getMemoryMultiplier(m.maxJobs[job.id] || 0);
    var ergoMult = r.runUpgrades.includes(`ergo_chair`) ? 1.25 : 1.0;
    var xpGain = (r.hours.work * 1.4) * energy * memJobMult * affBonuses.jobMult * ergoMult;
    r.jobXp[job.id] = (r.jobXp[job.id] || 0) + xpGain;

    var curLvl = r.jobs[job.id] || 0;
    var req = getJobXpReq(job, curLvl);
    while (r.jobXp[job.id] >= req) {
      r.jobXp[job.id] -= req;
      curLvl += 1;
      r.jobs[job.id] = curLvl;
      if (curLvl > (m.maxJobs[job.id] || 0)) m.maxJobs[job.id] = curLvl;
      req = getJobXpReq(job, curLvl);
    }

    // QoL Auto-Promote if purchased
    if (m.permUpgrades.includes(`auto_job`) && m.autoPromoteEnabled) {
      var bestJob = job;
      JOBS_DATA.forEach(function(candidate) {
        if (candidate.checkReq(gameState) && candidate.basePay > bestJob.basePay) {
          bestJob = candidate;
        }
      });
      if (bestJob.id !== r.activeJobId) {
        r.activeJobId = bestJob.id;
        setBanner(`Agenda Automática: ascendiste automáticamente a ${bestJob.name}.`);
      }
    }
  }

  // 6. Study XP
  if (r.hours.study > 0) {
    var st = STUDIES_DATA.find(function(s) { return s.id === r.activeStudyId; }) || STUDIES_DATA[0];
    var memStMult = getMemoryMultiplier(m.maxStudies[st.id] || 0);
    var chainMult = getStudyChainBonus(st.id);
    var espressoMult = r.runUpgrades.includes(`espresso`) ? 1.25 : 1.0;
    var stXpGain = (r.hours.study * 1.35) * energy * memStMult * affBonuses.scienceMult * chainMult * espressoMult;
    r.studyXp[st.id] = (r.studyXp[st.id] || 0) + stXpGain;

    var stLvl = r.studies[st.id] || 0;
    var stReq = getStudyXpReq(st, stLvl);
    while (r.studyXp[st.id] >= stReq) {
      r.studyXp[st.id] -= stReq;
      stLvl += 1;
      r.studies[st.id] = stLvl;
      if (stLvl > (m.maxStudies[st.id] || 0)) m.maxStudies[st.id] = stLvl;
      stReq = getStudyXpReq(st, stLvl);

      if (st.id === `quantum` && stLvl === 12) {
        unlockClue(`clue_dark_plateau`);
      }
      if (st.id === `nexus` && stLvl >= 25) {
        unlockClue(`clue_nexus`);
      }
    }
  }

  // 7. Social Points passive trickle from social hours
  if (r.hours.social >= 3 && r.dayOfYear % 30 === 0) {
    r.socialPoints = Math.min(25, r.socialPoints + 1);
  }
}

export function gameLoop(now) {
  var dt = Math.min(0.25, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  var spd = gameState.ui.speed;
  if (spd > 0) {
    // Base rate: 8 days/sec at 1x, slows by 5x after age 60 (like Groundhog Life!)
    var ageSlowdown = gameState.run.age >= 60 ? 0.25 : 1.0;
    var daysPerSec = 8 * spd * ageSlowdown;
    tickAccumulator += dt * daysPerSec;
    var daysToRun = Math.floor(tickAccumulator);
    if (daysToRun > 0) {
      tickAccumulator -= daysToRun;
      var capped = Math.min(daysToRun, 60);
      for (var i = 0; i < capped; i++) {
        simulateOneDay();
      }
      renderUI();
    }
  }

  if (now - lastSaveTimestamp > 6000) {
    lastSaveTimestamp = now;
    persistState();
  }

  requestAnimationFrame(gameLoop);
}

// ============================================================================
// ACCIONES DEL JUGADOR (FUNCIONES HOISTED PARA ONCLICK)
// ============================================================================

export function startGameLoop() {
  lastFrameTime = performance.now();
  requestAnimationFrame(gameLoop);
}
