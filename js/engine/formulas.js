import { gameState } from '../models/gameState.js';
import {
  HOUSING_DATA,
  FOOD_DATA,
  JOBS_DATA,
  CLUES_DATA
} from '../data/gameData.js';

export function getHousing() {
  return HOUSING_DATA.find(function(h) { return h.id === gameState.run.housingId; }) || HOUSING_DATA[0];
}

export function getFood() {
  return FOOD_DATA.find(function(f) { return f.id === gameState.run.foodId; }) || FOOD_DATA[1];
}

export function getMemoryMultiplier(maxLevel) {
  if (!maxLevel || maxLevel <= 0) return 1;
  var echoBonus = gameState.meta.permUpgrades.includes(`memory_echo`) ? 1.35 : 1.0;
  return 1 + (0.18 * Math.pow(maxLevel, 0.72) * echoBonus);
}

export function getAffectionBonusTotals() {
  var rel = gameState.run.relations;
  var valAff = (rel.valentina && rel.valentina.affection) || 0;
  var matAff = (rel.mateo && rel.mateo.affection) || 0;
  var camAff = (rel.camila && rel.camila.affection) || 0;
  var julAff = (rel.julian && rel.julian.affection) || 0;
  var eleAff = (rel.elena && rel.elena.affection) || 0;
  return {
    scienceMult: 1 + Math.floor(valAff / 5) * 0.02,
    mateoHappy: Math.floor(matAff / 5) * 0.015,
    mateoHealth: Math.floor(matAff / 5) * 0.02,
    expenseDiscount: Math.min(0.35, Math.floor(camAff / 5) * 0.005),
    camilaYield: Math.floor(camAff / 5) * 0.0001,
    jobMult: 1 + Math.floor(julAff / 5) * 0.02,
    elenaEnergy: 1 + Math.floor(eleAff / 5) * 0.025
  };
}

export function getHappinessBreakdown() {
  var h = getHousing();
  var hrs = gameState.run.hours;
  var affBonuses = getAffectionBonusTotals();
  var sleepHappy = Math.min(0.45, hrs.sleep * 0.055);
  var socialHappy = Math.min(0.55, hrs.social * 0.10);
  var workStress = Math.max(0, (hrs.work - 8) * -0.05);
  var ageFactor = gameState.run.age >= 60 ? -0.25 : 0;
  var total = Math.max(0.50, 0.75 + h.happy + sleepHappy + socialHappy + workStress + affBonuses.mateoHappy + ageFactor);
  return {
    base: 0.75,
    housing: h.happy,
    sleep: sleepHappy,
    social: socialHappy,
    workStress: workStress,
    mateo: affBonuses.mateoHappy,
    ageFactor: ageFactor,
    total: total
  };
}

export function getEnergyBreakdown() {
  var food = getFood();
  var happy = getHappinessBreakdown();
  var affBonuses = getAffectionBonusTotals();
  var bioLvl = gameState.run.studies.biology || 0;
  var bioMult = 1 + bioLvl * 0.015;
  var healthMult = gameState.run.health < 35 ? 0.65 : (0.85 + (gameState.run.health / 100) * 0.25);
  var grandMult = Math.pow(2, gameState.meta.grandPrestige || 0);
  var speedQoL = gameState.meta.permUpgrades.includes(`fast_10x`) ? 1.15 : 1.0;
  var total = 1.0 * food.energyMult * bioMult * happy.total * healthMult * affBonuses.elenaEnergy * grandMult * speedQoL;
  return {
    base: 1.0,
    food: food.energyMult,
    biology: bioMult,
    happiness: happy.total,
    health: healthMult,
    elena: affBonuses.elenaEnergy,
    grandPrestige: grandMult,
    qol: speedQoL,
    total: total
  };
}

export function getDailyEconomy() {
  var job = JOBS_DATA.find(function(j) { return j.id === gameState.run.activeJobId; }) || JOBS_DATA[0];
  var jobLvl = gameState.run.jobs[job.id] || 0;
  var workRatio = gameState.run.hours.work / 8;
  var jobIncome = job.basePay * (1 + jobLvl * 0.14) * workRatio;

  var affBonuses = getAffectionBonusTotals();
  var finLvl = gameState.run.studies.finance || 0;
  var ledgerBonus = gameState.run.runUpgrades.includes(`smart_ledger`) ? 0.0025 : 0;
  var dailyRate = 0.004 + (finLvl * 0.0004) + affBonuses.camilaYield + ledgerBonus;
  var investIncome = gameState.run.invested * dailyRate;

  var housing = getHousing();
  var food = getFood();
  var rawExpenses = housing.cost + food.cost;
  var expenses = rawExpenses * (1 - affBonuses.expenseDiscount);

  return {
    jobIncome: jobIncome,
    investIncome: investIncome,
    dailyRate: dailyRate,
    totalIncome: jobIncome + investIncome,
    expenses: expenses,
    net: (jobIncome + investIncome) - expenses
  };
}

export function getJobXpReq(job, lvl) {
  return Math.floor(job.xpReqBase * Math.pow(1.18, lvl));
}

export function getStudyXpReq(study, lvl) {
  return Math.floor(study.xpReqBase * Math.pow(1.21, lvl));
}

export function getStudyChainBonus(studyId) {
  var st = gameState.run.studies;
  if (studyId === `quantum`) return 1 + (st.logic || 0) * 0.04;
  if (studyId === `chrono`) return 1 + (st.quantum || 0) * 0.05;
  if (studyId === `nexus`) return 1 + (st.chrono || 0) * 0.06;
  return 1;
}

export function getProjectedChronons() {
  // Square-root diminishing curve based on cycle achievements (The Math of Idle Games Part III)
  var studySum = 0;
  Object.keys(gameState.run.studies).forEach(function(k) { studySum += gameState.run.studies[k] || 0; });
  var affSum = 0;
  Object.keys(gameState.run.relations).forEach(function(k) { affSum += gameState.run.relations[k].affection || 0; });
  var chronoLvl = gameState.run.studies.chrono || 0;
  var ageBonus = Math.max(0, gameState.run.age - 18) * 0.5;
  var score = studySum * 2.5 + affSum * 0.6 + ageBonus + Math.sqrt(Math.max(0, gameState.run.money + gameState.run.invested)) * 0.15;
  var raw = Math.floor(Math.sqrt(score / 8) * (1 + chronoLvl * 0.08));
  return Math.max(gameState.run.age >= 24 ? 1 : 0, raw);
}

export function getNexusProgressPct() {
  var nexusLvl = gameState.run.studies.nexus || 0;
  return Math.min(100, nexusLvl * 4);
}

export function canGrandPrestige() {
  var pct = getNexusProgressPct();
  var hasConfidant = Object.keys(gameState.run.relations).some(function(k) {
    return (gameState.run.relations[k].affection || 0) >= 60;
  });
  return pct >= 100 && hasConfidant;
}

export function unlockClue(clueId) {
  if (!clueId) return false;
  if (!gameState.meta.clues.includes(clueId)) {
    gameState.meta.clues.push(clueId);
    var clueObj = CLUES_DATA.find(function(c) { return c.id === clueId; });
    if (clueObj) {
      setBanner(`Nueva pista registrada en tu Diario: «` + clueObj.title + `»`);
    }
    return true;
  }
  return false;
}

export function setBanner(text, isPrestige) {
  gameState.ui.bannerMsg = text;
  var banner = document.getElementById(`live-banner`);
  var txt = document.getElementById(`live-banner-text`);
  if (txt) txt.textContent = text;
  if (banner) {
    if (isPrestige) banner.classList.add(`prestige-alert`);
    else banner.classList.remove(`prestige-alert`);
  }
}

// ============================================================================
// SIMULACIÓN DIARIA (TICK ENGINE)
// ============================================================================
