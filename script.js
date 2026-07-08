// --- 0. MODO OSCURO ---
const themeToggleBtn = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme');

if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggleBtn.innerText = '☀️';
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    
    let theme = 'light';
    if (document.body.classList.contains('dark-mode')) {
        theme = 'dark';
        themeToggleBtn.innerText = '☀️';
    } else {
        themeToggleBtn.innerText = '🌙';
    }
    localStorage.setItem('theme', theme);
});

// --- 0.5 COLAPSAR SÍMBOLOS ---
const toggleSymbolsBtn = document.getElementById('toggleSymbols');
const symbolsContent = document.getElementById('symbolsContent');
const symbolsArrow = document.getElementById('symbolsArrow');

const symbolsState = localStorage.getItem('symbolsCollapsed');
if(symbolsState === 'true') {
    symbolsContent.classList.add('collapsed');
    symbolsArrow.innerText = '◀';
}

toggleSymbolsBtn.addEventListener('click', () => {
    symbolsContent.classList.toggle('collapsed');
    
    if (symbolsContent.classList.contains('collapsed')) {
        symbolsArrow.innerText = '◀';
        localStorage.setItem('symbolsCollapsed', 'true');
    } else {
        symbolsArrow.innerText = '▼';
        localStorage.setItem('symbolsCollapsed', 'false');
    }
});

// --- 1. DICCIONARIO VERSALITAS ---
const diccionario = {
    'a': 'ᴀ', 'b': 'ʙ', 'c': 'ᴄ', 'd': 'ᴅ', 'e': 'ᴇ', 'f': 'ғ',
    'g': 'ɢ', 'h': 'ʜ', 'i': 'ɪ', 'j': 'ᴊ', 'k': 'ᴋ', 'l': 'ʟ',
    'm': 'ᴍ', 'n': 'ɴ', 'o': 'ᴏ', 'p': 'ᴘ', 'q': 'ǫ', 'r': 'ʀ',
    's': 's', 
    't': 'ᴛ', 'u': 'ᴜ', 'v': 'ᴠ', 'w': 'ᴡ', 'x': 'x', 'y': 'ʏ', 'z': 'ᴢ',
    'á': 'ᴀ', 'é': 'ᴇ', 'í': 'ɪ', 'ó': 'ᴏ', 'ú': 'ᴜ', 'ñ': 'ñ'
};

function convertirAVersalitas(texto) {
    let resultado = '';
    let textoMin = texto.toLowerCase();
    for (let i = 0; i < textoMin.length; i++) {
        let char = textoMin[i];
        resultado += diccionario[char] || char; 
    }
    return resultado;
}

// --- 2. TRADUCCIÓN AUTOMÁTICA (API GOOGLE TRANSLATE) ---
let timeoutTraduccion;

document.getElementById('textoTraducir').addEventListener('input', function() {
    clearTimeout(timeoutTraduccion);
    const texto = this.value;
    const loading = document.getElementById('loadingMsg');
    
    if (texto.trim() === "") {
        document.getElementById('resultadoTraduccion').value = "";
        loading.style.opacity = "0";
        return;
    }

    loading.style.opacity = "1";
    timeoutTraduccion = setTimeout(ejecutarTraduccion, 600);
});

document.getElementById('idiomaOrigen').addEventListener('change', ejecutarTraduccion);
document.getElementById('idiomaDestino').addEventListener('change', ejecutarTraduccion);

async function ejecutarTraduccion() {
    const texto = document.getElementById('textoTraducir').value;
    if (texto.trim() === "") return;

    const origen = document.getElementById('idiomaOrigen').value;
    const destino = document.getElementById('idiomaDestino').value;
    const loading = document.getElementById('loadingMsg');
    const resultadoInput = document.getElementById('resultadoTraduccion');

    loading.style.opacity = "1";

    if (origen === destino) {
        resultadoInput.value = texto;
        verificarEnvioAutomatico();
        loading.style.opacity = "0";
        return;
    }

    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${origen}&tl=${destino}&dt=t&q=${encodeURIComponent(texto)}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if(data && data[0]) {
            let textoTraducido = data[0].map(item => item[0]).join('');
            resultadoInput.value = textoTraducido;
            verificarEnvioAutomatico();
        } else {
            resultadoInput.value = "Error al traducir.";
        }
    } catch (error) {
        console.error("Error de traducción:", error);
        resultadoInput.value = "Error de conexión con Google.";
    } finally {
        loading.style.opacity = "0";
    }
}

function verificarEnvioAutomatico() {
    if (document.getElementById('autoEnviarVersalitas').checked) {
        enviarA('textoSimple');
    }
}

function enviarA(idDestino) {
    const textoTraducido = document.getElementById('resultadoTraduccion').value;
    if (textoTraducido.trim() === "" || textoTraducido.includes("Error")) return;
    
    const destino = document.getElementById(idDestino);
    destino.value = textoTraducido;
    destino.dispatchEvent(new Event('input')); 
    
    if (!document.getElementById('autoEnviarVersalitas').checked) {
        destino.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

document.getElementById('btnPasarVersalitas').addEventListener('click', () => enviarA('textoSimple'));
document.getElementById('btnPasarDegradado').addEventListener('click', () => enviarA('linea1'));

// --- 3. SÍMBOLOS ADMITIDOS JAVA y BEDROCK ---
const simbolos = {
    stars: ['★', '☆', '✨'],
    hearts: ['❤', '♠', '♡', '♣', '♤', '♥', '♠'],
    arrows: ['▲', '△', '▶', '▷', '▼', '▽', '◀', '◁'],
    shapes: ['♢', '◇', '▪', '◆', '◇', '○', '◎', '●', '♢'],
    misc: ['☀', '☁', '☂', '☃', '☄', '☈', '☔', '☜', '☞', '☠', '☮', '☯', '☹', '☺', '☻', '☽', '♀', '♂', '♩', '♪', '♫', '♬', '♭', '♮', '♯', '⚐', '0', '⚑', '⚓', '⚔', '⚗', '⚡', '⚥', '⛄', '⛈', '⛏', '⛨', '⛼', '⏳',
           '⓵', '⓶', '⓷', '⓸', '⓹', '⓺', '⓻', '⓼', '⓽', '⓾', '卒']
};

function renderizarSimbolos() {
    Object.keys(simbolos).forEach(categoria => {
        const contenedor = document.getElementById(`grid-${categoria}`);
        if (!contenedor) return;
        
        simbolos[categoria].forEach(simbolo => {
            const btn = document.createElement('button');
            btn.className = 'symbol-btn';
            btn.innerText = simbolo;
            btn.title = `Copiar ${simbolo}`;
            
            btn.onclick = (e) => {
                navigator.clipboard.writeText(simbolo).then(() => {
                    const textoOriginal = e.target.innerText;
                    e.target.innerText = '✅';
                    e.target.style.background = '#e8f8f5';
                    e.target.style.borderColor = '#20bf6b';
                    
                    setTimeout(() => {
                        e.target.innerText = textoOriginal;
                        e.target.style.background = '';
                        e.target.style.borderColor = '';
                    }, 800);
                });
            };
            contenedor.appendChild(btn);
        });
    });
}

renderizarSimbolos();

// --- 4. TEXTO SIMPLE ---
document.getElementById('textoSimple').addEventListener('input', function(e) {
    document.getElementById('resultadoSimple').value = convertirAVersalitas(e.target.value);
});

// --- 5. DEGRADADO Y MEMORIA LOCAL ---
let coloresGuardados = JSON.parse(localStorage.getItem('coloresGenerador')) || [];

function renderizarColores() {
    const contenedor = document.getElementById('listaDegradados');
    contenedor.innerHTML = '';
    
    if (coloresGuardados.length === 0) {
        contenedor.innerHTML = '<span style="font-size: 13px; color: var(--text-muted);">No hay colores guardados.</span>';
        return;
    }

    coloresGuardados.forEach((combinacion, index) => {
        const swatch = document.createElement('div');
        swatch.className = 'swatch';
        swatch.style.background = `linear-gradient(to right, ${combinacion.c1}, ${combinacion.c2})`;
        
        swatch.onclick = () => {
            document.getElementById('c1').value = combinacion.c1;
            document.getElementById('c2').value = combinacion.c2;
            actualizarDegradado();
        };

        const btnBorrar = document.createElement('button');
        btnBorrar.className = 'delete-swatch';
        btnBorrar.innerText = '×';
        btnBorrar.onclick = (e) => {
            e.stopPropagation();
            borrarColorGuardado(index);
        };

        swatch.appendChild(btnBorrar);
        contenedor.appendChild(swatch);
    });
}

function guardarDegradadoActual() {
    const c1 = document.getElementById('c1').value;
    const c2 = document.getElementById('c2').value;
    coloresGuardados.push({ c1, c2 });
    localStorage.setItem('coloresGenerador', JSON.stringify(coloresGuardados));
    renderizarColores();
}

function borrarColorGuardado(index) {
    coloresGuardados.splice(index, 1);
    localStorage.setItem('coloresGenerador', JSON.stringify(coloresGuardados));
    renderizarColores();
}

// FUNCIÓN DE DEGRADADO ACTUALIZADA PARA SOPORTAR NEGRITA
function actualizarDegradado() {
    let textoOriginal = document.getElementById('linea1').value;
    let txtConvertido = convertirAVersalitas(textoOriginal);
    
    let color1 = document.getElementById('c1').value.toUpperCase();
    let color2 = document.getElementById('c2').value.toUpperCase();
    
    // Verificamos si la casilla de negrita está marcada
    let esNegrita = document.getElementById('checkNegrita').checked;

    let textoMostrar = txtConvertido.trim() === "" ? convertirAVersalitas("texto de ejemplo") : txtConvertido;

    // Actualizamos la vista previa visual (hacemos la letra más delgada si desactivan la negrita)
    let vistaPrevia = document.getElementById('vistaPreviaVisual');
    vistaPrevia.innerText = textoMostrar;
    vistaPrevia.style.backgroundImage = `linear-gradient(to right, ${color1}, ${color2})`;
    vistaPrevia.style.fontWeight = esNegrita ? "800" : "400";

    // Actualizamos el código que se va a generar (agregando el prefijo &l)
    let textoCodigo = txtConvertido.trim() === "" ? "linea texto generado 1" : txtConvertido;
    let prefijoNegrita = esNegrita ? "&l" : "";
    
    document.getElementById('resultadoDegradado').value = `<gradient:${color1}:${color2}> ${prefijoNegrita}${textoCodigo} </gradient>`;
}

function invertirColores() {
    const c1 = document.getElementById('c1');
    const c2 = document.getElementById('c2');
    const temp = c1.value;
    c1.value = c2.value;
    c2.value = temp;
    actualizarDegradado();
}

document.getElementById('btnGuardarColor').addEventListener('click', guardarDegradadoActual);
document.getElementById('btnInvertir').addEventListener('click', invertirColores);

// Escuchamos el nuevo checkbox de la negrita
['linea1', 'c1', 'c2'].forEach(id => {
    document.getElementById(id).addEventListener('input', actualizarDegradado);
});
document.getElementById('checkNegrita').addEventListener('change', actualizarDegradado);

renderizarColores(); 
actualizarDegradado(); 

// --- 6. COPIAR AL PORTAPAPELES ---
function copiar(elementId, btnElement) {
    let output = document.getElementById(elementId);
    if(output.value.trim() === "") return alert("El campo está vacío.");
    
    output.select();
    output.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(output.value).then(() => {
        const textoOriginal = btnElement.innerText;
        btnElement.innerText = "✅ ¡Copiado!";
        btnElement.style.background = "#20bf6b";
        setTimeout(() => {
            btnElement.innerText = textoOriginal;
            btnElement.style.background = ""; 
        }, 2000);
    });
}

document.getElementById('btnCopiarTexto').addEventListener('click', function() {
    copiar('resultadoSimple', this);
});
document.getElementById('btnCopiarDegradado').addEventListener('click', function() {
    copiar('resultadoDegradado', this);
});

// --- 7. COPIAR IP DEL SERVIDOR (BANNER ANUNCIO) ---
function copiarIP() {
    const ip = document.getElementById('serverIp').innerText;
    navigator.clipboard.writeText(ip).then(() => {
        const btn = document.querySelector('.btn-copy-ip');
        const textoOriginal = btn.innerText;
        btn.innerText = "✅ IP Copiada";
        btn.style.background = "#20bf6b";
        setTimeout(() => {
            btn.innerText = textoOriginal;
            btn.style.background = ""; 
        }, 2000);
    }).catch(err => {
        alert("Error al copiar la IP.");
    });
}