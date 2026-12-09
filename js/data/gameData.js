export const HOUSING_DATA = [
  { id: `basement`, name: `Sótano Familiar`, cost: 5, happy: 0.10, desc: `Un rincón silencioso en casa. Económico para comenzar el ciclo.` },
  { id: `shared`, name: `Cuarto Compartido`, cost: 18, happy: 0.25, desc: `Habitación luminosa cerca del tranvía y de los cafés.` },
  { id: `studio`, name: `Departamento Estudio`, cost: 48, happy: 0.48, desc: `Espacio propio con escritorio amplio para notas temporales.` },
  { id: `loft`, name: `Loft del Observatorio`, cost: 130, happy: 0.75, desc: `Ventanales hacia el cielo nocturno y tranquilidad absoluta.` },
  { id: `chrono`, name: `Residencia Cronos`, cost: 360, happy: 1.10, desc: `Aislamiento acústico y laboratorio doméstico de primer nivel.` }
];

export const FOOD_DATA = [
  { id: `noodles`, name: `Fideos Instantáneos`, cost: 4, healthDelta: -0.06, energyMult: 0.94, desc: `Barato pero desgasta tu salud con los años.` },
  { id: `home`, name: `Menú Casero`, cost: 14, healthDelta: 0.08, energyMult: 1.06, desc: `Comida equilibrada que mantiene estable tu cuerpo.` },
  { id: `balanced`, name: `Dieta Balanceada`, cost: 34, healthDelta: 0.22, energyMult: 1.22, desc: `Aporta claridad mental sostenida durante jornadas largas.` },
  { id: `lab_diet`, name: `Nutrición de Laboratorio`, cost: 85, healthDelta: 0.42, energyMult: 1.44, desc: `Suplementación diseñada para resistir saltos temporales.` }
];

export const JOBS_DATA = [
  {
    id: `dishwasher`, branch: `Comercio Local`, name: `Auxiliar de Café`,
    basePay: 14, xpReqBase: 35, reqDesc: `Disponible desde el inicio`,
    checkReq: function(s) { return true; }
  },
  {
    id: `barista`, branch: `Comercio Local`, name: `Barista Nocturno`,
    basePay: 30, xpReqBase: 65, reqDesc: `Auxiliar de Café Nv. 5`,
    checkReq: function(s) { return (s.run.jobs.dishwasher || 0) >= 5; }
  },
  {
    id: `archivist`, branch: `Comercio Local`, name: `Bibliotecario del Archivo`,
    basePay: 64, xpReqBase: 110, reqDesc: `Barista Nv. 8 y Lógica Nv. 4`,
    checkReq: function(s) { return (s.run.jobs.barista || 0) >= 8 && (s.run.studies.logic || 0) >= 4; }
  },
  {
    id: `intern`, branch: `Núcleo Horizonte`, name: `Pasante de Datos`,
    basePay: 48, xpReqBase: 90, reqDesc: `Lógica y Cálculo Nv. 5`,
    checkReq: function(s) { return (s.run.studies.logic || 0) >= 5; }
  },
  {
    id: `analyst`, branch: `Núcleo Horizonte`, name: `Analista de Sistemas`,
    basePay: 115, xpReqBase: 165, reqDesc: `Pasante Nv. 10 y Lógica Nv. 12`,
    checkReq: function(s) { return (s.run.jobs.intern || 0) >= 10 && (s.run.studies.logic || 0) >= 12; }
  },
  {
    id: `architect`, branch: `Núcleo Horizonte`, name: `Arquitecto de Simulaciones`,
    basePay: 260, xpReqBase: 280, reqDesc: `Analista Nv. 14 y Física Cuántica Nv. 8`,
    checkReq: function(s) { return (s.run.jobs.analyst || 0) >= 14 && (s.run.studies.quantum || 0) >= 8; }
  },
  {
    id: `lab_cleaner`, branch: `Meseta Oscura`, name: `Asistente de Sala Limpia`,
    basePay: 175, xpReqBase: 230, reqDesc: `Física Cuántica Nv. 12 antes de los 38 años (o vínculo Valentina ≥ 40)`,
    checkReq: function(s) {
      var ageOk = s.run.age < 38 || (s.run.relations.valentina && s.run.relations.valentina.affection >= 40) || s.meta.clues.includes(`clue_dark_plateau`);
      return (s.run.studies.quantum || 0) >= 12 && ageOk;
    }
  },
  {
    id: `chrono_tech`, branch: `Meseta Oscura`, name: `Técnico de Cronometría`,
    basePay: 420, xpReqBase: 410, reqDesc: `Asistente de Sala Nv. 12 y Cronometría Nv. 10`,
    checkReq: function(s) { return (s.run.jobs.lab_cleaner || 0) >= 12 && (s.run.studies.chrono || 0) >= 10; }
  },
  {
    id: `lead_researcher`, branch: `Meseta Oscura`, name: `Investigador Jefe del Nexo`,
    basePay: 940, xpReqBase: 680, reqDesc: `Técnico Nv. 16 y Estabilización Nv. 10`,
    checkReq: function(s) { return (s.run.jobs.chrono_tech || 0) >= 16 && (s.run.studies.nexus || 0) >= 10; }
  }
];

export const STUDIES_DATA = [
  {
    id: `logic`, name: `Lógica y Cálculo`, xpReqBase: 30,
    effectDesc: `Desbloquea empleos técnicos y acelera Física Cuántica (+4% por nivel).`,
    reqDesc: `Disponible desde el inicio`,
    checkReq: function(s) { return true; }
  },
  {
    id: `biology`, name: `Nutrición y Biología`, xpReqBase: 42,
    effectDesc: `Cada nivel suma +1.5% de eficiencia de Energía y mejora tu salud diaria.`,
    reqDesc: `Disponible desde el inicio`,
    checkReq: function(s) { return true; }
  },
  {
    id: `finance`, name: `Finanzas y Probabilidad`, xpReqBase: 55,
    effectDesc: `Aumenta el interés diario de tus inversiones pasivas (+0.04% por nivel).`,
    reqDesc: `Lógica Nv. 4`,
    checkReq: function(s) { return (s.run.studies.logic || 0) >= 4; }
  },
  {
    id: `quantum`, name: `Física Cuántica`, xpReqBase: 110,
    effectDesc: `Abre acceso a Meseta Oscura y acelera Cronometría (+5% por nivel).`,
    reqDesc: `Lógica Nv. 10`,
    checkReq: function(s) { return (s.run.studies.logic || 0) >= 10; }
  },
  {
    id: `chrono`, name: `Cronometría Temporal`, xpReqBase: 210,
    effectDesc: `Multiplica Cronones obtenidos al reencarnar y acelera Estabilización (+6% por nivel).`,
    reqDesc: `Física Cuántica Nv. 10`,
    checkReq: function(s) { return (s.run.studies.quantum || 0) >= 10; }
  },
  {
    id: `nexus`, name: `Estabilización del Nexo`, xpReqBase: 340,
    effectDesc: `Cada nivel suma +4% de resolución de la anomalía (100% desbloquea Gran Prestigio).`,
    reqDesc: `Cronometría Nv. 10`,
    checkReq: function(s) { return (s.run.studies.chrono || 0) >= 10; }
  }
];

export const LOOP_NODES_DATA = [
  {
    id: `cafe_pendulo`, name: `Café El Péndulo`,
    totalItems: 12, goodCount: 4, rewardChronons: 2, energyCost: 1.0,
    clueId: `clue_clock`,
    desc: `Examina las mesas y recibos repetidos. Encuentra fragmentos de Cronones ocultos en la rutina.`
  },
  {
    id: `archivo_municipal`, name: `Archivo Municipal`,
    totalItems: 16, goodCount: 5, rewardChronons: 4, energyCost: 1.5,
    clueId: `clue_records`,
    desc: `Revisa expedientes de nacimientos y registros alterados entre los años 18 y 60.`
  },
  {
    id: `meseta_oscura`, name: `Reactor de Meseta Oscura`,
    totalItems: 20, goodCount: 6, rewardChronons: 8, energyCost: 2.2,
    clueId: `clue_dark_plateau`,
    desc: `Sondea las fluctuaciones cuánticas del subsuelo. Requiere Física Cuántica Nv. 6.`
  }
];

export const NPCS_DATA = [
  {
    id: `valentina`, name: `Valentina Vega`, role: `Astrofísica de Meseta Oscura`,
    awareness: `Consciente del bucle`, accent: `var(--tertiary)`,
    likes: `Ecuaciones temporales, café negro y honestidad directa.`,
    bonusDesc: `+2% velocidad de Ciencia por cada 5 puntos de afecto.`,
    greeting: `«¿También sentiste ese zumbido en el cielo a las 04:17? Anoté tus resultados del ciclo pasado… aunque tú aún no los recuerdes.»`,
    clueId: `clue_valentina`,
    events: [
      {
        reqAff: 20, id: `val_e1`,
        prompt: `Valentina extiende dos cuadernos con caligrafía idéntica pero tintas distintas: «Dime, cuando llegas a los 60 años… ¿qué sientes justo antes del reinicio?»`,
        choices: [
          { text: `«Que el tiempo se espesa, como si alguien frenara el reloj.»`, aff: 12, bonusMsg: `Valentina sonríe aliviada: «Exacto. La densidad temporal sube diez veces.»`, clue: `clue_valentina` },
          { text: `«No me detengo a pensarlo; solo quiero optimizar el próximo ciclo.»`, aff: 6, bonusMsg: `«Práctico, pero ten cuidado de no olvidar por qué empezaste.»`, clue: null }
        ]
      },
      {
        reqAff: 55, id: `val_e2`,
        prompt: `En el observatorio nocturno, Valentina comparte sus auriculares contigo mientras escuchan la frecuencia de fondo del Nexo.`,
        choices: [
          { text: `«Si logramos estabilizar el Nexo juntos, ¿prometes no desaparecer en el salto?»`, aff: 15, bonusMsg: `Su mano roza la tuya sobre la consola: «Esta vez nos anclaremos el uno al otro.»`, clue: `clue_anchor` },
          { text: `«Calculemos la frecuencia de resonancia antes del amanecer.»`, aff: 10, bonusMsg: `Trabajan codo a codo hasta que sale el sol.` , clue: `clue_anchor` }
        ]
      }
    ]
  },
  {
    id: `mateo`, name: `Mateo Solís`, role: `Relojero y dueño de El Péndulo`,
    awareness: `Recuerda en déjà vu`, accent: `var(--primary)`,
    likes: `Pausas tranquilas, repostería y engranajes antiguos.`,
    bonusDesc: `+0.015 Ánimo y +0.02 Salud/día por cada 5 puntos de afecto.`,
    greeting: `«Siempre pides lo mismo antes de que llueva, viajero. No sé cómo, pero siento que este café lleva siglos siendo tu refugio.»`,
    clueId: `clue_clock`,
    events: [
      {
        reqAff: 20, id: `mat_e1`,
        prompt: `Mateo abre un reloj de bolsillo detenido exactamente a las 04:17. «Todas las mañanas lo pongo en hora y todas las noches regresa aquí.»`,
        choices: [
          { text: `«Esa hora marca la primera micro-fractura del ciclo. Déjame ayudarte a calibrarlo.»`, aff: 12, bonusMsg: `«Qué manos tan firmes tienes. Como si ya hubieras reparado esto mil veces.»`, clue: `clue_clock` },
          { text: `«Quizá solo necesita un resorte nuevo, Mateo.»`, aff: 7, bonusMsg: `«Ojalá el tiempo fuera tan simple como el latón.»`, clue: null }
        ]
      },
      {
        reqAff: 55, id: `mat_e2`,
        prompt: `Al cerrar el café, Mateo prepara dos tazas de chocolate caliente y mira la lluvia en la ventana.`,
        choices: [
          { text: `«Incluso si el mundo se reinicia, este momento contigo siempre vale la pena.»`, aff: 16, bonusMsg: `Mateo apoya su frente en tu hombro: «Entonces volveré a esperarte en cada vida.»`, clue: null },
          { text: `«Enséñame a escuchar el ritmo de tus péndulos.»`, aff: 11, bonusMsg: `Aprendes a medir el pulso del día sin ansiedad.`, clue: null }
        ]
      }
    ]
  },
  {
    id: `camila`, name: `Camila Navarro`, role: `Archivista del Registro Civil`,
    awareness: `Sospecha alteraciones`, accent: `var(--positive)`,
    likes: `Documentos raros, orden y caminatas por el archivo.`,
    bonusDesc: `-0.5% en gastos diarios y +0.01% interés de inversiones por cada 5 de afecto.`,
    greeting: `«Qué curioso… tu firma aparece en actas de hace treinta años con el mismo trazo de hoy. ¿Me estás ocultando un truco?»`,
    clueId: `clue_records`,
    events: [
      {
        reqAff: 20, id: `cam_e1`,
        prompt: `Camila te muestra una caja sellada con tu propio nombre escrita en papel envejecido.`,
        choices: [
          { text: `«Vamos a abrirla juntos y catalogar qué cambia entre ciclos.»`, aff: 12, bonusMsg: `«Me encanta tu método. Por fin alguien que no me llama paranoica.»`, clue: `clue_records` },
          { text: `«Es mejor que nadie más vea estos papeles por ahora.»`, aff: 7, bonusMsg: `Camila asiente con cautela y guarda la llave.`, clue: null }
        ]
      },
      {
        reqAff: 55, id: `cam_e2`,
        prompt: `Entre estanterías iluminadas por lámparas de latón, Camila confiesa que teme olvidarte si ocurre otro cambio.`,
        choices: [
          { text: `«Escribiré una pista para ti en cada ciclo hasta que rompas el olvido.»`, aff: 15, bonusMsg: `«Y yo la buscaré cada vez que cumpla dieciocho.»`, clue: `clue_records` },
          { text: `«La memoria no solo vive en el papel, Camila.»`, aff: 11, bonusMsg: `Sonríe suavemente y anota la fecha de hoy en su diario.`, clue: null }
        ]
      }
    ]
  },
  {
    id: `julian`, name: `Julián Reyes`, role: `Programador y hacker nocturno`,
    awareness: `Busca fallos del sistema`, accent: `var(--warning)`,
    likes: `Acertijos lógicos, bebidas energéticas y noches de código.`,
    bonusDesc: `+2% XP laboral por cada 5 puntos de afecto.`,
    greeting: `«Ey, ¿notaste que los precios del mercado siguen exactamente la misma curva exponencial en cada ciclo? Esto tiene patrón.»`,
    clueId: `clue_code`,
    events: [
      {
        reqAff: 20, id: `jul_e1`,
        prompt: `Julián proyecta un gráfico logarítmico en su monitor: «Si no optimizamos el punto de reinicio, nos estancamos en la pared exponencial.»`,
        choices: [
          { text: `«Reiniciar cuando la curva se aplana multiplica mucho más que esperar a ciegas.»`, aff: 13, bonusMsg: `«¡Eso! ¡Alguien que entiende la matemática del prestigio!»`, clue: `clue_code` },
          { text: `«Prefiero avanzar despacio sin perder mis niveles.»`, aff: 6, bonusMsg: `«Cada quien su ritmo, pero los números no mienten.»`, clue: null }
        ]
      },
      {
        reqAff: 55, id: `jul_e2`,
        prompt: `De madrugada, Julián te muestra un script secreto para conservar tus rutinas entre vidas.`,
        choices: [
          { text: `«Tú y yo somos el mejor equipo dentro de este bucle.»`, aff: 15, bonusMsg: `Julián se ríe nervioso: «Guárdame un asiento en tu próxima línea temporal, ¿va?»`, clue: `clue_code` },
          { text: `«Veamos cómo integrarlo con el Nexo de Meseta Oscura.»`, aff: 10, bonusMsg: `«Directo al grano. Me gusta eso de ti.»`, clue: null }
        ]
      }
    ]
  },
  {
    id: `elena`, name: `Elena Ríos`, role: `Médica del Observatorio`,
    awareness: `Percibe fatiga temporal`, accent: `var(--love)`,
    likes: `Conversaciones sinceras, tés herbales y cuidar el descanso.`,
    bonusDesc: `+2.5% Energía global y reduce el desgaste de la edad.`,
    greeting: `«Tu pulso tiene una resonancia extraña para alguien de tu edad. Prométeme que no descuidarás tus horas de sueño por estudiar.»`,
    clueId: `clue_biology`,
    events: [
      {
        reqAff: 20, id: `ele_e1`,
        prompt: `Elena revisa tus análisis: «A partir de los 60 años el estrés celular se dispara, pero tu memoria resiste.»`,
        choices: [
          { text: `«Cuidaré mi salud contigo; no quiero quemar este ciclo.»`, aff: 13, bonusMsg: `«Gracias. Cuidarte también es avanzar más lejos.»`, clue: `clue_biology` },
          { text: `«La mente importa más que el cuerpo cuando el ciclo se acaba.»`, aff: 5, bonusMsg: `«Tu cuerpo es el ancla que sostiene esa mente, no lo olvides.»`, clue: null }
        ]
      },
      {
        reqAff: 55, id: `ele_e2`,
        prompt: `En la terraza del hospital, Elena observa las estrellas contigo tras un turno largo.`,
        choices: [
          { text: `«Cuando salimos del turno, el bucle deja de darme miedo contigo cerca.»`, aff: 16, bonusMsg: `Elena entrelaza sus dedos con los tuyos: «Entonces quédate un rato más en este ciclo.»`, clue: null },
          { text: `«¿Crees que los demás también sienten el peso de los años repetidos?»`, aff: 10, bonusMsg: `«Sí, por eso debemos cuidarnos entre los cinco.»`, clue: null }
        ]
      }
    ]
  }
];

export const CLUES_DATA = [
  { id: `clue_clock`, title: `El Péndulo de las 04:17`, text: `Todos los relojes mecánicos del distrito sufren una pausa microscópica a las 04:17 antes de sincronizarse.` },
  { id: `clue_records`, title: `Actas Duplicadas`, text: `Camila halló firmas idénticas tuyas en documentos separados por cuatro décadas sin envejecimiento caligráfico.` },
  { id: `clue_dark_plateau`, title: `Subsuelo de Meseta Oscura`, text: `Debajo del observatorio opera un reactor cronométrico que colapsa cuando cumples 60 años.` },
  { id: `clue_valentina`, title: `La Ecuación del Retorno`, text: `Valentina demostró que el recuerdo sobrevive en forma de densidad sináptica: tus habilidades vuelven mucho más rápido.` },
  { id: `clue_code`, title: `La Pared Exponencial`, text: `Julián verificó que los costos crecen exponencialmente; reencarnar en el momento justo rompe el techo de progreso.` },
  { id: `clue_biology`, title: `Umbral Celular de los 60`, text: `Elena descubrió que al acercarte a los 60 años el tiempo subjetivo se desacelera diez veces por fricción temporal.` },
  { id: `clue_anchor`, title: `Ancla Emocional`, text: `Los vínculos profundos dejan una huella cuántica que permite reconocer a alguien al instante en el siguiente ciclo.` },
  { id: `clue_nexus`, title: `Resolución del Nexo`, text: `Al alcanzar 100% de Estabilización del Nexo y contar con un Confidente (60+ afecto), puedes Trascender el Bucle.` }
];

export const PERM_UPGRADES_DATA = [
  { id: `fast_10x`, name: `Reloj Acelerado (10×)`, cost: 3, desc: `Desbloquea la velocidad 10× y suma +15% de velocidad general de progreso.` },
  { id: `seed_money`, name: `Beca Temporal`, cost: 4, desc: `Inicias cada nueva reencarnación con $300 en efectivo en lugar de $100.` },
  { id: `memory_echo`, name: `Eco de Memoria`, cost: 6, desc: `Aumenta +35% la potencia de tus multiplicadores de aprendizaje heredados.` },
  { id: `heart_anchor`, name: `Ancla de Afecto`, cost: 7, desc: `Empiezas cada nueva vida conservando el 30% del afecto máximo logrado con cada personaje.` },
  { id: `auto_job`, name: `Agenda Automática (QoL)`, cost: 9, desc: `Al desbloquear un empleo mejor pagado de tu rama, se activa automáticamente si lo deseas.` },
  { id: `romance_resonance`, name: `Resonancia Romántica`, cost: 12, desc: `Todas tus conversaciones y citas otorgan +40% de afecto y requieren menos tiempo.` }
];

export const RUN_UPGRADES_DATA = [
  { id: `espresso`, name: `Cafetera de Precisión`, cost: 180, desc: `+25% velocidad de Estudio durante el ciclo actual.` },
  { id: `ergo_chair`, name: `Silla Ergonómica`, cost: 240, desc: `+25% velocidad de XP laboral durante el ciclo actual.` },
  { id: `gift_voucher`, name: `Cupones de El Péndulo`, cost: 320, desc: `+30% afecto en citas y conversaciones durante este ciclo.` },
  { id: `smart_ledger`, name: `Asesoría Financiera`, cost: 500, desc: `+0.25% de interés diario extra en tu Fondo de Inversión.` }
];
