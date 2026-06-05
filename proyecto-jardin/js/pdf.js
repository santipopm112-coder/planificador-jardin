// pdf.js 

function obtenerLimitesElementos() {
    let contenedor = document.getElementById('cuadricula');
    let elementos = contenedor.querySelectorAll('.elemento-editor, .caja-texto-editor');
    
    if (elementos.length === 0) {
        return null;
    }
    
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;
    
    elementos.forEach(function(el) {
        let left = parseFloat(el.style.left);
        let top = parseFloat(el.style.top);
        
        // Obtener ancho y alto del elemento
        let ancho = el.offsetWidth;
        let alto = el.offsetHeight;
        
        // Para triángulos, el ancho es 60px (por los bordes)
        if (el.classList.contains('figura-triangulo')) {
            ancho = 60;
        }
        
        minX = Math.min(minX, left);
        minY = Math.min(minY, top);
        maxX = Math.max(maxX, left + ancho);
        maxY = Math.max(maxY, top + alto);
    });
    
    // Añadir un margen de 50px alrededor
    let margen = 50;
    minX = Math.max(0, minX - margen);
    minY = Math.max(0, minY - margen);
    maxX = maxX + margen;
    maxY = maxY + margen;
    
    return {
        minX: minX,
        minY: minY,
        maxX: maxX,
        maxY: maxY,
        ancho: maxX - minX,
        alto: maxY - minY
    };
}

async function exportarAPDF() {
    let cuadriculaElem = document.getElementById('cuadricula');
    
    if (!cuadriculaElem) {
        alert('No se encontró la cuadrícula');
        return;
    }
    
    // Obtener los límites del área que contiene elementos
    let limites = obtenerLimitesElementos();
    
    if (!limites) {
        alert('No hay elementos en el diseño para exportar');
        return;
    }
    
    // Guardar scroll original para restaurar después
    let contenedor = document.getElementById('cuadricula-container');
    let scrollLeftOriginal = contenedor ? contenedor.scrollLeft : 0;
    let scrollTopOriginal = contenedor ? contenedor.scrollTop : 0;
    
    // Mostrar mensaje de espera
    let btnExportar = document.getElementById('btn-exportar-pdf');
    let textoOriginal = btnExportar.innerHTML;
    btnExportar.innerHTML = '📄 Generando PDF...';
    btnExportar.disabled = true;
    
    try {
        // Crear un canvas temporal con el tamaño exacto del área a capturar
        // Usamos html2canvas en un elemento contenedor que solo tenga el área necesaria
        
        // Opción: Clonar la cuadrícula y recortarla
        let clonCuadricula = cuadriculaElem.cloneNode(true);
        
        // Ajustar la posición de los elementos clonados
        let elementosClonados = clonCuadricula.querySelectorAll('.elemento-editor, .caja-texto-editor');
        elementosClonados.forEach(function(el) {
            let left = parseFloat(el.style.left);
            let top = parseFloat(el.style.top);
            el.style.left = (left - limites.minX) + 'px';
            el.style.top = (top - limites.minY) + 'px';
        });
        
        // Crear un contenedor temporal
        let tempContainer = document.createElement('div');
        tempContainer.style.position = 'fixed';
        tempContainer.style.top = '-9999px';
        tempContainer.style.left = '-9999px';
        tempContainer.style.width = limites.ancho + 'px';
        tempContainer.style.height = limites.alto + 'px';
        tempContainer.style.backgroundColor = '#fafafa';
        tempContainer.style.overflow = 'hidden';
        
        // Aplicar el fondo de cuadrícula al contenedor temporal
        tempContainer.style.backgroundImage = `
            linear-gradient(#ccc 1px, transparent 1px),
            linear-gradient(90deg, #ccc 1px, transparent 1px)
        `;
        tempContainer.style.backgroundSize = '40px 40px';
        tempContainer.style.position = 'relative';
        
        // Ajustar la cuadrícula clonada
        clonCuadricula.style.width = limites.ancho + 'px';
        clonCuadricula.style.height = limites.alto + 'px';
        clonCuadricula.style.position = 'relative';
        
        tempContainer.appendChild(clonCuadricula);
        document.body.appendChild(tempContainer);
        
        // Capturar el área con elementos
        let canvas = await html2canvas(tempContainer, {
            scale: 2,
            backgroundColor: '#fafafa',
            logging: false,
            useCORS: true
        });
        
        // Eliminar el contenedor temporal
        document.body.removeChild(tempContainer);
        
        let imgData = canvas.toDataURL('image/png');
        let { jsPDF } = window.jspdf;
        
        // Calcular dimensiones del PDF
        let imgAncho = canvas.width;
        let imgAlto = canvas.height;
        
        // Usar orientación según la imagen
        let orientation = imgAncho > imgAlto ? 'landscape' : 'portrait';
        let pdf = new jsPDF({
            orientation: orientation,
            unit: 'mm'
        });
        
        let pdfAncho = pdf.internal.pageSize.getWidth();
        let pdfAlto = pdf.internal.pageSize.getHeight();
        
        // Calcular escala para que la imagen quepa en la página
        let escalaAncho = pdfAncho / imgAncho;
        let escalaAlto = pdfAlto / imgAlto;
        let escala = Math.min(escalaAncho, escalaAlto);
        
        let nuevoAncho = imgAncho * escala;
        let nuevoAlto = imgAlto * escala;
        let posX = (pdfAncho - nuevoAncho) / 2;
        let posY = (pdfAlto - nuevoAlto) / 2;
        
        pdf.addImage(imgData, 'PNG', posX, posY, nuevoAncho, nuevoAlto);
        
        // Guardar el PDF
        let nombreArchivo = 'jardin_' + (window.proyectoActual ? window.proyectoActual.nombre.replace(/[^a-z0-9]/gi, '_') : 'diseno') + '.pdf';
        pdf.save(nombreArchivo);
        
        // Mostrar mensaje de éxito con información del área capturada
        let msg = document.createElement('div');
        msg.innerHTML = '✓ PDF exportado correctamente<br><small>Área: ' + Math.round(limites.ancho) + ' x ' + Math.round(limites.alto) + ' px</small>';
        msg.style.position = 'fixed';
        msg.style.bottom = '20px';
        msg.style.left = '50%';
        msg.style.transform = 'translateX(-50%)';
        msg.style.backgroundColor = '#2e7d32';
        msg.style.color = 'white';
        msg.style.padding = '10px 20px';
        msg.style.borderRadius = '8px';
        msg.style.zIndex = '10000';
        msg.style.fontWeight = 'bold';
        msg.style.textAlign = 'center';
        msg.style.fontSize = '14px';
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 3000);
        
    } catch (error) {
        console.error('Error al exportar PDF:', error);
        alert('Error al generar el PDF. ' + error.message);
    } finally {
        btnExportar.innerHTML = textoOriginal;
        btnExportar.disabled = false;
        // Restaurar scroll original
        if (contenedor) {
            contenedor.scrollLeft = scrollLeftOriginal;
            contenedor.scrollTop = scrollTopOriginal;
        }
    }
}

// Función para previsualizar el área que se va a exportar (opcional)
function previsualizarAreaExportacion() {
    let limites = obtenerLimitesElementos();
    if (!limites) {
        alert('No hay elementos en el diseño');
        return;
    }
    
    // Crear un rectángulo temporal para mostrar el área
    let overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.left = limites.minX + 'px';
    overlay.style.top = limites.minY + 'px';
    overlay.style.width = limites.ancho + 'px';
    overlay.style.height = limites.alto + 'px';
    overlay.style.border = '2px dashed #ff9800';
    overlay.style.backgroundColor = 'rgba(255, 152, 0, 0.1)';
    overlay.style.pointerEvents = 'none';
    overlay.style.zIndex = '9999';
    overlay.id = 'export-preview';
    
    let cuadricula = document.getElementById('cuadricula');
    cuadricula.appendChild(overlay);
    
    setTimeout(() => {
        overlay.remove();
    }, 2000);
    
    console.log('Área a exportar:', limites);
}

// asignar evento al boton de exportar PDF
document.addEventListener('DOMContentLoaded', function() {
    let btnPDF = document.getElementById('btn-exportar-pdf');
    if (btnPDF) {
        btnPDF.onclick = function() {
            exportarAPDF();
        };
    }
    
    // Opcional: atajo de teclado Ctrl+Shift+P para previsualizar área
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.shiftKey && e.key === 'P') {
            e.preventDefault();
            if (typeof previsualizarAreaExportacion === 'function') {
                previsualizarAreaExportacion();
            }
        }
    });
});