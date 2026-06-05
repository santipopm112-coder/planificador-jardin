// editor.js

let elementoSeleccionado = null;
let colorActual = '#4CAF50';
let offsetX = 0, offsetY = 0;
let arrastrandoElemento = false;

function mostrarModalTexto(titulo, valorActual, callback) {
    let modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '50%';
    modal.style.left = '50%';
    modal.style.transform = 'translate(-50%, -50%)';
    modal.style.backgroundColor = 'white';
    modal.style.border = '1px solid #aaa';
    modal.style.borderRadius = '8px';
    modal.style.padding = '20px';
    modal.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    modal.style.zIndex = '10001';
    modal.style.minWidth = '300px';
    modal.style.background = 'white';
    
    let tituloElem = document.createElement('h4');
    tituloElem.innerText = titulo;
    tituloElem.style.marginBottom = '15px';
    tituloElem.style.textAlign = 'center';
    tituloElem.style.color = '#2e7d32';
    modal.appendChild(tituloElem);
    
    let input = document.createElement('input');
    input.type = 'text';
    input.value = valorActual;
    input.style.width = '100%';
    input.style.padding = '8px';
    input.style.marginBottom = '15px';
    input.style.border = '1px solid #ccc';
    input.style.borderRadius = '4px';
    input.style.fontSize = '14px';
    modal.appendChild(input);
    
    let btnOk = document.createElement('button');
    btnOk.innerText = 'Aceptar';
    btnOk.style.marginRight = '10px';
    btnOk.style.width = 'auto';
    btnOk.style.display = 'inline-block';
    btnOk.style.backgroundColor = '#2e7d32';
    
    let btnCancel = document.createElement('button');
    btnCancel.innerText = 'Cancelar';
    btnCancel.style.width = 'auto';
    btnCancel.style.display = 'inline-block';
    btnCancel.style.backgroundColor = '#757575';
    
    let divBotones = document.createElement('div');
    divBotones.style.display = 'flex';
    divBotones.style.gap = '10px';
    divBotones.style.marginTop = '10px';
    divBotones.appendChild(btnOk);
    divBotones.appendChild(btnCancel);
    modal.appendChild(divBotones);
    
    document.body.appendChild(modal);
    input.focus();
    input.select();
    
    btnOk.onclick = function() {
        let valor = input.value.trim();
        modal.remove();
        if (valor) {
            callback(valor);
        }
    };
    
    btnCancel.onclick = function() {
        modal.remove();
        callback(null);
    };
}

function obtenerCentroVisible() {
    let container = document.getElementById('cuadricula-container');
    let cuadricula = document.getElementById('cuadricula');
    
    if (!container || !cuadricula) return { x: 200, y: 200 };
    
    let scrollLeft = container.scrollLeft;
    let scrollTop = container.scrollTop;
    let anchoVisible = container.clientWidth;
    let altoVisible = container.clientHeight;
    
    let centroX = scrollLeft + (anchoVisible / 2);
    let centroY = scrollTop + (altoVisible / 2);
    
    return { x: centroX, y: centroY };
}

function crearFigura(tipo, left, top, color, texto) {
    let contenedor = document.getElementById('cuadricula');
    if (!contenedor) return null;
    
    let figura = document.createElement('div');
    figura.className = 'elemento-editor figura-' + tipo;
    figura.setAttribute('data-tipo', tipo);
    figura.style.position = 'absolute';
    figura.style.left = left + 'px';
    figura.style.top = top + 'px';
    figura.style.cursor = 'move';
    
    switch(tipo) {
        case 'cuadrado':
            figura.style.width = '60px';
            figura.style.height = '60px';
            figura.style.backgroundColor = color;
            break;
        case 'circulo':
            figura.style.width = '60px';
            figura.style.height = '60px';
            figura.style.borderRadius = '50%';
            figura.style.backgroundColor = color;
            break;
        case 'triangulo':
            figura.style.width = '0';
            figura.style.height = '0';
            figura.style.borderLeft = '30px solid transparent';
            figura.style.borderRight = '30px solid transparent';
            figura.style.borderBottom = '60px solid ' + color;
            figura.style.backgroundColor = 'transparent';
            break;
        case 'rectangulo':
            figura.style.width = '80px';
            figura.style.height = '50px';
            figura.style.backgroundColor = color;
            break;
    }
    
    let etiqueta = document.createElement('div');
    etiqueta.className = 'etiqueta-figura';
    etiqueta.innerText = texto || tipo.charAt(0).toUpperCase() + tipo.slice(1);
    figura.appendChild(etiqueta);
    
    figura.onmousedown = iniciarArrastre;
    figura.onclick = function(e) {
        e.stopPropagation();
        seleccionarEsteElemento(figura);
    };
    figura.ondblclick = function(e) {
        e.stopPropagation();
        let etiq = this.querySelector('.etiqueta-figura');
        let valorActual = etiq ? etiq.innerText : '';
        mostrarModalTexto('Editar nombre', valorActual, function(nuevoTexto) {
            if (nuevoTexto && etiq) {
                etiq.innerText = nuevoTexto;
            }
        });
    };
    
    contenedor.appendChild(figura);
    return figura;
}

function crearCajaTexto(left, top, texto) {
    let contenedor = document.getElementById('cuadricula');
    if (!contenedor) return null;
    
    let caja = document.createElement('div');
    caja.className = 'caja-texto-editor';
    caja.style.position = 'absolute';
    caja.style.left = left + 'px';
    caja.style.top = top + 'px';
    caja.style.cursor = 'move';
    caja.style.backgroundColor = 'white';
    caja.style.border = '1px solid #aaa';
    caja.style.padding = '4px 8px';
    caja.style.minWidth = '100px';
    caja.style.fontSize = '14px';
    caja.style.userSelect = 'none';
    
    let spanTexto = document.createElement('span');
    spanTexto.innerText = texto || 'Texto';
    caja.appendChild(spanTexto);
    
    caja.onmousedown = iniciarArrastre;
    caja.onclick = function(e) {
        e.stopPropagation();
        seleccionarEsteElemento(caja);
    };
    caja.ondblclick = function(e) {
        e.stopPropagation();
        let span = this.querySelector('span');
        let valorActual = span ? span.innerText : '';
        mostrarModalTexto('Editar texto', valorActual, function(nuevoTexto) {
            if (nuevoTexto && span) {
                span.innerText = nuevoTexto;
            }
        });
    };
    
    contenedor.appendChild(caja);
    return caja;
}

function seleccionarEsteElemento(elemento) {
    if (elementoSeleccionado) {
        elementoSeleccionado.classList.remove('seleccionado');
    }
    elementoSeleccionado = elemento;
    elementoSeleccionado.classList.add('seleccionado');
    
    if (elementoSeleccionado.classList.contains('caja-texto-editor')) {
        return;
    }
    
    let tipo = elementoSeleccionado.getAttribute('data-tipo');
    if (tipo && tipo !== 'texto') {
        let colorActualElemento = '';
        if (tipo === 'triangulo') {
            colorActualElemento = elementoSeleccionado.style.borderBottomColor;
        } else {
            colorActualElemento = elementoSeleccionado.style.backgroundColor;
        }
        
        let selectorColor = document.getElementById('selector-color');
        if (selectorColor && colorActualElemento && colorActualElemento !== 'transparent') {
            if (colorActualElemento.startsWith('rgb')) {
                let rgb = colorActualElemento.match(/\d+/g);
                if (rgb) {
                    let hex = '#' + ((1 << 24) + (parseInt(rgb[0]) << 16) + (parseInt(rgb[1]) << 8) + parseInt(rgb[2])).toString(16).slice(1);
                    selectorColor.value = hex;
                    colorActual = hex;
                }
            } else {
                selectorColor.value = colorActualElemento;
                colorActual = colorActualElemento;
            }
        }
    }
}

function eliminarElementoSeleccionado() {
    if (elementoSeleccionado) {
        elementoSeleccionado.remove();
        elementoSeleccionado = null;
    } else {
        let msg = document.createElement('div');
        msg.innerText = 'Selecciona un elemento primero (clic en la figura)';
        msg.style.position = 'fixed';
        msg.style.bottom = '20px';
        msg.style.left = '50%';
        msg.style.transform = 'translateX(-50%)';
        msg.style.backgroundColor = '#333';
        msg.style.color = 'white';
        msg.style.padding = '8px 16px';
        msg.style.borderRadius = '4px';
        msg.style.zIndex = '1000';
        document.body.appendChild(msg);
        setTimeout(function() { msg.remove(); }, 2000);
    }
}

function cambiarColorElemento(color) {
    if (!elementoSeleccionado) return;
    
    if (elementoSeleccionado.classList.contains('caja-texto-editor')) {
        return;
    }
    
    let tipo = elementoSeleccionado.getAttribute('data-tipo');
    
    if (tipo === 'cuadrado' || tipo === 'circulo' || tipo === 'rectangulo') {
        elementoSeleccionado.style.backgroundColor = color;
    }
    
    if (tipo === 'triangulo') {
        elementoSeleccionado.style.borderBottomColor = color;
    }
}

function iniciarArrastre(e) {
    let elemento = e.target;
    while (elemento && !elemento.classList.contains('elemento-editor') && !elemento.classList.contains('caja-texto-editor')) {
        elemento = elemento.parentElement;
    }
    if (!elemento) return;
    
    e.preventDefault();
    arrastrandoElemento = true;
    
    let rect = elemento.getBoundingClientRect();
    let containerRect = document.getElementById('cuadricula').getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    
    function mover(e2) {
        if (!arrastrandoElemento) return;
        let nuevoLeft = e2.clientX - offsetX - containerRect.left;
        let nuevoTop = e2.clientY - offsetY - containerRect.top;
        elemento.style.left = nuevoLeft + 'px';
        elemento.style.top = nuevoTop + 'px';
    }
    
    function soltar() {
        arrastrandoElemento = false;
        document.removeEventListener('mousemove', mover);
        document.removeEventListener('mouseup', soltar);
    }
    
    document.addEventListener('mousemove', mover);
    document.addEventListener('mouseup', soltar);
}

function cargarEditorConProyecto(proyecto) {
    let contenedor = document.getElementById('cuadricula');
    contenedor.innerHTML = '';
    if (!proyecto.elementos) return;
    
    for (let i = 0; i < proyecto.elementos.length; i++) {
        let item = proyecto.elementos[i];
        if (item.tipo === 'texto') {
            crearCajaTexto(item.left, item.top, item.texto);
        } else {
            crearFigura(item.tipo, item.left, item.top, item.color, item.texto);
        }
    }
}

function obtenerElementosDelEditor() {
    let elementos = [];
    let contenedor = document.getElementById('cuadricula');
    let hijos = contenedor.children;
    
    for (let i = 0; i < hijos.length; i++) {
        let el = hijos[i];
        let tipo = '';
        let left = 0, top = 0, color = '#4CAF50', texto = '';
        
        if (el.classList.contains('elemento-editor')) {
            tipo = el.getAttribute('data-tipo');
            left = parseInt(el.style.left);
            top = parseInt(el.style.top);
            
            if (tipo === 'triangulo') {
                color = el.style.borderBottomColor;
                if (color === 'transparent' || !color) color = '#4CAF50';
            } else {
                color = el.style.backgroundColor;
                if (color === 'transparent' || !color) color = '#4CAF50';
            }
            
            let etiqueta = el.querySelector('.etiqueta-figura');
            texto = etiqueta ? etiqueta.innerText : '';
            
            elementos.push({ tipo: tipo, left: left, top: top, color: color, texto: texto });
        }
        
        if (el.classList.contains('caja-texto-editor')) {
            tipo = 'texto';
            left = parseInt(el.style.left);
            top = parseInt(el.style.top);
            let span = el.querySelector('span');
            texto = span ? span.innerText : '';
            elementos.push({ tipo: tipo, left: left, top: top, texto: texto });
        }
    }
    return elementos;
}

let containerGrid = document.querySelector('.cuadricula-container');
let panActivo = false;
let panStartX = 0, panStartY = 0;
let panScrollLeft = 0, panScrollTop = 0;

if (containerGrid) {
    containerGrid.oncontextmenu = function(e) {
        e.preventDefault();
        return false;
    };
    
    containerGrid.addEventListener('mousedown', function(e) {
        if (e.button === 2) {
            panActivo = true;
            containerGrid.style.cursor = 'grabbing';
            panStartX = e.clientX;
            panStartY = e.clientY;
            panScrollLeft = containerGrid.scrollLeft;
            panScrollTop = containerGrid.scrollTop;
            e.preventDefault();
        }
    });
    
    window.addEventListener('mousemove', function(e) {
        if (panActivo) {
            let dx = e.clientX - panStartX;
            let dy = e.clientY - panStartY;
            containerGrid.scrollLeft = panScrollLeft - dx;
            containerGrid.scrollTop = panScrollTop - dy;
        }
    });
    
    window.addEventListener('mouseup', function() {
        if (panActivo) {
            panActivo = false;
            containerGrid.style.cursor = 'default';
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    let herramientas = document.querySelectorAll('.herramienta');
    
    herramientas.forEach(function(herramienta) {
        herramienta.onclick = function(e) {
            let tipo = this.getAttribute('data-tipo');
            if (!tipo) return;
            
            let centro = obtenerCentroVisible();
            
            if (tipo === 'texto') {
                mostrarModalTexto('Escribe el texto', '', function(texto) {
                    if (texto) {
                        crearCajaTexto(centro.x - 50, centro.y - 15, texto);
                    }
                });
            } else {
                crearFigura(tipo, centro.x - 30, centro.y - 30, colorActual, '');
            }
        };
    });
    
    let selectorColor = document.getElementById('selector-color');
    if (selectorColor) {
        selectorColor.onchange = function() {
            colorActual = this.value;
            if (elementoSeleccionado && !elementoSeleccionado.classList.contains('caja-texto-editor')) {
                cambiarColorElemento(colorActual);
            }
        };
    }
    
    let btnEliminar = document.getElementById('btn-eliminar-elemento');
    if (btnEliminar) {
        btnEliminar.onclick = function() {
            eliminarElementoSeleccionado();
        };
    }
});