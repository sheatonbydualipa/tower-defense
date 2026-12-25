const CARTE = [
    "                                        ",
    "  T        ~~~~                         ",
    "D...........~~        T                 ",
    "           .~~                          ",
    "     T     .          ..........        ",
    "           .          .        .    T   ",
    "           .    T     .        .        ",
    "           ............        .        ",
    "                               .        ",
    "   T                           .     ~~ ",
    "        ..................     .    ~~~ ",
    "        .                .     .        ",
    "        .        T       .......        ",
    "        .                               ",
    "        ............................A   ",
    "                                        ",
];  


const COLONNES = CARTE[0].length;
const LIGNES = CARTE.length;
const CASE = 36;
let SOUS=9;
const CHEMIN = trouverChemin();

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const dpr = window.devicePixelRatio || 1;
canvas.width = COLONNES * CASE * dpr;
canvas.height = LIGNES * CASE * dpr;
canvas.style.width = COLONNES * CASE + 'px';
canvas.style.height = LIGNES * CASE + 'px';
ctx.scale(dpr, dpr);


const curseur = document.getElementById('taille');
curseur.value = SOUS;

curseur.addEventListener('input', function () {
    SOUS= Number(curseur.value);
});

//-------------------------------------------------------------------------------//
//------------------------------------LOGIQUE------------------------------------//
//-------------------------------------------------------------------------------//

let ballons=[
    {progres: 0, vitesse: 1},
    {progres: -3, vitesse: 1}
];

function lerp(a, b, k) { return a + (b - a) * k; }

function trouverDepart() {
    for (let y = 0; y < LIGNES; y++) {
        for (let x = 0; x < COLONNES; x++) {
            if (CARTE[y][x]==='D') return { x: x, y: y };
        }
    }
}

function trouverChemin() {
    const chemin = [trouverDepart()];
    const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    while (true) {
        const actuelle = chemin[chemin.length - 1];
        let suivante = null;

        for (const [dx, dy] of DIRECTIONS) {
            const nx = actuelle.x + dx;
            const ny = actuelle.y + dy;

            if (nx<0 || nx>=COLONNES || ny<0 || ny>=LIGNES) continue;

            const c = CARTE[ny][nx];
            if (!(c==='.' || c==='A')) continue;

            if (chemin.some(p => p.x === nx && p.y === ny)) continue;

            suivante = { x: nx, y: ny };
        }

        if (suivante === null) break;
        chemin.push(suivante);
        if (CARTE[suivante.y][suivante.x] === 'A') break
    }
    return chemin;
}

function positionSurChemin(progres) {
    const fin = CHEMIN.length - 1;
    const p = Math.min(progres, fin);
    const i = Math.floor(p);
    const k = p % 1;
    const actuelle = CHEMIN[i];

    if (i !== fin) {
        const suivante = CHEMIN[i + 1];
        return [lerp(actuelle.x, suivante.x, k) + 0.5,
                lerp(actuelle.y, suivante.y, k) + 0.5];
    }
    return [actuelle.x + 0.5, actuelle.y + 0.5];
}


function mettreAJour(dt) {
    for (const b of ballons) {
        b.progres += b.vitesse * dt;

        b.visible = b.progres >= 0;
        if (b.visible) {
            [b.x, b.y] = positionSurChemin(b.progres);
        }
    }
}


//-------------------------------------------------------------------------------//
//-----------------------------------AFFICHAGE-----------------------------------//
//-------------------------------------------------------------------------------//


function hasard(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
}

function herbe(mx, my){
    const alea= hasard(mx*10, my*10);
    if(alea > 0.75) return ['"', '#2c6b3c'];
    if(alea > 0.45) return [',', '#22502e'];
    return ['.', '#1b3d24'];
    
}

function decor(x, y, fx, fy, t) {
    const c = CARTE[y][x];

    const mx=x+fx;
    const my=y+fy;

    if (c === '.') return ['·', '#8a6d3f', '#3a2f1e'];
    if (c === 'D') return ['▶', '#7dff9a', '#3a2f1e'];
    if (c === 'A') return ['♥', '#ff5c7a', '#3a2f1e'];
    if (c === 'T') {
        const dFeuillage = Math.hypot(fx - 0.5, fy - 0.4);
        if (dFeuillage < 0.35) {
            const lumiere = (0.5 - fx) + (0.4 - fy);
            const couleur = lumiere > 0.1 ? '#4fbf6a' : (lumiere > -0.15 ? '#2f8f46' : '#1f6633');
            return ['@', couleur];
        }

        if (fx > 0.35 && fx < 0.65 && fy > 0.65) return ['▮', '#6b4a2b'];

        return herbe(mx, my);
    }

    if (c === '~') {
        const vague = Math.sin(t * 2 + x * 0.8 + y * 0.5);
        return [vague > 0 ? '~' : '≈', '#3b82c4'];
    }
    return herbe(mx,my);
}

function caractere(x, y, fx, fy, t) {
    const mx = x + fx;
    const my = y + fy;

    for (const b of ballons) {
        if (b.visible && Math.hypot(mx - b.x, my - b.y) < 0.4) {
            return ['@', '#e8384f'];
        }
    }

    return decor(x, y, fx, fy, t);
}

function dessiner(t) {
    ctx.fillStyle = '#0f1a12';
    ctx.fillRect(0, 0, COLONNES * CASE, LIGNES * CASE);
    
    const size=CASE/SOUS;

    ctx.font = `bold ${size*0.8}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let gy = 0; gy < LIGNES*SOUS; gy++) {
        for (let gx = 0; gx < COLONNES*SOUS; gx++) {
            
            const x = Math.floor(gx/SOUS);
            const y = Math.floor(gy/SOUS);

            const fx = (gx % SOUS + 0.5) / SOUS;
            const fy = (gy % SOUS + 0.5) / SOUS;

            const [ch, couleur, fond] = caractere(x, y, fx, fy, t);

            if (fond) {
                ctx.fillStyle = fond;
                ctx.fillRect(gx*size, gy*size, size, size);
            }
            ctx.fillStyle = couleur;
            ctx.fillText(ch, gx*size + size / 2, gy*size + size /2);
        }
    }
}

function boucle(temps) {
    const t = temps / 1000;
    let dt=(temps-(boucle.dernier || temps - 16))/1000;
    mettreAJour(dt);
    boucle.dernier=temps;
    dessiner(t);
    requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
