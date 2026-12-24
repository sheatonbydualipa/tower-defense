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
const CASE = 24;

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const dpr = window.devicePixelRatio || 1;
canvas.width = COLONNES * CASE * dpr;
canvas.height = LIGNES * CASE * dpr;
canvas.style.width = COLONNES * CASE + 'px';
canvas.style.height = LIGNES * CASE + 'px';
ctx.scale(dpr, dpr);

function hasard(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
}

function caractere(x, y, t) {
    const c = CARTE[y][x];

    if (c === '.') return ['·', '#8a6d3f', '#3a2f1e'];
    if (c === 'D') return ['▶', '#7dff9a', '#3a2f1e'];
    if (c === 'A') return ['♥', '#ff5c7a', '#3a2f1e'];
    if (c === 'T') return ['♣', '#2f8f46'];

    if (c === '~') {
        const vague = Math.sin(t * 2 + x * 0.8 + y * 0.5);
        return [vague > 0 ? '~' : '≈', '#3b82c4'];
    }

    const h = hasard(x, y);
    if (h > 0.75) return ['"', '#2c6b3c'];
    if (h > 0.45) return [',', '#22502e'];
    return ['.', '#1b3d24'];
}

function dessiner(t) {
    ctx.fillStyle = '#0f1a12';
    ctx.fillRect(0, 0, COLONNES * CASE, LIGNES * CASE);

    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let y = 0; y < LIGNES; y++) {
        for (let x = 0; x < COLONNES; x++) {
        const [ch, couleur, fond] = caractere(x, y, t);
        if (fond) {
            ctx.fillStyle = fond;
            ctx.fillRect(x * CASE, y * CASE, CASE, CASE);
        }
        ctx.fillStyle = couleur;
        ctx.fillText(ch, x * CASE + CASE / 2, y * CASE + CASE / 2);
        }
    }
}

function boucle(temps) {
    const t = temps / 1000;
    dessiner(t);
    requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);