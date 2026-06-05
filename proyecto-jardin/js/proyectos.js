// proyectos.js 

let proyectosDelUsuario = [];
let proyectoActual = null;

function mostrarModalProyecto(callback) {
    let modal = document.getElementById('modal-proyecto');
    if (modal) {
        modal.remove();
    }
    
    modal = document.createElement('div');
    modal.id = 'modal-proyecto';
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
    modal.style.minWidth = '260px';
    modal.style.background = 'white';
    
    let label = document.createElement('label');
    label.innerText = 'Nombre del proyecto:';
    label.style.display = 'block';
    label.style.marginBottom = '8px';
    label.style.color = 'black';
    
    let input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'ej: Mi jardin';
    input.id = 'input-nombre-proyecto';
    input.style.width = '100%';
    input.style.padding = '8px';
    input.style.marginBottom = '15px';
    input.style.border = '1px solid #ccc';
    input.style.borderRadius = '4px';
    input.style.backgroundColor = 'white';
    input.style.color = 'black';
    
    let btnOk = document.createElement('button');
    btnOk.innerText = 'Aceptar';
    btnOk.style.marginRight = '10px';
    btnOk.style.padding = '6px 12px';
    btnOk.style.backgroundColor = '#2e7d32';
    btnOk.style.color = 'white';
    btnOk.style.border = 'none';
    btnOk.style.borderRadius = '4px';
    btnOk.style.cursor = 'pointer';
    
    let btnCancel = document.createElement('button');
    btnCancel.innerText = 'Cancelar';
    btnCancel.style.padding = '6px 12px';
    btnCancel.style.backgroundColor = '#757575';
    btnCancel.style.color = 'white';
    btnCancel.style.border = 'none';
    btnCancel.style.borderRadius = '4px';
    btnCancel.style.cursor = 'pointer';
    
    modal.appendChild(label);
    modal.appendChild(input);
    modal.appendChild(btnOk);
    modal.appendChild(btnCancel);
    document.body.appendChild(modal);
    
    // Forzar foco al input
    setTimeout(function() {
        document.getElementById('input-nombre-proyecto').focus();
    }, 100);
    
    btnOk.onclick = function() {
        let nombre = document.getElementById('input-nombre-proyecto').value.trim();
        modal.remove();
        if (nombre) {
            callback(nombre);
        }
    };
    
    btnCancel.onclick = function() {
        modal.remove();
        callback(null);
    };
}

function guardarProyectosEnLocal() {
    let clave = 'proyectos_' + usuarioActual.name;
    localStorage.setItem(clave, JSON.stringify(proyectosDelUsuario));
}

function cargarProyectosDelUsuario() {
    if (!usuarioActual) return;
    let clave = 'proyectos_' + usuarioActual.name;
    let data = localStorage.getItem(clave);
    if (data) {
        proyectosDelUsuario = JSON.parse(data);
    } else {
        proyectosDelUsuario = [];
    }
    mostrarListaProyectos();
}

function mostrarListaProyectos() {
    let contenedor = document.getElementById('lista-proyectos');
    if (!contenedor) return;
    contenedor.innerHTML = '';
    if (proyectosDelUsuario.length === 0) {
        contenedor.innerHTML = '<p style="text-align:center; margin-top:50px;">No hay proyectos. Crea uno nuevo con el boton +</p>';
        return;
    }
    for (let i = 0; i < proyectosDelUsuario.length; i++) {
        let p = proyectosDelUsuario[i];
        let tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta-proyecto';
        tarjeta.innerHTML = '<h4>' + p.nombre + '</h4><p>' + (p.fecha || 'sin fecha') + '</p><button class="btn-eliminar-proyecto" data-id="' + p.id + '">Eliminar</button>';
        tarjeta.onclick = function(e) {
            if (e.target.classList.contains('btn-eliminar-proyecto')) return;
            abrirProyecto(p.id);
        };
        let btnEliminar = tarjeta.querySelector('.btn-eliminar-proyecto');
        btnEliminar.onclick = function(e) {
            e.stopPropagation();
            eliminarProyecto(p.id);
        };
        contenedor.appendChild(tarjeta);
    }
}

function crearNuevoProyecto() {
    mostrarModalProyecto(function(nombre) {
        if (!nombre) return;
        let nuevoId = Date.now();
        let nuevoProyecto = {
            id: nuevoId,
            nombre: nombre,
            fecha: new Date().toLocaleDateString(),
            elementos: []
        };
        proyectosDelUsuario.push(nuevoProyecto);
        guardarProyectosEnLocal();
        mostrarListaProyectos();
    });
}

function eliminarProyecto(id) {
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
    modal.style.minWidth = '260px';
    modal.style.textAlign = 'center';
    modal.style.background = 'white';
    modal.innerHTML = '<p style="margin-bottom:15px; color:black;">Eliminar este proyecto permanentemente?</p><button id="confirm-si" style="margin-right:10px; padding:6px 12px; background:#d32f2f; color:white; border:none; border-radius:4px; cursor:pointer;">Si</button><button id="confirm-no" style="padding:6px 12px; background:#757575; color:white; border:none; border-radius:4px; cursor:pointer;">No</button>';
    document.body.appendChild(modal);
    
    document.getElementById('confirm-si').onclick = function() {
        proyectosDelUsuario = proyectosDelUsuario.filter(function(p) { return p.id !== id; });
        guardarProyectosEnLocal();
        mostrarListaProyectos();
        if (proyectoActual && proyectoActual.id === id) {
            cerrarEditor();
        }
        modal.remove();
    };
    document.getElementById('confirm-no').onclick = function() {
        modal.remove();
    };
}

function abrirProyecto(id) {
    let proyecto = null;
    for (let i = 0; i < proyectosDelUsuario.length; i++) {
        if (proyectosDelUsuario[i].id === id) {
            proyecto = proyectosDelUsuario[i];
            break;
        }
    }
    if (!proyecto) return;
    proyectoActual = proyecto;
    document.getElementById('pantalla-proyectos').style.display = 'none';
    document.getElementById('pantalla-editor').style.display = 'flex';
    document.getElementById('nombre-proyecto-actual').innerText = proyecto.nombre;
    if (typeof cargarEditorConProyecto === 'function') {
        cargarEditorConProyecto(proyecto);
    }
}

function guardarProyectoActual() {
    if (!proyectoActual) return;
    if (typeof obtenerElementosDelEditor === 'function') {
        proyectoActual.elementos = obtenerElementosDelEditor();
    }
    guardarProyectosEnLocal();
    let msg = document.createElement('div');
    msg.innerText = 'Proyecto guardado';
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
    setTimeout(function() { msg.remove(); }, 1500);
}

function cerrarEditor() {
    proyectoActual = null;
    document.getElementById('pantalla-editor').style.display = 'none';
    document.getElementById('pantalla-proyectos').style.display = 'flex';
    cargarProyectosDelUsuario();
}

// Función para crear botón de perfil
function crearBotonPerfil() {
    let btnExistente = document.getElementById('btn-perfil-flotante');
    if (btnExistente) {
        btnExistente.remove();
    }
    
    let btnPerfil = document.createElement('div');
    btnPerfil.id = 'btn-perfil-flotante';
    btnPerfil.className = 'btn-perfil';
    btnPerfil.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.33-.02-.64-.06-.94l2.02-1.58c.18-.14.23-.38.12-.56l-1.89-3.28c-.12-.19-.36-.26-.56-.18l-2.38.96c-.5-.38-1.06-.68-1.66-.88L14.45 3.5c-.04-.2-.2-.34-.4-.34h-3.78c-.2 0-.36.14-.4.34l-.3 2.52c-.6.2-1.16.5-1.66.88l-2.38-.96c-.2-.08-.44-.01-.56.18l-1.89 3.28c-.12.19-.07.42.12.56l2.02 1.58c-.04.3-.06.61-.06.94 0 .33.02.64.06.94l-2.02 1.58c-.18.14-.23.38-.12.56l1.89 3.28c.12.19.36.26.56.18l2.38-.96c.5.38 1.06.68 1.66.88l.3 2.52c.04.2.2.34.4.34h3.78c.2 0 .36-.14.4-.34l.3-2.52c.6-.2 1.16-.5 1.66-.88l2.38.96c.2.08.44.01.56-.18l1.89-3.28c.12-.19.07-.42-.12-.56l-2.02-1.58zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>';
    btnPerfil.title = 'Editar perfil';
    btnPerfil.onclick = function() {
        if (typeof mostrarModalEditarPerfil === 'function') {
            mostrarModalEditarPerfil();
        }
    };
    document.body.appendChild(btnPerfil);
}

document.addEventListener('DOMContentLoaded', function() {
    let btnNuevo = document.getElementById('btn-nuevo-proyecto');
    if (btnNuevo) {
        btnNuevo.onclick = function() {
            crearNuevoProyecto();
        };
    }
    
    let btnCerrarEditor = document.getElementById('btn-cerrar-editor');
    if (btnCerrarEditor) {
        btnCerrarEditor.onclick = function() {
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
            modal.style.minWidth = '260px';
            modal.style.textAlign = 'center';
            modal.style.background = 'white';
            modal.innerHTML = '<p style="margin-bottom:15px; color:black;">Guardar antes de salir?</p><button id="modal-guardar" style="margin-right:10px; padding:6px 12px; background:#2e7d32; color:white; border:none; border-radius:4px; cursor:pointer;">Guardar y salir</button><button id="modal-salir" style="margin-right:10px; padding:6px 12px; background:#757575; color:white; border:none; border-radius:4px; cursor:pointer;">Salir sin guardar</button><button id="modal-cancelar" style="padding:6px 12px; background:#d32f2f; color:white; border:none; border-radius:4px; cursor:pointer;">Cancelar</button>';
            document.body.appendChild(modal);
            
            document.getElementById('modal-guardar').onclick = function() {
                guardarProyectoActual();
                cerrarEditor();
                modal.remove();
            };
            document.getElementById('modal-salir').onclick = function() {
                cerrarEditor();
                modal.remove();
            };
            document.getElementById('modal-cancelar').onclick = function() {
                modal.remove();
            };
        };
    }
    
    let btnGuardar = document.getElementById('btn-guardar-proyecto');
    if (btnGuardar) {
        btnGuardar.onclick = function() {
            guardarProyectoActual();
        };
    }
    
    let btnCerrarSesion = document.getElementById('btn-cerrar-sesion-proyectos');
    if (btnCerrarSesion) {
        btnCerrarSesion.onclick = function() {
            cerrarSesion();
            location.reload();
        };
    }
    
    // Crear botón de perfil cuando se carga la página de proyectos
    if (document.getElementById('pantalla-proyectos').style.display === 'flex' || 
        document.getElementById('pantalla-proyectos').style.display === '') {
        crearBotonPerfil();
    }
    
    // Observador para detectar cuando se muestra la pantalla de proyectos
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.attributeName === 'style') {
                let pantallaProyectos = document.getElementById('pantalla-proyectos');
                if (pantallaProyectos && pantallaProyectos.style.display === 'flex') {
                    crearBotonPerfil();
                }
            }
        });
    });
    
    let pantallaProyectos = document.getElementById('pantalla-proyectos');
    if (pantallaProyectos) {
        observer.observe(pantallaProyectos, { attributes: true });
    }
});