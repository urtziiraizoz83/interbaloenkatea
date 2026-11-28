/*
 * Testu guztiak bi hizkuntzetan. Hitz bat zuzendu nahi baduzu, hemen aldatu.
 * Textos en ambos idiomas. Para corregir un término, cámbialo aquí.
 */
window.BitarteI18n = {
  eu: {
    menu: 'EUSK',
    doc_title: 'Bitarte Katea · Bitarteen joko musikala',
    app_name: 'Bitarte Katea',
    subtitle: 'Bitarteen joko musikala, taldean',

    // Bitarteak
    iv_num: { 2: 'bidun', 3: 'hirudun', 4: 'laudun', 5: 'bostdun', 6: 'seidun', 7: 'zazpidun' },
    iv_qual: { M: 'maiorra', m: 'minorra', J: 'justua', A: 'gehitua', d: 'gutxitua' },
    iv_abbr: { M: 'M', m: 'm', J: 'J', A: 'G', d: 'g' },

    players: 'Partaideak',
    name_ph: 'Partaidearen izena',
    add: 'Gehitu',
    shuffle: 'Ordena nahastu',
    clear: 'Guztiak kendu',
    order_hint: 'Txandak zerrendako ordenan joango dira. Hainbat izen batera: komaz bereizita.',
    no_players: 'Oraindik ez dago partaiderik.',
    move_up: 'Gora mugitu',
    remove: 'Kendu',
    confirm_clear: 'Partaide guztiak kendu?',

    game: 'Jokoa',
    duration: 'Jokoaren iraupena (minutuak)',
    limit: 'Erantzuteko denbora (segundoak)',
    limit_hint: 'Lehen 3 segundoetan puntu guztiak; gero jaisten doaz, eta denbora hori betetzean 0 dira.',
    start_note: 'Hasierako nota',
    random: 'Ausazkoa',
    notation: 'Notazioa',
    down_bonus: 'Beherantzko bitarteek %10 puntu gehiago',
    avoid: 'Saihestu {notes}',
    and: 'eta',
    sound: 'Soinua: entzun bitartea asmatu ondoren',

    intervals_h: 'Bitarteak eta puntu maximoak',
    intervals_hint: 'Aukeratu zein bitarte erabili eta asmatzeagatik gehienez zenbat puntu ematen dituen (0–100). Zenbat eta zailagoa, orduan eta puntu gehiago.',
    all: 'Denak',
    none: 'Bat ere ez',
    reset_pts: 'Puntu lehenetsiak',
    points_aria: '{iv}: puntu maximoak',

    start: 'Hasi jokoa ▶',
    err_players: 'Gehitu partaide bat gutxienez.',
    err_intervals: 'Aukeratu bitarte bat gutxienez.',
    how: 'Nola jokatzen da?',
    help: `
      <li>Partaide bakoitzari abiapuntuko nota bat eta bitarte bat (gorantz ↑ edo beherantz ↓) agertzen zaizkio. Emaitza zein nota den esan behar du.</li>
      <li>Irakasleak <kbd>O</kbd> sakatzen du ondo badago, eta <kbd>G</kbd> gaizki badago (edo pantailako botoiak).</li>
      <li><b>Asmatuz gero</b>, hurrengo partaidea nota berri horretatik abiatzen da.</li>
      <li><b>Huts eginez gero</b>, galdera bera hurrengoari pasatzen zaio (errebotea). Inork ez badu asmatzen, erantzuna erakusten da eta katea handik jarraitzen du.</li>
      <li>Asmatzeak 0–100 puntu ematen ditu, bitartearen zailtasunaren eta erabilitako denboraren arabera. Hutsek 0.</li>
      <li>Denbora amaitzean, erronda osatzen da (azken partaidearen txandara arte) eta jokoa bukatzen da. Horrela denek txanda kopuru bera dute.</li>
      <li>Partaide bakoitzari bitarte eta norabide askotarikoak egokitzen zaizkio, orekatuta. Ez da inoiz sostenido edo bemol bikoitzik ateratzen.</li>
      <li>Laburdurak: <b>M</b> maiorra · <b>m</b> minorra · <b>J</b> justua · <b>G</b> gehitua · <b>g</b> gutxitua.</li>
      <li>Teklak: <kbd>O</kbd> ondo · <kbd>G</kbd> gaizki · <kbd>P</kbd> edo zuriunea pausa · <kbd>Z</kbd> azken erabakia desegin.</li>`,

    remaining: 'Gelditzen dena',
    round: '{n}. erronda',
    pause: '⏸ Pausa',
    resume: '▶ Jarraitu',
    undo: '↶ Desegin',
    quit: 'Amaitu',
    banner: '⏰ Denbora amaitu da · erronda hau bukatu eta jokoa amaituko da',
    turn: 'Txanda',
    from_lbl: 'Abiapuntua',
    result_lbl: 'Emaitza',
    hear: '♪ entzun',
    hear_title: 'Entzun abiapuntua',
    up: 'gorantz',
    down: 'beherantz',
    possible: 'Puntu posibleak:',
    ok_btn: '✓ Ondo',
    ok_key: 'O',
    bad_btn: '✗ Gaizki',
    bad_key: 'G',
    paused: '⏸ Pausan',
    paused_hint: 'Sakatu P, zuriunea edo botoia jarraitzeko',
    continue: 'Jarraitu ▶',
    rebound: '↩ Errebotea',
    rebound_n: '↩ Errebotea ×{n}',
    scoreboard: 'Markagailua',
    now: 'orain',
    stats: '✓ {c} · ✗ {w} · {t} txanda',
    fb_ok: '✓ Ondo! {note} · +{pts} puntu',
    fb_bad: '✗ Gaizki',
    fb_rebound: '✗ Gaizki · errebotea → {name}',
    fb_reveal: 'Inork ez du asmatu · erantzuna: {note}',
    fb_last: ' · azken txanda!',
    confirm_quit: 'Jokoa orain amaitu eta emaitzak ikusi?',

    end_title: 'Jokoa amaitu da!',
    end_summary: '{n} partaide · {r} erronda osatuta · {t} txanda · {m} min {s} s',
    ranking: 'Sailkapena',
    th: ['#', 'Izena', 'Puntuak', 'Asmatuak', 'Hutsak', 'Txandak', 'Batez besteko denbora'],
    dist_h: 'Bitarteen banaketa',
    dist_hint: 'Partaide bakoitzari zenbat aldiz egokitu zaion bitarte bakoitza (erreboteak barne).',
    dist_player: 'Partaidea',
    setup_btn: '⚙ Konfigurazioa',
    again: 'Berriz jokatu ↻',
  },

  es: {
    menu: 'CAST',
    doc_title: 'Cadena de Intervalos · Juego musical',
    app_name: 'Cadena de Intervalos',
    subtitle: 'Juego musical de intervalos, en grupo',

    iv_num: { 2: 'segunda', 3: 'tercera', 4: 'cuarta', 5: 'quinta', 6: 'sexta', 7: 'séptima' },
    iv_qual: { M: 'mayor', m: 'menor', J: 'justa', A: 'aumentada', d: 'disminuida' },
    iv_abbr: { M: 'M', m: 'm', J: 'J', A: 'aum', d: 'dim' },

    players: 'Participantes',
    name_ph: 'Nombre del participante',
    add: 'Añadir',
    shuffle: 'Mezclar orden',
    clear: 'Quitar todos',
    order_hint: 'Los turnos siguen el orden de la lista. Varios nombres a la vez: separados por comas.',
    no_players: 'Todavía no hay participantes.',
    move_up: 'Subir',
    remove: 'Quitar',
    confirm_clear: '¿Quitar todos los participantes?',

    game: 'Juego',
    duration: 'Duración del juego (minutos)',
    limit: 'Tiempo para responder (segundos)',
    limit_hint: 'Durante los 3 primeros segundos se ganan todos los puntos; después bajan y llegan a 0 al cumplirse ese tiempo.',
    start_note: 'Nota inicial',
    random: 'Aleatoria',
    notation: 'Notación',
    down_bonus: 'Los intervalos descendentes dan un 10 % más de puntos',
    avoid: 'Evitar {notes}',
    and: 'y',
    sound: 'Sonido: escuchar el intervalo tras acertar',

    intervals_h: 'Intervalos y puntos máximos',
    intervals_hint: 'Elige qué intervalos usar y cuántos puntos da como máximo cada acierto (0–100). Cuanto más difícil, más puntos.',
    all: 'Todos',
    none: 'Ninguno',
    reset_pts: 'Puntos por defecto',
    points_aria: '{iv}: puntos máximos',

    start: 'Empezar ▶',
    err_players: 'Añade al menos un participante.',
    err_intervals: 'Elige al menos un intervalo.',
    how: '¿Cómo se juega?',
    help: `
      <li>A cada participante se le muestra una nota de partida y un intervalo (ascendente ↑ o descendente ↓). Debe decir cuál es la nota resultante.</li>
      <li>El profesor pulsa <kbd>B</kbd> si está bien y <kbd>M</kbd> si está mal (o los botones de la pantalla). <kbd>O</kbd> y <kbd>G</kbd> también funcionan.</li>
      <li><b>Si acierta</b>, el siguiente participante parte de esa nueva nota.</li>
      <li><b>Si falla</b>, la misma pregunta pasa al siguiente (rebote). Si nadie acierta, se muestra la respuesta y la cadena sigue desde ahí.</li>
      <li>Cada acierto da de 0 a 100 puntos según la dificultad del intervalo y el tiempo empleado. Los fallos, 0.</li>
      <li>Al acabarse el tiempo se completa la ronda (hasta el turno del último participante) y termina el juego. Así todos tienen el mismo número de turnos.</li>
      <li>A cada participante le tocan intervalos y direcciones variados y equilibrados. Nunca aparecen dobles sostenidos ni dobles bemoles.</li>
      <li>Abreviaturas: <b>M</b> mayor · <b>m</b> menor · <b>J</b> justa · <b>aum</b> aumentada · <b>dim</b> disminuida.</li>
      <li>Teclas: <kbd>B</kbd> bien · <kbd>M</kbd> mal · <kbd>P</kbd> o espacio pausa · <kbd>Z</kbd> deshacer la última decisión.</li>`,

    remaining: 'Tiempo restante',
    round: 'Ronda {n}',
    pause: '⏸ Pausa',
    resume: '▶ Continuar',
    undo: '↶ Deshacer',
    quit: 'Terminar',
    banner: '⏰ Se acabó el tiempo · se completa esta ronda y termina el juego',
    turn: 'Turno',
    from_lbl: 'Nota de partida',
    result_lbl: 'Resultado',
    hear: '♪ escuchar',
    hear_title: 'Escuchar la nota de partida',
    up: 'ascendente',
    down: 'descendente',
    possible: 'Puntos posibles:',
    ok_btn: '✓ Bien',
    ok_key: 'B',
    bad_btn: '✗ Mal',
    bad_key: 'M',
    paused: '⏸ En pausa',
    paused_hint: 'Pulsa P, espacio o el botón para continuar',
    continue: 'Continuar ▶',
    rebound: '↩ Rebote',
    rebound_n: '↩ Rebote ×{n}',
    scoreboard: 'Marcador',
    now: 'ahora',
    stats: '✓ {c} · ✗ {w} · {t} turnos',
    fb_ok: '✓ ¡Bien! {note} · +{pts} puntos',
    fb_bad: '✗ Mal',
    fb_rebound: '✗ Mal · rebote → {name}',
    fb_reveal: 'Nadie ha acertado · respuesta: {note}',
    fb_last: ' · ¡último turno!',
    confirm_quit: '¿Terminar el juego ahora y ver los resultados?',

    end_title: '¡Fin del juego!',
    end_summary: '{n} participantes · {r} rondas completas · {t} turnos · {m} min {s} s',
    ranking: 'Clasificación',
    th: ['#', 'Nombre', 'Puntos', 'Aciertos', 'Fallos', 'Turnos', 'Tiempo medio'],
    dist_h: 'Reparto de intervalos',
    dist_hint: 'Cuántas veces le ha tocado a cada participante cada intervalo (incluidos los rebotes).',
    dist_player: 'Participante',
    setup_btn: '⚙ Configuración',
    again: 'Jugar otra vez ↻',
  },
};
