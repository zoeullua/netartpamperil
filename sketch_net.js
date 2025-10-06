let fondo; 
let mano;
let letras;
let musica;
let glitchSound;
let criticalErrorImg; 
let latec;
let konamiImg;

let manoMasked;
let maskImage;
let tuercaImg;

let tuercas = [];
let desarmalosExtras = [];
let intervalo = 2000;
let ultimoSpawn = 0;

let volumenActual = 0;
let volumenObjetivo = 0;
let incrementoVolumen = 0.2;

let tuercasEliminadas = 0;
let juegoTerminado = false;
let mostrandoGlitch = false;
let tiempoGlitch = 0;
let generandoDesarmalos = true;

let mostrandoLatec = false;
let tiempoLatec = 0;
let mostrandoKonami = false;
let konamiActivado = false;

// Código Konami
let konamiCode = [
  "ArrowUp", "ArrowUp", 
  "ArrowDown", "ArrowDown", 
  "ArrowLeft", "ArrowRight", 
  "ArrowLeft", "ArrowRight"
];
let konamiIndex = 0;

// Texto binario final
let konamiMensaje = `
01001000 01000001 01000011 01001011 01000101 01000001 01010010 00100000 01000101 01010011 00100000 01000101 01001100 00100000 01000011 01000001 01001101 01001001 01001110 01001111 00100000 01010000 01000001 01010010 01000001 00100000 01000100 01000101 01010100 01000101 01001110 01000101 01010010 00100000 01000101 01010011 01010100 01001111 00101110 00100000 01000011 01001111 01001110 01010100 01000001 01001101 01001111 01010011 00100000 01000011 01001111 01001110 00100000 01010100 01010101 00100000 01000001 01010000 01001111 01011001 01001111 00100000 01000101 01001110 00100000 01001100 01000001 00100000 01000011 01001111 01001110 01010110 01000101 01001110 01000011 01001001 11000011 10010011 01001110 00100000 01010011 01000001 01000100 01001111 01010011 01001011 01011001 00100000 00110010 00110001 00110101 00110000 00101110 00100000 01000101 01010011 01010100 01000001 01010011 00100000 01000100 01000101 01001100 00100000 01001100 01000001 01000100 01001111 00100000 01000011 01001111 01010010 01010010 01000101 01000011 01010100 01001111 00101110
`;

// Posiciones de las tuercas
let posicionesTuercas = [
  { x: 690, y: 505 },
  { x: 550, y: 510 },
  { x: 750, y: 820 },
  { x: 600, y: 825 }
];

function preload() {
  fondo = loadImage("light phone.png");
  mano = loadImage("mano.webp");
  letras = loadImage("desarmalo2.png");
  musica = loadSound("sonido_estatica.mp3");
  glitchSound = loadSound("glitch sonido.mp3");
  criticalErrorImg = loadImage("critical error.png");
  latec = loadImage("latec.png");
  tuercaImg = loadImage("tuerca png.png");
  konamiImg = loadImage("KONAMI.jpg");
}

function setup() {
  createCanvas(1900, 1080);
  userStartAudio();

  musica.setVolume(0);
  musica.loop();

  maskImage = createImage(mano.width, mano.height);
  maskImage.loadPixels();
  for (let y = 0; y < mano.height; y++) {
    for (let x = 0; x < mano.width; x++) {
      let alpha = (x < mano.width / 2) ? 255 : map(x, mano.width / 2, mano.width, 255, 0);
      let index = (x + y * mano.width) * 4;
      maskImage.pixels[index] = 255;
      maskImage.pixels[index + 1] = 255;
      maskImage.pixels[index + 2] = 255;
      maskImage.pixels[index + 3] = alpha;
    }
  }
  maskImage.updatePixels();
  manoMasked = mano.get();
  manoMasked.mask(maskImage);

  for (let pos of posicionesTuercas) {
    tuercas.push(crearTuerca(pos.x, pos.y));
  }
}

function draw() {
  background(0);

  // --- Konami activado ---
  if (konamiActivado) {
    mostrarBloqueBinario();
    return;
  }

  // --- Fases finales ---
  if (juegoTerminado) {
    if (mostrandoGlitch) {
      imageMode(CENTER);
      image(criticalErrorImg, width / 2, height / 2, 500, 500);
      if (millis() - tiempoGlitch > 2000) {
        mostrandoGlitch = false;
        mostrandoLatec = true;
        tiempoLatec = millis();
      }
      return;
    } 
    else if (mostrandoLatec) {
      background(0);
      imageMode(CENTER);
      image(latec, width / 2, height / 2, 1000, 500);
      if (millis() - tiempoLatec > 5000) { 
        mostrandoLatec = false;
        mostrandoKonami = true;
      }
      return;
    } 
    else if (mostrandoKonami) {
      background(0);
      imageMode(CENTER);
      image(konamiImg, width / 2, height / 2, 1000, 500);
      return;
    }
  }

  // --- Juego normal ---
  image(fondo, 0, 0, width, height);
  let offsetX = random(-3, 3);
  let offsetY = random(-3, 3);
  image(letras, 300 + offsetX, 200 + offsetY, 800, 100);

  if (generandoDesarmalos && millis() - ultimoSpawn > intervalo) {
    crearDesarmalo();
    ultimoSpawn = millis();
  }

  for (let d of desarmalosExtras) {
    let ox = random(-3, 3);
    let oy = random(-3, 3);
    image(d.img, d.x + ox, d.y + oy, d.w, d.h);
  }

  for (let t of tuercas) {
    t.angulo = lerp(t.angulo, t.anguloObjetivo, t.velocidad);
    if (t.alpha > 0) {
      push();
      translate(t.x + t.w / 2, t.y + t.h / 2);
      rotate(t.angulo);
      imageMode(CENTER);
      tint(255, t.alpha);
      image(t.img, 0, 0, t.w, t.h);
      pop();
      noTint();
    }
  }

  image(manoMasked, mouseX - 700 / 2, mouseY - 1100 / 2, 1000, 1000);

  volumenActual = lerp(volumenActual, volumenObjetivo, 0.05);
  musica.setVolume(volumenActual);
}

function mousePressed() {
  if (juegoTerminado) return;

  volumenObjetivo += incrementoVolumen;
  if (volumenObjetivo > 1) volumenObjetivo = 1;

  if (generandoDesarmalos) crearDesarmalo();

  for (let i = tuercas.length - 1; i >= 0; i--) {
    let t = tuercas[i];
    if (mouseX > t.x && mouseX < t.x + t.w && mouseY > t.y && mouseY < t.y + t.h) {
      t.anguloObjetivo += PI / 5;
      t.clics++;
      t.alpha = 255 * (1 - t.clics / 3);
      if (t.alpha < 0) t.alpha = 0;

      if (t.clics >= 3) {
        tuercas.splice(i, 1);
        glitchSound.play();
        tuercasEliminadas++;

        if (tuercasEliminadas < 15 && tuercas.length < 2) {
          let pos = obtenerPosicionDisponible();
          if (pos) {
            tuercas.push(crearTuerca(pos.x, pos.y));
          }
        }

        if (tuercasEliminadas >= 10) {
          terminarJuego();
        }
      }
      break;
    }
  }
}

function crearDesarmalo() {
  let newX = random(0, width - 200);
  let newY = random(0, height - 50);
  desarmalosExtras.push({ img: letras, x: newX, y: newY, w: 200, h: 50 });
}

function crearTuerca(x, y) {
  return {
    x: x,
    y: y,
    w: 70,
    h: 70,
    img: tuercaImg,
    angulo: 0,
    anguloObjetivo: 0,
    velocidad: 0.1,
    alpha: 255,
    clics: 0
  };
}

function obtenerPosicionDisponible() {
  let disponibles = posicionesTuercas.filter(p => {
    return !tuercas.some(t => dist(t.x, t.y, p.x, p.y) < 20);
  });
  if (disponibles.length > 0) {
    return random(disponibles);
  } else {
    return random(posicionesTuercas);
  }
}

function terminarJuego() {
  juegoTerminado = true;
  generandoDesarmalos = false;
  desarmalosExtras = [];

  if (musica.isPlaying()) musica.stop();
  if (glitchSound.isPlaying()) glitchSound.stop();

  mostrandoGlitch = true;
  tiempoGlitch = millis();
  
}

function windowResized() {
  resizeCanvas(1900, 1080);
}

// Detectar el código Konami
function keyPressed() {
  if (!mostrandoKonami) return;

  if (key === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      konamiActivado = true;
      mostrarBloqueBinario();
      konamiIndex = 0;
       createP(konamiMensaje).style('color', 'red');
    }
  } else {
    konamiIndex = 0;
  }
}

// Mostrar bloque binario tipo terminal
function mostrarBloqueBinario() {
  background(0);
  fill(255,0,0);
  textAlign(CENTER, CENTER);
  textSize(18);
  textLeading(26);
  textFont("monospace");

  // Limitar ancho de texto
  let wrappedText = wrapText(konamiMensaje, 60);
  text(wrappedText, width / 2, height / 2);
 
  
}

// Función para cortar texto en líneas
function wrapText(txt, maxChars) {
  let words = txt.split(" ");
  let lines = [];
  let current = "";
  for (let w of words) {
    if ((current + w).length > maxChars) {
      lines.push(current.trim());
      current = w + " ";
    } else {
      current += w + " ";
    }
  }
  lines.push(current.trim());
  return lines.join("\n");
}
