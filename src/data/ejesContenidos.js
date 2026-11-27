export const EXHIBITION = {
  title: 'Mundo Digital de Sala Azul',
  shortTitle: 'Mundo Digital',
  institution: 'Colegio Bartolomé Mitre',
  teacher: 'Enzo Nahuel Carnero',
}

export const EJES = [
  {
    id: 'hardware',
    number: 1,
    title: 'Conocemos la Compu',
    shortTitle: 'Partes de la compu',
    emoji: '🖥️',
    color: 'blue',
    tagline: 'Hardware y periféricos',
    bullets: [
      '🔎 Conocemos el monitor, el teclado, el mouse y el gabinete.',
      '🖱️ Descubrimos para qué sirve cada parte.',
      '🧩 Armamos el escritorio con un simple clic.',
    ],
    gameTitle: '¿Dónde va cada parte?',
    gameIntro:
      'Tocá un botón, escuchá su nombre y mirá cómo se prende en el escritorio.',
    voiceScript:
      'Tocá un botón y escuchá para qué sirve cada parte de la computadora. Después mirá cómo se ilumina en el escritorio.',
    medal: 'Explorador de hardware',
    medalColor: 'blue',
  },
  {
    id: 'mouse',
    number: 2,
    title: 'Manos al Mouse y Teclado',
    shortTitle: 'Mouse y teclado',
    emoji: '🖱️',
    color: 'yellow',
    tagline: 'Motricidad y exploración',
    bullets: [
      '🎯 Atrapamos estrellas grandes con clics.',
      '🎹 Probamos teclas que suenan como una canción.',
      '✋ Practicamos movimientos pequeños y precisos.',
    ],
    gameTitle: 'Atrapa estrellas y teclas mágicas',
    gameIntro:
      'Primero cazá estrellas con el mouse. Después tocá teclas para hacer música.',
    voiceScript:
      'Hacé clic en las estrellas para atraparlas. Después tocá las teclas de colores para escuchar música.',
    medal: 'Maestro de clics',
    medalColor: 'red',
  },
  {
    id: 'arte',
    number: 3,
    title: 'Pequeños Artistas Digitales',
    shortTitle: 'Arte y puntillismo',
    emoji: '🎨',
    color: 'pink',
    tagline: 'Paint, figuras y puntillismo',
    bullets: [
      '🖌️ Pintamos con puntos de colores.',
      '🌞 Rellenamos un sol, un robot y una flor.',
      '💾 Guardamos nuestra obra para mostrarla.',
    ],
    gameTitle: 'Mini Paint de Puntillismo',
    gameIntro:
      'Elegí un color, tocá el lienzo y llená de puntos la figura que más te guste.',
    voiceScript:
      'Elegí un color y tocá el lienzo para hacer puntitos. Podés elegir un sol, un robot o una flor.',
    medal: 'Artista digital',
    medalColor: 'green',
  },
  {
    id: 'logica',
    number: 4,
    title: 'Jugamos a Pensar',
    shortTitle: 'Camino del robot',
    emoji: '🤖',
    color: 'green',
    tagline: 'Secuencias, obstáculos y cuidado digital',
    bullets: [
      '➡️ Tocamos flechas y el robot da un paso cada vez.',
      '🧱 Esquivamos obstáculos en tres niveles.',
      '⭐ Llevamos al robot hasta la estrella.',
    ],
    gameTitle: 'El camino del robot',
    gameIntro:
      'Tocá una flecha: el robot da un pasito. Llegá a la estrella en los 3 niveles.',
    voiceScript:
      'Tocá una flecha y el robot se mueve de a un pasito. Esquivá los obstáculos y llegá a la estrella. Hay tres niveles, cada uno más difícil.',
    medal: 'Pensador lógico',
    medalColor: 'yellow',
  },
]

export const PASSPORT_STYLES = [
  { id: 'bottts', label: 'Robot', emoji: '🤖', color: '#3b82f6' },
  { id: 'croodles', label: 'Monstruito', emoji: '👾', color: '#a855f7' },
  { id: 'adventurer', label: 'Aventurero', emoji: '🧭', color: '#f97316' },
]

export const getEje = (id) => EJES.find((eje) => eje.id === id)
