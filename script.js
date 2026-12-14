// --- ICONOS SVG REUTILIZABLES ---
const ICONS = {
    sun: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"></path></svg>`,
    moon: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"></path></svg>`,
    check: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"><path d="M5 13l4 4L19 7"></path></svg>`,
    alert: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"><path d="M12 8v5M12 16v1"></path><rect x="3" y="3" width="18" height="18"></rect></svg>`
};

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(pointer: fine)');

function prefersReducedMotion() {
    return motionQuery.matches;
}

// --- UTILIDADES: TOAST, CHISPAS PIXEL Y PORTAPAPELES ---
let toastTimer = null;

function showToast(title, detail, isWarning = false) {
    const toast = document.getElementById('mcToast');
    if (!toast) return;

    toast.replaceChildren();
    toast.classList.toggle('is-warning', isWarning);

    const iconWrap = document.createElement('span');
    iconWrap.className = 'mc-toast-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = isWarning ? ICONS.alert : ICONS.check;

    const body = document.createElement('div');
    body.className = 'mc-toast-body';

    const titleEl = document.createElement('span');
    titleEl.className = 'mc-toast-title';
    titleEl.textContent = title;

    const detailEl = document.createElement('span');
    detailEl.className = 'mc-toast-detail';
    detailEl.textContent = detail;

    body.appendChild(titleEl);
    body.appendChild(detailEl);
    toast.appendChild(iconWrap);
    toast.appendChild(body);

    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
    }, 2400);
}

function spawnPixelBurst(element, accentType = 'emerald') {
    if (!element || prefersReducedMotion()) return;

    const rect = element.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const palettes = {
        emerald: ['#238A57', '#39B874', '#E0913E'],
        amber: ['#E0913E', '#F2B968', '#1F8B80'],
        prismarine: ['#1A786E', '#2AB8A6', '#EFECE4']
    };
    const colors = palettes[accentType] || palettes.emerald;

    for (let i = 0; i < 7; i++) {
        const spark = document.createElement('span');
        spark.className = 'pixel-spark';
        const angle = (Math.PI * 2 * i) / 7 + (Math.random() * 0.45 - 0.22);
        const distance = 22 + Math.random() * 24;
        const size = i % 2 === 0 ? 5 : 4;

        spark.style.left = `${Math.round(originX)}px`;
        spark.style.top = `${Math.round(originY)}px`;
        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        spark.style.backgroundColor = colors[i % colors.length];
        spark.style.setProperty('--dx', `${Math.round(Math.cos(angle) * distance)}px`);
        spark.style.setProperty('--dy', `${Math.round(Math.sin(angle) * distance - 8)}px`);

        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 480);
    }
}

async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_) {
            // Fallback por si el entorno restringe Clipboard API
        }
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (_) {
        ok = false;
    }
    temp.remove();
    return ok;
}

function setCopiedButtonState(btnElement, labelText, durationMs = 2000) {
    if (!btnElement) return;

    if (!btnElement.dataset.originalHtml) {
        btnElement.dataset.originalHtml = btnElement.innerHTML;
    }

    if (btnElement._copyTimer) {
        clearTimeout(btnElement._copyTimer);
    }

    btnElement.classList.add('is-copied');
    btnElement.innerHTML = `${ICONS.check}<span>${labelText}</span>`;

    btnElement._copyTimer = setTimeout(() => {
        btnElement.innerHTML = btnElement.dataset.originalHtml;
        btnElement.classList.remove('is-copied');
        btnElement._copyTimer = null;
    }, durationMs);
}

// --- 0. GESTIÓN DE TEMA (OSCURO POR DEFECTO / MODO CLARO) ---
const themeToggleBtn = document.getElementById('themeToggle');
let updateParticlePalette = () => {};

function updateThemeToggleUI(isLight) {
    const iconWrap = themeToggleBtn.querySelector('.theme-icon');
    const labelEl = themeToggleBtn.querySelector('.theme-label');

    if (iconWrap) {
        iconWrap.innerHTML = isLight ? ICONS.moon : ICONS.sun;
    }
    if (labelEl) {
        labelEl.textContent = isLight ? 'Modo Noche' : 'Modo Día';
    }
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
}

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
}
updateThemeToggleUI(document.body.classList.contains('light-mode'));

themeToggleBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeToggleUI(isLight);
    updateParticlePalette();
});

// --- 0.5 COLAPSAR SÍMBOLOS ---
const toggleSymbolsBtn = document.getElementById('toggleSymbols');
const symbolsContent = document.getElementById('symbolsContent');

function applySymbolsCollapsedState(isCollapsed) {
    symbolsContent.classList.toggle('collapsed', isCollapsed);
    toggleSymbolsBtn.setAttribute('aria-expanded', String(!isCollapsed));
}

const symbolsState = localStorage.getItem('symbolsCollapsed') === 'true';
applySymbolsCollapsedState(symbolsState);

function toggleSymbolsPanel() {
    const nextCollapsed = !symbolsContent.classList.contains('collapsed');
    applySymbolsCollapsedState(nextCollapsed);
    localStorage.setItem('symbolsCollapsed', String(nextCollapsed));
}

toggleSymbolsBtn.addEventListener('click', toggleSymbolsPanel);
toggleSymbolsBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleSymbolsPanel();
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
    const textoMin = texto.toLowerCase();
    for (let i = 0; i < textoMin.length; i++) {
        const char = textoMin[i];
        resultado += diccionario[char] || char;
    }
    return resultado;
}

// --- 2. TRADUCCIÓN AUTOMÁTICA (API GOOGLE TRANSLATE) ---
let timeoutTraduccion;

document.getElementById('textoTraducir').addEventListener('input', function () {
    clearTimeout(timeoutTraduccion);
    const texto = this.value;
    const loading = document.getElementById('loadingMsg');

    if (texto.trim() === '') {
        document.getElementById('resultadoTraduccion').value = '';
        loading.style.opacity = '0';
        return;
    }

    loading.style.opacity = '1';
    timeoutTraduccion = setTimeout(ejecutarTraduccion, 600);
});

document.getElementById('idiomaOrigen').addEventListener('change', ejecutarTraduccion);
document.getElementById('idiomaDestino').addEventListener('change', ejecutarTraduccion);

async function ejecutarTraduccion() {
    const texto = document.getElementById('textoTraducir').value;
    if (texto.trim() === '') return;

    const origen = document.getElementById('idiomaOrigen').value;
    const destino = document.getElementById('idiomaDestino').value;
    const loading = document.getElementById('loadingMsg');
    const resultadoInput = document.getElementById('resultadoTraduccion');

    loading.style.opacity = '1';

    if (origen === destino) {
        resultadoInput.value = texto;
        verificarEnvioAutomatico();
        loading.style.opacity = '0';
        return;
    }

    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${origen}&tl=${destino}&dt=t&q=${encodeURIComponent(texto)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data && data[0]) {
            const textoTraducido = data[0].map((item) => item[0]).join('');
            resultadoInput.value = textoTraducido;
            verificarEnvioAutomatico();
        } else {
            resultadoInput.value = 'Error al traducir.';
        }
    } catch (error) {
        console.error('Error de traducción:', error);
        resultadoInput.value = 'Error de conexión con Google.';
    } finally {
        loading.style.opacity = '0';
    }
}

function verificarEnvioAutomatico() {
    if (document.getElementById('autoEnviarVersalitas').checked) {
        enviarA('textoSimple');
    }
}

function flashInput(element) {
    element.classList.remove('input-flash');
    void element.offsetWidth;
    element.classList.add('input-flash');
}

function enviarA(idDestino) {
    const textoTraducido = document.getElementById('resultadoTraduccion').value;
    if (textoTraducido.trim() === '' || textoTraducido.includes('Error')) {
        showToast('Sin texto válido', 'Traduce un texto antes de enviarlo.', true);
        return;
    }

    const destino = document.getElementById(idDestino);
    destino.value = textoTraducido;
    destino.dispatchEvent(new Event('input'));
    flashInput(destino);

    if (!document.getElementById('autoEnviarVersalitas').checked) {
        destino.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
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
    misc: [
        '☀', '☁', '☂', '☃', '☄', '☈', '☔', '☜', '☞', '☠', '☮', '☯', '☹', '☺', '☻', '☽', '♀', '♂',
        '♩', '♪', '♫', '♬', '♭', '♮', '♯', '⚐', '0', '⚑', '⚓', '⚔', '⚗', '⚡', '⚥', '⛄', '⛈', '⛏',
        '⛨', '⛼', '⏳', '⓵', '⓶', '⓷', '⓸', '⓹', '⓺', '⓻', '⓼', '⓽', '⓾', '卒'
    ]
};

function renderizarSimbolos() {
    Object.keys(simbolos).forEach((categoria) => {
        const contenedor = document.getElementById(`grid-${categoria}`);
        if (!contenedor) return;

        simbolos[categoria].forEach((simbolo) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'symbol-btn';
            btn.textContent = simbolo;
            btn.title = `Copiar ${simbolo}`;
            btn.setAttribute('aria-label', `Copiar símbolo ${simbolo}`);

            btn.addEventListener('click', async () => {
                const copiado = await copyTextToClipboard(simbolo);
                if (!copiado) {
                    showToast('Error al copiar', 'No se pudo acceder al portapapeles.', true);
                    return;
                }

                if (btn._symbolTimer) {
                    clearTimeout(btn._symbolTimer);
                }

                btn.innerHTML = ICONS.check;
                btn.classList.add('is-copied');
                spawnPixelBurst(btn, 'emerald');
                showToast('Símbolo copiado', simbolo);

                btn._symbolTimer = setTimeout(() => {
                    btn.textContent = simbolo;
                    btn.classList.remove('is-copied');
                    btn._symbolTimer = null;
                }, 800);
            });

            contenedor.appendChild(btn);
        });
    });
}

renderizarSimbolos();

// --- 4. TEXTO SIMPLE ---
document.getElementById('textoSimple').addEventListener('input', (e) => {
    document.getElementById('resultadoSimple').value = convertirAVersalitas(e.target.value);
});

// --- 5. DEGRADADO, FORMATOS RGB Y MEMORIA LOCAL ---
const COLOR_FORMATS = {
    gradient: { label: 'Gradient', pattern: '<gradient:#1:#2>', tag: 'GRADIENT · PLUGINS' },
    nickname: { label: 'Nickname', pattern: '&#rrggbb', tag: 'NICKNAME · &#RRGGBB' },
    chat: { label: 'Chat', pattern: '<#rrggbb>', tag: 'CHAT · <#RRGGBB>' },
    legacy: { label: 'Legacy', pattern: '&x&r&r&g&g&b&b', tag: 'LEGACY · &X' },
    console: { label: 'Console', pattern: '§x§r§r§g§g§b§b', tag: 'CONSOLE · §X' },
    bbcode: { label: 'BBCode', pattern: '[COLOR=#rrggbb][/COLOR]', tag: 'BBCODE' },
    minimessage: { label: 'MiniMessage', pattern: '<gradient:#1:#2></gradient>', tag: 'MINIMESSAGE' },
    custom: { label: 'Custom', pattern: 'Plantilla personalizada', tag: 'CUSTOM' }
};

let coloresGuardados = JSON.parse(localStorage.getItem('coloresGenerador')) || [];
const savedFormat = localStorage.getItem('formatoColorGenerador');
let activeColorFormat = Object.prototype.hasOwnProperty.call(COLOR_FORMATS, savedFormat) ? savedFormat : 'gradient';

const customTemplateInput = document.getElementById('customTemplate');
const customBoldCodeInput = document.getElementById('customBoldCode');

if (customTemplateInput) {
    const savedTpl = localStorage.getItem('customFormatTemplate');
    if (savedTpl !== null) customTemplateInput.value = savedTpl;
}
if (customBoldCodeInput) {
    const savedBold = localStorage.getItem('customFormatBold');
    if (savedBold !== null) customBoldCodeInput.value = savedBold;
}

function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
        return { r: 255, g: 255, b: 255 };
    }
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16)
    };
}

function rgbToHex(r, g, b) {
    const toByte = (val) => Math.max(0, Math.min(255, Math.round(val))).toString(16).padStart(2, '0').toUpperCase();
    return `${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function interpolarHex(hex1, hex2, t) {
    const c1 = hexToRgb(hex1);
    const c2 = hexToRgb(hex2);
    const ratio = Math.max(0, Math.min(1, t));
    return rgbToHex(
        c1.r + (c2.r - c1.r) * ratio,
        c1.g + (c2.g - c1.g) * ratio,
        c1.b + (c2.b - c1.b) * ratio
    );
}

function expandirLegacyHex(hex6, simbolo) {
    return `${simbolo}x` + Array.from(hex6).map((d) => `${simbolo}${d}`).join('');
}

function aplicarPlantillaCustom(template, hex6, boldPrefix, ch) {
    const tpl = template || '&#$rrggbb$f$c';
    const hasCharToken = tpl.includes('$c');
    const formatted = tpl.replace(/\$rrggbb|\$hex|\$[1-6]|\$f|\$c/g, (token) => {
        if (token === '$rrggbb' || token === '$hex') return hex6;
        if (token === '$f') return boldPrefix;
        if (token === '$c') return ch;
        const digitIndex = Number(token.slice(1)) - 1;
        return hex6[digitIndex] || '';
    });
    return hasCharToken ? formatted : formatted + ch;
}

function formatearTextoDegradado(texto, color1, color2, esNegrita, formato, customTemplate = '&#$rrggbb$f$c', customBold = '&l') {
    const hexStart = `#${String(color1 || '').replace('#', '').toUpperCase()}`;
    const hexEnd = `#${String(color2 || '').replace('#', '').toUpperCase()}`;

    if (formato === 'gradient') {
        const prefijoNegrita = esNegrita ? '&l' : '';
        return `<gradient:${hexStart}:${hexEnd}> ${prefijoNegrita}${texto} </gradient>`;
    }

    if (formato === 'minimessage') {
        const inner = `<gradient:${hexStart}:${hexEnd}>${texto}</gradient>`;
        return esNegrita ? `<bold>${inner}</bold>` : inner;
    }

    const chars = Array.from(texto);
    const visibleCount = chars.filter((ch) => !/\s/.test(ch)).length;
    let visibleIndex = 0;

    const parts = chars.map((ch) => {
        if (/\s/.test(ch)) {
            return ch;
        }
        const t = visibleCount <= 1 ? 0 : visibleIndex / (visibleCount - 1);
        visibleIndex += 1;
        const hex6 = interpolarHex(hexStart, hexEnd, t);

        switch (formato) {
            case 'nickname':
                return `&#${hex6}${esNegrita ? '&l' : ''}${ch}`;
            case 'chat':
                return `<#${hex6}>${esNegrita ? '&l' : ''}${ch}`;
            case 'legacy':
                return `${expandirLegacyHex(hex6, '&')}${esNegrita ? '&l' : ''}${ch}`;
            case 'console':
                return `${expandirLegacyHex(hex6, '§')}${esNegrita ? '§l' : ''}${ch}`;
            case 'bbcode':
                return `[COLOR=#${hex6}]${ch}[/COLOR]`;
            case 'custom': {
                const boldPrefix = esNegrita ? customBold : '';
                return aplicarPlantillaCustom(customTemplate, hex6, boldPrefix, ch);
            }
            default:
                return ch;
        }
    });

    const joined = parts.join('');
    if (formato === 'bbcode' && esNegrita && visibleCount > 0) {
        return `[B]${joined}[/B]`;
    }
    return joined;
}

function renderizarColores() {
    const contenedor = document.getElementById('listaDegradados');
    contenedor.replaceChildren();

    if (coloresGuardados.length === 0) {
        const emptyMsg = document.createElement('span');
        emptyMsg.style.fontSize = '13px';
        emptyMsg.style.color = 'var(--text-muted)';
        emptyMsg.textContent = 'No hay colores guardados.';
        contenedor.appendChild(emptyMsg);
        return;
    }

    coloresGuardados.forEach((combinacion, index) => {
        const swatch = document.createElement('div');
        swatch.className = 'swatch';
        swatch.style.background = `linear-gradient(to right, ${combinacion.c1}, ${combinacion.c2})`;
        swatch.title = `${combinacion.c1.toUpperCase()} → ${combinacion.c2.toUpperCase()}`;

        swatch.addEventListener('click', () => {
            document.getElementById('c1').value = combinacion.c1;
            document.getElementById('c2').value = combinacion.c2;
            actualizarDegradado();
        });

        const btnBorrar = document.createElement('button');
        btnBorrar.type = 'button';
        btnBorrar.className = 'delete-swatch';
        btnBorrar.textContent = '×';
        btnBorrar.setAttribute('aria-label', 'Eliminar combinación guardada');
        btnBorrar.addEventListener('click', (e) => {
            e.stopPropagation();
            borrarColorGuardado(index);
        });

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

    const btnGuardar = document.getElementById('btnGuardarColor');
    spawnPixelBurst(btnGuardar, 'amber');
    showToast('Combinación guardada', `${c1.toUpperCase()} → ${c2.toUpperCase()}`);
}

function borrarColorGuardado(index) {
    coloresGuardados.splice(index, 1);
    localStorage.setItem('coloresGenerador', JSON.stringify(coloresGuardados));
    renderizarColores();
}

function setColorFormat(format, animate = true) {
    if (!Object.prototype.hasOwnProperty.call(COLOR_FORMATS, format)) return;

    activeColorFormat = format;
    localStorage.setItem('formatoColorGenerador', format);

    const formatNav = document.getElementById('formatNav');
    if (formatNav) {
        formatNav.querySelectorAll('.format-tab').forEach((tab) => {
            const isActive = tab.dataset.format === format;
            tab.classList.toggle('is-active', isActive);
            tab.setAttribute('aria-selected', String(isActive));
        });
    }

    const customPanel = document.getElementById('customFormatPanel');
    if (customPanel) {
        customPanel.classList.toggle('is-hidden', format !== 'custom');
    }

    const meta = COLOR_FORMATS[format];
    const patternChip = document.getElementById('activeFormatPattern');
    if (patternChip) {
        patternChip.textContent = meta.pattern;
    }
    const previewTag = document.getElementById('previewFormatTag');
    if (previewTag) {
        previewTag.textContent = meta.tag;
    }

    actualizarDegradado();

    if (animate) {
        const outputEl = document.getElementById('resultadoDegradado');
        if (outputEl) flashInput(outputEl);
    }
}

function actualizarDegradado() {
    const textoOriginal = document.getElementById('linea1').value;
    const txtConvertido = convertirAVersalitas(textoOriginal);

    const color1 = document.getElementById('c1').value.toUpperCase();
    const color2 = document.getElementById('c2').value.toUpperCase();
    const esNegrita = document.getElementById('checkNegrita').checked;

    const textoMostrar = txtConvertido.trim() === '' ? convertirAVersalitas('texto de ejemplo') : txtConvertido;

    const vistaPrevia = document.getElementById('vistaPreviaVisual');
    vistaPrevia.textContent = textoMostrar;
    vistaPrevia.style.backgroundImage = `linear-gradient(to right, ${color1}, ${color2})`;
    vistaPrevia.style.fontWeight = esNegrita ? '800' : '400';

    const customTpl = customTemplateInput ? customTemplateInput.value : '&#$rrggbb$f$c';
    const customBold = customBoldCodeInput ? customBoldCodeInput.value : '&l';

    const codigoFinal = formatearTextoDegradado(
        textoMostrar,
        color1,
        color2,
        esNegrita,
        activeColorFormat,
        customTpl,
        customBold
    );

    document.getElementById('resultadoDegradado').value = codigoFinal;

    const charCountEl = document.getElementById('outputCharCount');
    if (charCountEl) {
        charCountEl.textContent = `${codigoFinal.length} ${codigoFinal.length === 1 ? 'carácter' : 'caracteres'}`;
    }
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

const formatNavEl = document.getElementById('formatNav');
if (formatNavEl) {
    formatNavEl.addEventListener('click', (e) => {
        const tab = e.target.closest('.format-tab');
        if (!tab || !tab.dataset.format) return;
        setColorFormat(tab.dataset.format, true);
    });

    formatNavEl.addEventListener('keydown', (e) => {
        const tabs = Array.from(formatNavEl.querySelectorAll('.format-tab'));
        const currentIndex = tabs.indexOf(e.target.closest('.format-tab'));
        if (currentIndex === -1) return;

        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
            e.preventDefault();
            tabs[nextIndex].focus();
            setColorFormat(tabs[nextIndex].dataset.format, true);
        }
    });
}

if (customTemplateInput) {
    customTemplateInput.addEventListener('input', () => {
        localStorage.setItem('customFormatTemplate', customTemplateInput.value);
        actualizarDegradado();
    });
}
if (customBoldCodeInput) {
    customBoldCodeInput.addEventListener('input', () => {
        localStorage.setItem('customFormatBold', customBoldCodeInput.value);
        actualizarDegradado();
    });
}

['linea1', 'c1', 'c2'].forEach((id) => {
    document.getElementById(id).addEventListener('input', actualizarDegradado);
});
document.getElementById('checkNegrita').addEventListener('change', actualizarDegradado);

renderizarColores();
setColorFormat(activeColorFormat, false);

// --- 6. COPIAR AL PORTAPAPELES ---
async function copiar(elementId, btnElement, toastTitle = 'Copiado') {
    const output = document.getElementById(elementId);
    if (!output || output.value.trim() === '') {
        showToast('Campo vacío', 'Escribe o genera texto antes de copiar.', true);
        return;
    }

    output.select();
    output.setSelectionRange(0, 99999);
    const copiado = await copyTextToClipboard(output.value);

    if (!copiado) {
        showToast('Error al copiar', 'No se pudo copiar al portapapeles.', true);
        return;
    }

    setCopiedButtonState(btnElement, '¡Copiado!', 2000);
    spawnPixelBurst(btnElement, 'emerald');
    showToast(toastTitle, output.value);
}

document.getElementById('btnCopiarTexto').addEventListener('click', function () {
    copiar('resultadoSimple', this, 'Versalitas copiadas');
});

document.getElementById('btnCopiarDegradado').addEventListener('click', function () {
    const label = COLOR_FORMATS[activeColorFormat] ? COLOR_FORMATS[activeColorFormat].label : 'Degradado';
    copiar('resultadoDegradado', this, `Código ${label} copiado`);
});

// --- 7. COPIAR IP Y PUERTOS DEL SERVIDOR (JAVA / BEDROCK) ---
const SERVER_CONFIG = {
    host: 'mc.pueblitomayico.lat',
    ports: {
        java: '33207',
        bedrock: '33157'
    }
};

let activeEdition = 'java';

function setServerEdition(edition) {
    if (edition !== 'java' && edition !== 'bedrock') return;
    if (edition === activeEdition) return;

    activeEdition = edition;

    const btnJava = document.getElementById('btnEditionJava');
    const btnBedrock = document.getElementById('btnEditionBedrock');
    const badge = document.getElementById('ipEditionBadge');
    const ipEl = document.getElementById('serverIp');
    const btnPort = document.getElementById('btnCopyPort');
    const portValueEl = document.getElementById('bedrockPortValue');
    const serverIpBox = document.getElementById('serverIpBox');

    const isBedrock = edition === 'bedrock';

    if (btnJava) {
        btnJava.classList.toggle('is-active', !isBedrock);
        btnJava.setAttribute('aria-selected', String(!isBedrock));
    }
    if (btnBedrock) {
        btnBedrock.classList.toggle('is-active', isBedrock);
        btnBedrock.setAttribute('aria-selected', String(isBedrock));
    }
    if (badge) {
        badge.textContent = isBedrock ? 'BEDROCK' : 'JAVA';
        badge.classList.toggle('is-bedrock', isBedrock);
    }

    if (ipEl) {
        if (isBedrock) {
            ipEl.replaceChildren(document.createTextNode(SERVER_CONFIG.host));
        } else {
            const portSpan = document.createElement('span');
            portSpan.className = 'ip-port';
            portSpan.textContent = `:${SERVER_CONFIG.ports.java}`;
            ipEl.replaceChildren(document.createTextNode(SERVER_CONFIG.host), portSpan);
        }
    }

    if (btnPort) {
        btnPort.classList.toggle('is-hidden', !isBedrock);
        if (isBedrock && portValueEl && !btnPort.classList.contains('is-copied')) {
            portValueEl.textContent = SERVER_CONFIG.ports.bedrock;
        }
    }

    if (serverIpBox) {
        flashInput(serverIpBox);
    }
}

async function copiarIP() {
    const btn = document.getElementById('btnCopyIp');
    if (!btn) return;

    const isBedrock = activeEdition === 'bedrock';
    const ipToCopy = isBedrock
        ? SERVER_CONFIG.host
        : `${SERVER_CONFIG.host}:${SERVER_CONFIG.ports.java}`;

    const copiado = await copyTextToClipboard(ipToCopy);

    if (!copiado) {
        showToast('Error al copiar', 'No se pudo copiar la IP del servidor.', true);
        return;
    }

    setCopiedButtonState(btn, 'IP Copiada', 2000);
    spawnPixelBurst(btn, 'prismarine');
    if (isBedrock) {
        showToast('IP Bedrock copiada', `${SERVER_CONFIG.host} · Puerto ${SERVER_CONFIG.ports.bedrock}`);
    } else {
        showToast('IP Java copiada', ipToCopy);
    }
}

async function copiarPuertoBedrock() {
    const btnPort = document.getElementById('btnCopyPort');
    const portValueEl = document.getElementById('bedrockPortValue');
    if (!btnPort || !portValueEl) return;

    const port = SERVER_CONFIG.ports.bedrock;
    const copiado = await copyTextToClipboard(port);

    if (!copiado) {
        showToast('Error al copiar', 'No se pudo copiar el puerto de Bedrock.', true);
        return;
    }

    if (btnPort._portTimer) {
        clearTimeout(btnPort._portTimer);
    }

    btnPort.classList.add('is-copied');
    portValueEl.textContent = 'Copiado';
    spawnPixelBurst(btnPort, 'amber');
    showToast('Puerto Bedrock copiado', port);

    btnPort._portTimer = setTimeout(() => {
        portValueEl.textContent = port;
        btnPort.classList.remove('is-copied');
        btnPort._portTimer = null;
    }, 2000);
}

const btnEditionJava = document.getElementById('btnEditionJava');
const btnEditionBedrock = document.getElementById('btnEditionBedrock');
const btnCopyIp = document.getElementById('btnCopyIp');
const btnCopyPort = document.getElementById('btnCopyPort');

if (btnEditionJava) {
    btnEditionJava.addEventListener('click', () => setServerEdition('java'));
}
if (btnEditionBedrock) {
    btnEditionBedrock.addEventListener('click', () => setServerEdition('bedrock'));
}
if (btnCopyIp) {
    btnCopyIp.addEventListener('click', copiarIP);
}
if (btnCopyPort) {
    btnCopyPort.addEventListener('click', copiarPuertoBedrock);
}
window.copiarIP = copiarIP;

// --- 8. MOTOR DE PROFUNDIDAD Y MOVIMIENTO MINECRAFT ---
function initMinecraftParticles() {
    const canvas = document.getElementById('mcParticles');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const darkColors = ['#E89B3C', '#F2B968', '#2AB8A6', '#39B874'];
    const lightColors = ['#C97824', '#2E8A57', '#187269', '#8C7B65'];
    let activeColors = document.body.classList.contains('light-mode') ? lightColors : darkColors;

    updateParticlePalette = () => {
        activeColors = document.body.classList.contains('light-mode') ? lightColors : darkColors;
        particles.forEach((p, idx) => {
            p.color = activeColors[idx % activeColors.length];
        });
    };

    const depthLayers = [0.3, 0.6, 1.0];
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let pointerX = 0;
    let pointerY = 0;
    let rafId = null;

    function createParticles() {
        const count = width < 640 ? 22 : 42;
        particles = Array.from({ length: count }, (_, i) => {
            const depth = depthLayers[i % depthLayers.length];
            const size = depth === 0.3 ? 2 : depth === 0.6 ? 3 : (i % 2 === 0 ? 4 : 5);
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                size,
                depth,
                speedY: (0.14 + Math.random() * 0.24) * (0.45 + depth * 0.65),
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.008 + Math.random() * 0.012,
                alpha: 0.16 + depth * 0.34,
                color: activeColors[i % activeColors.length]
            };
        });
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createParticles();
    }

    function drawFrame(animate) {
        ctx.clearRect(0, 0, width, height);
        const scrollOffset = window.scrollY || 0;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (animate) {
                p.y -= p.speedY;
                p.swayPhase += p.swaySpeed;
                p.x += Math.sin(p.swayPhase) * 0.18 * p.depth;

                if (p.y < -12) {
                    p.y = height + 12;
                    p.x = Math.random() * width;
                }
                if (p.x < -12) p.x = width + 12;
                if (p.x > width + 12) p.x = -12;
            }

            const parallaxX = pointerX * 16 * p.depth;
            const parallaxY = -(scrollOffset * 0.06 * p.depth) % height;
            let drawY = (p.y + parallaxY) % (height + 24);
            if (drawY < -12) drawY += height + 24;

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x + parallaxX), Math.round(drawY), p.size, p.size);
        }
        ctx.globalAlpha = 1;
    }

    function loop() {
        if (document.visibilityState === 'hidden' || prefersReducedMotion()) {
            rafId = null;
            return;
        }
        drawFrame(true);
        rafId = requestAnimationFrame(loop);
    }

    function startOrStop() {
        if (prefersReducedMotion()) {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
            drawFrame(false);
            return;
        }
        if (document.visibilityState === 'visible' && !rafId) {
            rafId = requestAnimationFrame(loop);
        }
    }

    if (finePointerQuery.matches) {
        window.addEventListener('pointermove', (e) => {
            pointerX = (e.clientX / width - 0.5) * 2;
            pointerY = (e.clientY / height - 0.5) * 2;
        }, { passive: true });
    }

    window.addEventListener('resize', () => {
        resize();
        if (prefersReducedMotion()) drawFrame(false);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else {
            startOrStop();
        }
    });

    if (motionQuery.addEventListener) {
        motionQuery.addEventListener('change', startOrStop);
    }

    resize();
    startOrStop();
}

function initVoxelParallax() {
    const voxels = Array.from(document.querySelectorAll('.mc-voxel'));
    if (voxels.length === 0 || prefersReducedMotion()) return;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let currentScrollY = window.scrollY || 0;
    let rafId = null;

    function update() {
        const targetScrollY = window.scrollY || 0;
        currentMouseX += (targetMouseX - currentMouseX) * 0.08;
        currentMouseY += (targetMouseY - currentMouseY) * 0.08;
        currentScrollY += (targetScrollY - currentScrollY) * 0.12;

        voxels.forEach((voxel) => {
            const depth = parseFloat(voxel.dataset.depth || '0.4');
            const tx = currentMouseX * 26 * depth;
            const ty = currentMouseY * 18 * depth - currentScrollY * 0.085 * depth;
            voxel.style.setProperty('--tx', `${tx.toFixed(2)}px`);
            voxel.style.setProperty('--ty', `${ty.toFixed(2)}px`);
        });

        const settled =
            Math.abs(targetMouseX - currentMouseX) < 0.002 &&
            Math.abs(targetMouseY - currentMouseY) < 0.002 &&
            Math.abs(targetScrollY - currentScrollY) < 0.15;

        if (!settled && document.visibilityState === 'visible' && !prefersReducedMotion()) {
            rafId = requestAnimationFrame(update);
        } else {
            rafId = null;
        }
    }

    function schedule() {
        if (!rafId && document.visibilityState === 'visible' && !prefersReducedMotion()) {
            rafId = requestAnimationFrame(update);
        }
    }

    if (finePointerQuery.matches) {
        window.addEventListener('pointermove', (e) => {
            targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
            schedule();
        }, { passive: true });
    }

    window.addEventListener('scroll', schedule, { passive: true });
}

function initBannerTilt() {
    const banner = document.getElementById('serverBanner');
    if (!banner || !finePointerQuery.matches || prefersReducedMotion()) return;

    banner.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion()) return;
        const rect = banner.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;

        const tiltY = (relX - 0.5) * 4.4;
        const tiltX = (0.5 - relY) * 4.0;

        banner.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
        banner.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
        banner.style.setProperty('--glare-x', `${(relX * 100).toFixed(1)}%`);
        banner.style.setProperty('--glare-y', `${(relY * 100).toFixed(1)}%`);
    });

    banner.addEventListener('pointerleave', () => {
        banner.style.setProperty('--tilt-x', '0deg');
        banner.style.setProperty('--tilt-y', '0deg');
    });
}

function initCardReveal() {
    const cards = Array.from(document.querySelectorAll('.reveal-card'));
    if (cards.length === 0) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        cards.forEach((card) => card.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const index = cards.indexOf(entry.target);
            const delay = Math.min(index * 55, 220);
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);

            setTimeout(() => {
                entry.target.style.transitionDelay = '0ms';
            }, delay + 500);
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    cards.forEach((card) => observer.observe(card));
}

initMinecraftParticles();
initVoxelParallax();
initBannerTilt();
initCardReveal();
