import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

let status = { vida: 10, abates: 0, jogoAtivo: false, corP: 0x0000ff, corI: 0xff0000 };
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

cena.background = new THREE.Color(0x0044aa);
cena.add(new THREE.AmbientLight(0xffffff, 1.2));

function criarAviao(cor) {
    const grupo = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: cor });
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 1.2), mat);
    const asa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.5), mat);
    const helice = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.05), new THREE.MeshBasicMaterial({color: 0x000000}));
    helice.position.z = 0.65; helice.name = "helice";
    grupo.add(corpo, asa, helice);
    return grupo;
}

let player = criarAviao(0x0000ff);
let inimigos = [], tiros = [];

function iniciar(cp, ci) {
    if(status.jogoAtivo) return;
    status.corP = cp; status.corI = ci;
    const painel = document.querySelector('.painel-selecao');
    painel.innerHTML = '<h2 style="color:yellow">SEJA RÁPIDO!</h2>';
    
    setTimeout(() => {
        document.getElementById('tela-inicio').style.display = 'none';
        cena.add(player);
        status.jogoAtivo = true;
        setInterval(spawnInimigo, 2000);
        animar();
    }, 1000);
}

function spawnInimigo() {
    if(!status.jogoAtivo) return;
    const ini = criarAviao(status.corI);
    ini.rotation.y = Math.PI;
    ini.position.set((Math.random()-0.5)*10, 0, -20);
    cena.add(ini); inimigos.push(ini);
}

function explodir(obj) {
    const expGeo = new THREE.SphereGeometry(1.5);
    const expMat = new THREE.MeshBasicMaterial({color: 0xff4500, transparent: true, opacity: 0.8});
    const fogo = new THREE.Mesh(expGeo, expMat);
    fogo.position.copy(obj.position);
    cena.add(fogo);
    cena.remove(obj);
    setTimeout(() => cena.remove(fogo), 300);
}

function fimDeJogo() {
    status.jogoAtivo = false;
    explodir(player);
    setTimeout(() => {
        document.getElementById('tela-gameover').style.display = 'flex';
    }, 500);
}

document.getElementById('btn-azul').onclick = () => iniciar(0x0000ff, 0xff0000);
document.getElementById('btn-vermelho').onclick = () => iniciar(0xff0000, 0x0000ff);
document.getElementById('btn-reiniciar').onclick = () => location.reload();
document.getElementById('btn-esq').onclick = () => { if(player.position.x > -5) player.position.x -= 1; };
document.getElementById('btn-dir').onclick = () => { if(player.position.x < 5) player.position.x += 1; };
document.getElementById('btn-fogo').onclick = () => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.4), new THREE.MeshBasicMaterial({color: 0xffff00}));
    t.position.copy(player.position); t.userData = { target: "inimigo" };
    cena.add(t); tiros.push(t);
};

function animar() {
    if(!status.jogoAtivo) return;
    requestAnimationFrame(animar);

    player.getObjectByName("helice").rotation.y += 0.8;

    tiros.forEach((t, i) => {
        t.position.z += (t.userData.target === "inimigo") ? -0.5 : 0.3;
        if(t.position.distanceTo(player.position) < 0.8 && t.userData.target === "player") {
            status.vida--; document.getElementById('hp').innerText = status.vida;
            cena.remove(t); tiros.splice(i,1);
            if(status.vida <= 0) fimDeJogo();
        }
    });

    inimigos.forEach((ini, i) => {
        ini.position.z += 0.1;
        ini.getObjectByName("helice").rotation.y += 0.8;
        if(ini.position.x < player.position.x) ini.position.x += 0.02;
        if(ini.position.x > player.position.x) ini.position.x -= 0.02;

        if(Math.random() < 0.01) {
            const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.3), new THREE.MeshBasicMaterial({color: 0xffaa00}));
            t.position.copy(ini.position); t.userData = { target: "player" };
            cena.add(t); tiros.push(t);
        }

        if(ini.position.distanceTo(player.position) < 1.2) fimDeJogo();

        tiros.forEach((t, ti) => {
            if(t.userData.target === "inimigo" && t.position.distanceTo(ini.position) < 1) {
                explodir(ini); inimigos.splice(i, 1); tiros.splice(ti, 1);
                status.abates++; document.getElementById('abates').innerText = status.abates;
            }
        });
    });
    renderer.render(cena, camera);
}

camera.position.set(0, 10, 0); camera.lookAt(0, 0, 0);
