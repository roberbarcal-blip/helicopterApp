//BOTODNES DEL MENU, PANTALLA PRINCIPAL
const menu =document.getElementById("menu");
const details =document.getElementById("details");
const btnStart = document.getElementById("btnStart");
const btnDetails =document.getElementById("btnDetails");

//FUNCIONALIDAD DEL HELICOPTERO
const tailrotor = document.getElementById("tailrotor");
const blade = document.getElementById("blade");
const helicopter = document.getElementById("helicopter");
const container = document.querySelector(".container");
const helipuerto = document.getElementById("helipuerto");
const btnExitGame=document.getElementById("btnExitGame");



//propiedad par ocultar la pantalla de juegoal inicio ocultamos el juego
btnStart.addEventListener("click", () =>{
    menu.style.display = "none";
    gameContainer.style.display ="block";
    });

btnDetails.addEventListener("click", () =>{
    details.classList.toggle("oculto");
    });

btnCloseDetails.addEventListener("click", () => {
    details.classList.add("oculto");
});


document.addEventListener("keydown", (e)=> {//la pulsacion de tecla
    if(e.code ==="Enter"){
        tailrotor.classList.add("spin");
        blade.classList.add("spin");

        //reproducir pista de depegue
        const audio = document.getElementById("audioDespegue");

        //el audio reproduce desde el inicio cada vez que reinicia el juego
        audio.loop = true; // funcion que repite el audio
        audio.currentTime = 0;

        // aquie ya reproduce el audio
        audio.play().catch(() =>{
            console.long("el navegador bloqueó el audio, intenta presionar una tecla antes");
        });
    }
});

// POSICIÓN Y FÍSICA
let y = 600;
let speedY = 0;
let gravity = 0.8;
let lift = -12;
let rising = false;

// variables para movimiento horizontal (4 y 6)
let x = 100;
let moveLeft = false;
let moveRight = false;

let helipuertoX = 1090;
let helipuertoMoving = false;

// --- variables lluvia / juego ---
let lluviaActiva = false;
let cantidadFuego = 1;
let intervaloLluvia = null;
let gameOverFlag = false; // si true, detenemos toda la lógica de spawn/colisión

let puntos = 0;
let mejorPuntaje = localStorage.getItem("mejorPuntaje") ?Number(localStorage.getItem("mejorPuntaje")): 0;

document.getElementById("highscore").innerText = "RÉCORD: " + mejorPuntaje;

let contandoPuntos =false;
let intervaloPuntos = null;

// control con la tecla SPACE
document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        rising = true;

        //aquie inicia el contador de puntos
        if(!contandoPuntos){
            contandoPuntos = true;
            intervaloPuntos = setInterval(() =>{
                puntos ++;
                document.getElementById("score").innerText = "PUNTOS: " + puntos;
            },600);

        }
        container.style.animationPlayState ="running";
        helipuertoMoving = true;
        
        if(!lluviaActiva){
            lluviaActiva = true;
            iniciarLluviaFuego();
        }
    }

    if(e.code === "Numpad4"){
        moveLeft = true;
    }
    if(e.code === "Numpad6"){
        moveRight = true;
    }
});

document.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
        rising = false;
    }
    if(e.code === "Numpad4"){
        moveLeft = false;
    }
    if(e.code === "Numpad6"){
        moveRight = false;
    }
});

// --- DETECCIÓN DE COLISIÓN ---
function detectarColision(elemA, elemB) {
    // recibe dos elementos DOM (por ejemplo: fuego, helicopter)
    if (!elemA || !elemB) return false;
    const a = elemA.getBoundingClientRect();
    const b = elemB.getBoundingClientRect();

    return (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
    );
}

// --- reproducir video de explosión y reiniciar ---
function reproducirExplosion() {
    gameOverFlag = true;

    clearInterval(intervaloPuntos);
    

    // detener lluvia
    if (intervaloLluvia) {
        clearInterval(intervaloLluvia);
        intervaloLluvia = null;
    }

    //sonido de colision
    const boom = document.getElementById("audioExplosion");
    boom.currentTime = 0;
    boom.play();

    const video = document.getElementById("Explosion");
    video.style.display = "block";

    // posición EXACTA donde está el helicóptero
    const rect = helicopter.getBoundingClientRect();
    const cont = container.getBoundingClientRect();

    // colocarlo centrado sobre el helicóptero
    video.style.left = (rect.left - cont.left + rect.width/2 - video.offsetWidth/2) + "px";
    video.style.top  = (rect.top - cont.top + rect.height/2 - video.offsetHeight/2) + "px";

    // reproducir video
    video.currentTime = 0;
    video.play();

    // cuando termina → reiniciar
    video.onended = () => {

        if(puntos > mejorPuntaje){
            mejorPuntaje = puntos;
            localStorage.setItem("mejorPuntaje", mejorPuntaje);

        }
        location.reload();
    };
}

// --- LOOP DE MOVIMIENTO ---
function update() {
    if (!gameOverFlag) {
        /* MOVIMIENTO VERTICAL */
        if (rising) speedY = lift;
        else speedY += gravity;

        y += speedY;

        if (y < 0) y = 0;

        const containerHeight = container.offsetHeight;
        const helicopterHeight = helicopter.offsetHeight;
        const bottomLimit = containerHeight - helicopterHeight;

        if (y > bottomLimit) y = bottomLimit;

        helicopter.style.top = y + "px";

        /* MOVIMIENTO HORIZONTAL (4 y 6) */
        if (moveLeft)  x -= 5;
        if (moveRight) x += 5;

        const containerWidth = container.offsetWidth;
        const helicopterWidth = helicopter.offsetWidth;

        // ajusta límites según tu diseño (puedes cambiar offsets si tu hélice sobresale)
        if (x < -1000) x = -1000;
        if (x > containerWidth - helicopterWidth) {
            x = containerWidth - helicopterWidth;
        }

        helicopter.style.left = x + "px";

        /* MOVIMIENTO DEL HELIPUERTO */
        if (helipuertoMoving) {
            helipuertoX += 5;   // mantiene tu comportamiento actual (mueve a la derecha)
            helipuerto.style.left = helipuertoX + "px";
        }
    }

    requestAnimationFrame(update);
}

// --- crear una bola GIF y detectar colisión mientras cae ---
function crearBolaFuegoGIF() {
    if (gameOverFlag) return; // no crear nada si ya terminó

    const fuego = document.createElement("div");
    fuego.className = "fuego";

    // posición inicial arriba
    const anchoFuego = 80; // debe coincidir con tu CSS
    const posX = Math.random() * (container.offsetWidth - anchoFuego);
    fuego.style.left = posX + "px";
    fuego.style.top = "-100px";

    container.appendChild(fuego);

    let posY = -100;
    const velocidad = 5;

    function animar() {
        if (gameOverFlag) {
            // si ya hubo game over, limpiamos y salimos
            if (fuego.parentElement) fuego.remove();
            return;
        }

        posY += velocidad;
        fuego.style.top = posY + "px";

        // --- DETECTAR COLISIÓN con el helicóptero ---
        if (detectarColision(fuego, helicopter)) {
            // detener lluvia y reproducir video de explosión
            lluviaActiva = false;
            if (intervaloLluvia) { clearInterval(intervaloLluvia); intervaloLluvia = null; }
            reproducirExplosion();

            // eliminar la bola que choca
            if (fuego.parentElement) fuego.remove();
            return;
        }

        // eliminar cuando sale del contenedor
        if (posY > container.offsetHeight + 100) {
            if (fuego.parentElement) fuego.remove();
            return;
        }

        requestAnimationFrame(animar);
    }

    requestAnimationFrame(animar);
}

// --- iniciar lluvia progresiva ---
function iniciarLluviaFuego(){
    if (intervaloLluvia) return;
    intervaloLluvia = setInterval(() =>{
        for(let i = 0; i < cantidadFuego; i++){
            setTimeout(() => {
                crearBolaFuegoGIF();
            }, i * 500);
        }
        cantidadFuego++;
    }, 3000);
}

// función de prueba (si necesitas crear una sola bola manualmente)
function crearBolaFuegoOnce() {
    crearBolaFuegoGIF();
}

// iniciar
update();