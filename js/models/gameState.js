import { JOBS_DATA, STUDIES_DATA, NPCS_DATA, LOOP_NODES_DATA } from '../data/gameData.js';

export function createFreshMeta() {
  var maxJobs = {};
  var maxStudies = {};
  var maxAffection = {};
  var nodeState = {};
  JOBS_DATA.forEach(function(j) { maxJobs[j.id] = 0; });
  STUDIES_DATA.forEach(function(st) { maxStudies[st.id] = 0; });
  NPCS_DATA.forEach(function(n) { maxAffection[n.id] = 0; });
  LOOP_NODES_DATA.forEach(function(nd) {
    nodeState[nd.id] = { foundToday: 0, knownGood: 0, unknown: nd.totalItems, clearedTotal: 0 };
  });
  return {
    cycle: 1,
    grandPrestige: 0,
    chronons: 0,
    totalChrononsEarned: 0,
    maxAgeEver: 18,
    maxJobs: maxJobs,
    maxStudies: maxStudies,
    maxAffection: maxAffection,
    clues: [],
    permUpgrades: [],
    nodeState: nodeState,
    cycleHistory: [],
    autoPromoteEnabled: true
  };
}

export function createFreshRun(meta) {
  var jobs = {};
  var jobXp = {};
  var studies = {};
  var studyXp = {};
  JOBS_DATA.forEach(function(j) { jobs[j.id] = 0; jobXp[j.id] = 0; });
  STUDIES_DATA.forEach(function(st) { studies[st.id] = 0; studyXp[st.id] = 0; });

  var hasSeed = meta.permUpgrades.includes(`seed_money`);
  var hasAnchor = meta.permUpgrades.includes(`heart_anchor`);

  var relations = {};
  NPCS_DATA.forEach(function(n) {
    var carriedAff = hasAnchor ? Math.floor((meta.maxAffection[n.id] || 0) * 0.30) : 0;
    relations[n.id] = {
      affection: carriedAff,
      triggeredEvents: [],
      lastMessage: carriedAff > 0
        ? `«Siento un extraño reconocimiento al mirarte… como si ya hubiéramos compartido otra vida.»`
        : n.greeting
    };
  });

  // Reset foundToday on nodes, keep knownGood and unknown!
  Object.keys(meta.nodeState).forEach(function(k) {
    meta.nodeState[k].foundToday = 0;
  });

  return {
    age: 18,
    dayOfYear: 1,
    totalDays: 0,
    money: hasSeed ? 300 : 100,
    invested: 0,
    health: 100,
    socialPoints: 3,
    housingId: `basement`,
    foodId: `home`,
    activeJobId: `dishwasher`,
    activeStudyId: `logic`,
    hours: { sleep: 8, work: 8, study: 5, social: 3 },
    jobs: jobs,
    jobXp: jobXp,
    studies: studies,
    studyXp: studyXp,
    relations: relations,
    runUpgrades: [],
    anomalySlowdownWarned: false
  };
}

export var gameState = {
  meta: createFreshMeta(),
  run: null,
  ui: {
    activeTab: `lifestyle`,
    selectedNpcId: `valentina`,
    speed: 1,
    prestigeArmed: false,
    bannerMsg: `Despiertas a los 18 años en el Sótano Familiar. Ajusta tu rutina diaria y comienza a descubrir el misterio del bucle.`
  }
};
gameState.run = createFreshRun(gameState.meta);
