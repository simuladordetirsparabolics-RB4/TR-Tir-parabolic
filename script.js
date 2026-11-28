



//VELOCITATS ALS EIXOS
function set_sara() {
    var Vel = parseFloat(document.getElementById("velocitat").value);
    var angle = parseFloat(document.getElementById("angle").value)*(Math.PI/180); // Convertir a radians
    if (isNaN(Vel) || isNaN(angle)) {
        alert("Si us plau, introdueix valors vàlids per a la velocitat i l'angle.");
        return;
    }else if (Vel < 0) {
        alert("La velocitat no pot ser negativa.");
        return;
    }else if (angle < 0 || angle > 90) {
        alert("L'angle ha d'estar entre 0 i 90 graus.");
        return;

    } else {
        
        const resSara = document.getElementById("resSara");
        resSara.textContent = `Vx = ${descomponer_vel(Vel, angle).Vx.toFixed(2)} m/s, Vy = ${descomponer_vel(Vel, angle).Vy.toFixed(2)} m/s`;        
        
    }
}


function descomponer_vel(Vel, angle) {
    let Vx = Vel * Math.cos(angle);
    let Vy = Vel * Math.sin(angle);
    return { Vx, Vy };
}

//ALTURA MÀXIMA
function calcular_h(Vel, angle,g) {
    let h = (Math.pow(Vel, 2) *Math.pow(Math.sin(angle), 2)) / (2 * g);
    return h;
}

function set_mary() {
    var Vel = parseFloat(document.getElementById("velocitath").value);
    var angle = parseFloat(document.getElementById("angleh").value)*(Math.PI/180); // Convertir a radians
    var g = 9.81;
       
    const mary = document.getElementById("mary");
    mary.textContent = `Altura màxima: ${calcular_h(Vel, angle,g).toFixed(2)} m`;
    
}


//RECORREGUT TOTAL

function set_abast() {
    var Vel = parseFloat(document.getElementById("velocitatA").value);
    var angle = parseFloat(document.getElementById("angleA").value)*(Math.PI/180); // Convertir a radians
    var g = 9.81;
       
    const loya = document.getElementById("loya");
    loya.textContent = `Distància total: ${recorrido_total(Vel, angle, g).toFixed(2)} m`;
    
}

function recorrido_total(Vel, angle, g) {
    let abast = (Math.pow(Vel, 2) * Math.sin(2 * angle)) / g;
    return abast;
}


//TEMPS TOTAL

function set_temps() {
    var Vel = parseFloat(document.getElementById("velocitatT").value);
    var angle = parseFloat(document.getElementById("angleT").value)*(Math.PI/180); // Convertir a radians
    var g = 9.81;
    const Vy = descomponer_vel(Vel, angle).Vy;

    const juan = document.getElementById("juan");
    juan.textContent = `Temps total: ${calcular_tiempo(Vy, g).toFixed(2)} s`;
}

function calcular_tiempo(Vy, g) {
    let t = (2 * Vy) / g;
    return t;
}




/*SIMULADOR*/

function ajuda() {
    const ajuda = document.getElementById("ajuda");
    ajuda.showModal()
    ;
}

function tancarAjuda() {
    const ajuda = document.getElementById("ajuda");
    ajuda.close();
}



let canvas = document.getElementById("canvas");
let  ctx = canvas.getContext("2d");


const g = 9.81;

let v0 = 30;
let angulo = 45;
let h0 = 0;

let vx, vy, T, escala, suelo;
let tiempo = 0;
let ultimoFrame = 0;
let animando = false;

function calcularSimulacion() {

  //obtenir inputs
  const vInput = document.getElementById("vSimulador").value.trim();
  const angInput = document.getElementById("angSim").value.trim();
  const hInput = document.getElementById("aSim").value.trim();


  //utilitzar els valors predeterminats si els inputs estan buits
  v0 = vInput === "" ? 30 : Number(vInput);
  angulo = angInput === "" ? 45 : Number(angInput);
  h0 = hInput === "" ? 0 : Number(hInput);

  if (
    !Number.isFinite(v0) ||
    !Number.isFinite(angulo) ||
    !Number.isFinite(h0) ||

    v0<=0|| 
    angulo<0|| 
    angulo>90|| 
    h0<0
  ) {
    alert("Si us plau, introdueix valors vàlids per a la velocitat, l'angle i l'altura inicial.");
    return false;
  }


  const rad = angulo * Math.PI / 180;
  vx = v0 * Math.cos(rad);
  vy = v0 * Math.sin(rad);

  // Temps fins arribar al terra
  T = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;

  if (T <= 0) {
    alert("El temps de vol és negatiu o zero. Revisa els valors introduïts.");
    return false;
  }

  //Alçada maxima
  const alturaMax = h0+ calcular_h(v0, rad, g);


  // Escala de metres a píxels
  const alcance =vx * T;
  const escalaX = alcance > 0
   ? (canvas.width - 70) / alcance
   : Infinity; // Evitar divisió per zero

  const escalaY = (canvas.height - 60) / alturaMax;
  
  escala = Math.min(escalaX, escalaY);

  suelo = canvas.height - 35;

  //reiniciar simulació
  tiempo = 0;
  ultimoFrame = 0;
  animando = false;
  dibujar(0);
  return true;
}

//posicion en el tiempo t
function posicion(t) {
  return {
    x: vx * t,
    y: h0 + vy * t - 0.5 * g * t * t
  };
}



function dibujarVector(x1, y1, x2, y2, color) {

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  // Dibujar la línea del vector
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Calcular el ángulo de la flecha
  const angulo = Math.atan2(y2 - y1, x2 - x1);

  const longitud = 9;

  // Dibujar la punta de la flecha
  ctx.beginPath();

  ctx.moveTo(x2, y2);

  ctx.lineTo(
    x2 - longitud * Math.cos(angulo - Math.PI / 6),
    y2 - longitud * Math.sin(angulo - Math.PI / 6)
  );

  ctx.lineTo(
    x2 - longitud * Math.cos(angulo + Math.PI / 6),
    y2 - longitud * Math.sin(angulo + Math.PI / 6)
  );

  ctx.closePath();
  ctx.fill();
}


function actualizarDatos(t) {

    // Posición actual
    const x = vx * t;
    const y = h0 + vy * t - 0.5 * g * t * t;

    // Componentes actuales de velocidad
    const velocidadX = vx;
    const velocidadY = vy - g * t;

    // Módulo de la velocidad
    const velocidadTotal = Math.sqrt(
        velocidadX * velocidadX +
        velocidadY * velocidadY
    );

    // Actualizar los labels
    document.getElementById("tiempoLabel").textContent =
        "Temps: " + t.toFixed(2) + " s";

    document.getElementById("posXLabel").textContent =
        "Posició X: " + x.toFixed(2) + " m";

    document.getElementById("posYLabel").textContent =
        "Altura: " + Math.max(0, y).toFixed(2) + " m";

    document.getElementById("vxLabel").textContent =
        "Velocitat X: " + velocidadX.toFixed(2) + " m/s";

    document.getElementById("vyLabel").textContent =
        "Velocitat Y: " + velocidadY.toFixed(2) + " m/s";

    document.getElementById("velocidadLabel").textContent =
        "Velocitat total: " + velocidadTotal.toFixed(2) + " m/s";

    document.getElementById("gravedadLabel").textContent =
        "Gravetat: " + g.toFixed(2) + " m/s²";
}



//dibujar en el tiempo t
function dibujar(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  //suelo
  ctx.fillStyle = /*"#38be72"*//*"#539662"*/ "#12570d";
  ctx.fillRect(0, suelo, canvas.width, 35);


  //ejes
  ctx.strokeStyle = "#09030f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(35, 10);
  ctx.lineTo(35, suelo);
  ctx.lineTo(canvas.width - 10, suelo);
  ctx.stroke();

  //trayectoria completa
  ctx.strokeStyle = "#EDEDED";//"#ffff42";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();

  for(let i = 0; i <= 100; i++) {
    const p = posicion(T * i / 100);
    const px = 35 + p.x * escala;
    const py = suelo - p.y * escala;
   
    if (i === 0){
    ctx.moveTo(px, py);
    }else{ 
      ctx.lineTo(px, py);
    }
  }

  ctx.stroke();
  ctx.setLineDash([]);

  // Posición actual del proyectil
  const p = posicion(Math.min(t, T));
  const px = 35 + p.x * escala;
  const py = suelo - p.y * escala;

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();




  // Componentes actuales de la velocidad
  const velocidadX = vx;
  const velocidadY = vy - g * t;

  // Escalas visuales de los vectores
  const escalaVelocidad = 1.5;
  const escalaGravedad = 4;

  // Vector velocidad (azul)
  dibujarVector(
    px,
    py,
    px + velocidadX * escalaVelocidad,
    py - velocidadY * escalaVelocidad,
    "#2600ff"
  );

  // Vector gravedad (rojo)
  dibujarVector(
    px,
    py,
    px,
    py + g * escalaGravedad,
    "#ff5252"
  );

  dibujarVector(
    px,
    py,
    px + velocidadX * escalaVelocidad,
    py,
    "#8c00ff"
  )

  dibujarVector(
    px,
    py,
    px,
    py - velocidadY * escalaVelocidad,
    "#00ff26"
  );
  // Actualizar los datos en los labels
  actualizarDatos(t);
}

// Animación
function animar(timestamp) {
  if (!animando) return;
  dibujar(Math.min(tiempo, T));
  if (ultimoFrame !== 0) {
    tiempo += Math.min(
      (timestamp - ultimoFrame) / 1000,
      0.05
    );
  }

  ultimoFrame = timestamp;

  dibujar(Math.min(tiempo, T));

  if (tiempo < T) {
    requestAnimationFrame(animar);
  } else {
    animando = false;
  }
}



// Botón Iniciar
document.getElementById("iniciar").onclick = () => {
  // Detener cualquier animación anterior
  animando = false;

  // Leer los valores actuales y recalcular todo
  if (!calcularSimulacion()) return;

  animando = true;
  ultimoFrame = 0;

  requestAnimationFrame(animar);
};

// Botón Reiniciar
document.getElementById("reiniciar").onclick = () => {
  animando = false;
  tiempo = 0;
  ultimoFrame = 0;

  // Reiniciar usando los valores actuales de las textbox
  if (!calcularSimulacion()) {
    dibujar(0);
  }
};

// Preparar una simulación inicial
calcularSimulacion();



/*function smile_onoff (){
  const smile = getElementById(smile)

  if (smile.hidden == true){
    smile.hidden = false;
  } else if (smile.hidden == false)
    smile.hidden = true;
}

function imgSize (){
  const mec = getElementById(smile).width;
  var width = 10;

}

function set_smile (){
  var box = getElementById(caixa_1);
  var bWidth = box.width;
  var bHeight = box.height;

  if (bWidth >= 418 && bHeight >= 300){
    smile_onoff();

  }

}

function print_caro(){
  const caro = getElementById(prova);
  caro.textContent = smile_onoff();
}*/