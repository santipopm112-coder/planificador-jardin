// auth.js 

let usuarioActual = null;
let usuarioRecuperando = null;
let codigoRecuperacion = null;

function guardarUsuarios(usuarios) {
    localStorage.setItem('usuarios_jardin', JSON.stringify(usuarios));
}

function cargarUsuarios() {
    let data = localStorage.getItem('usuarios_jardin');
    if (data) {
        return JSON.parse(data);
    }
    let usuarios = [
        { nombre: 'Admin', apellido: '', correo: 'admin', name: 'admin', pass: '1234', esAdmin: true }
    ];
    guardarUsuarios(usuarios);
    return usuarios;
}

function registrarUsuario(nombre, apellido, correo, name, pass) {
    let usuarios = cargarUsuarios();
    let existe = usuarios.find(u => u.name === name || u.correo === correo);
    if (existe) {
        alert('Ese nombre de usuario o correo ya existe');
        return false;
    }
    if (pass.length < 8) {
        alert('La contraseña debe tener al menos 8 caracteres');
        return false;
    }
    let nuevo = { nombre, apellido, correo, name, pass, esAdmin: false };
    usuarios.push(nuevo);
    guardarUsuarios(usuarios);
    alert('Registro exitoso. Ahora inicia sesión');
    return true;
}

function iniciarSesion(usuario, pass) {
    let usuarios = cargarUsuarios();
    let encontrado = usuarios.find(u => (u.name === usuario || u.correo === usuario) && u.pass === pass);
    if (encontrado) {
        usuarioActual = encontrado;
        localStorage.setItem('usuario_actual_jardin', JSON.stringify(usuarioActual));
        return true;
    }
    alert('Usuario o contraseña incorrectos');
    return false;
}

function cerrarSesion() {
    usuarioActual = null;
    usuarioRecuperando = null;
    codigoRecuperacion = null;
    localStorage.removeItem('usuario_actual_jardin');
}

function cargarSesionActual() {
    let data = localStorage.getItem('usuario_actual_jardin');
    if (data) {
        usuarioActual = JSON.parse(data);
        return true;
    }
    return false;
}

function generarCodigo() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function buscarUsuarioPorIdentificador(identificador) {
    let usuarios = cargarUsuarios();
    let usuario = usuarios.find(u => u.name === identificador || u.correo === identificador);
    return usuario || null;
}

function enviarCodigoRecuperacion(identificador) {
    let usuario = buscarUsuarioPorIdentificador(identificador);
    
    if (!usuario) {
        alert('No existe un usuario con ese nombre o correo');
        return false;
    }
    
    usuarioRecuperando = usuario;
    codigoRecuperacion = generarCodigo();
    
    let modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '50%';
    modal.style.left = '50%';
    modal.style.transform = 'translate(-50%, -50%)';
    modal.style.backgroundColor = 'white';
    modal.style.border = '1px solid #aaa';
    modal.style.borderRadius = '12px';
    modal.style.padding = '25px';
    modal.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
    modal.style.zIndex = '10002';
    modal.style.minWidth = '320px';
    modal.style.textAlign = 'center';
    modal.style.background = 'white';
    
    modal.innerHTML = `
        <h3 style="color: #2e7d32; margin-bottom: 15px;">Código de verificación</h3>
        <p style="margin-bottom: 10px; color: #333;">Usuario: <strong>${usuario.name}</strong></p>
        <p style="margin-bottom: 10px; color: #333;">Correo: <strong>${usuario.correo}</strong></p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 8px; font-family: monospace;">${codigoRecuperacion}</div>
        <p style="font-size: 12px; color: #666;">Guarda este código. Lo necesitarás para cambiar tu contraseña.</p>
        <button id="modal-cerrar" style="margin-top: 15px; background: #2e7d32; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;">Entendido</button>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('modal-cerrar').onclick = function() {
        modal.remove();
    };
    
    return true;
}

function cambiarPasswordConCodigo(codigoIngresado, nuevaPass, confirmPass) {
    if (!usuarioRecuperando) {
        alert('Primero debes solicitar un código de recuperación');
        return false;
    }
    
    if (codigoIngresado !== codigoRecuperacion) {
        alert('Código incorrecto');
        return false;
    }
    
    if (nuevaPass !== confirmPass) {
        alert('Las contraseñas no coinciden');
        return false;
    }
    
    if (nuevaPass.length < 8) {
        alert('La nueva contraseña debe tener al menos 8 caracteres');
        return false;
    }
    
    let usuarios = cargarUsuarios();
    let index = usuarios.findIndex(u => u.name === usuarioRecuperando.name);
    
    if (index === -1) {
        alert('Usuario no encontrado');
        return false;
    }
    
    usuarios[index].pass = nuevaPass;
    guardarUsuarios(usuarios);
    
    alert('Contraseña cambiada exitosamente. Ahora puedes iniciar sesión con tu nueva contraseña');
    
    usuarioRecuperando = null;
    codigoRecuperacion = null;
    
    return true;
}

function editarPerfil(nuevoNombre, nuevoApellido, nuevoCorreo, nuevaPass, oldPass) {
    let usuarios = cargarUsuarios();
    let index = usuarios.findIndex(u => u.name === usuarioActual.name);
    
    if (index === -1) {
        alert('Usuario no encontrado');
        return false;
    }
    
    let usuario = usuarios[index];
    
    if (nuevaPass && oldPass !== usuario.pass) {
        alert('Contraseña actual incorrecta');
        return false;
    }
    
    if (nuevoCorreo && nuevoCorreo !== usuario.correo) {
        let existeCorreo = usuarios.find(u => u.correo === nuevoCorreo && u.name !== usuario.name);
        if (existeCorreo) {
            alert('El correo ya está registrado por otro usuario');
            return false;
        }
    }
    
    if (nuevoNombre) usuario.nombre = nuevoNombre;
    if (nuevoApellido) usuario.apellido = nuevoApellido;
    if (nuevoCorreo) usuario.correo = nuevoCorreo;
    if (nuevaPass && nuevaPass.length >= 8) {
        usuario.pass = nuevaPass;
    } else if (nuevaPass && nuevaPass.length < 8) {
        alert('La nueva contraseña debe tener al menos 8 caracteres');
        return false;
    }
    
    guardarUsuarios(usuarios);
    usuarioActual = usuario;
    localStorage.setItem('usuario_actual_jardin', JSON.stringify(usuarioActual));
    alert('Perfil actualizado correctamente');
    return true;
}

function mostrarModalEditarPerfil() {
    if (!usuarioActual) return;
    
    let modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '50%';
    modal.style.left = '50%';
    modal.style.transform = 'translate(-50%, -50%)';
    modal.style.backgroundColor = 'white';
    modal.style.border = '1px solid #aaa';
    modal.style.borderRadius = '12px';
    modal.style.padding = '25px';
    modal.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
    modal.style.zIndex = '10002';
    modal.style.minWidth = '320px';
    modal.style.maxWidth = '400px';
    modal.style.maxHeight = '80vh';
    modal.style.overflow = 'auto';
    modal.style.background = 'white';
    
    modal.innerHTML = `
        <h3 style="margin-bottom: 15px; text-align: center; color: #2e7d32;">Editar Perfil</h3>
        <label style="display:block; margin-top:10px; color:#333;">Nombre:</label>
        <input type="text" id="edit-nombre" value="${usuarioActual.nombre || ''}" placeholder="Nombre" style="width:100%; padding:8px; margin:5px 0; border:1px solid #ccc; border-radius:6px;">
        <label style="display:block; margin-top:10px; color:#333;">Apellido:</label>
        <input type="text" id="edit-apellido" value="${usuarioActual.apellido || ''}" placeholder="Apellido" style="width:100%; padding:8px; margin:5px 0; border:1px solid #ccc; border-radius:6px;">
        <label style="display:block; margin-top:10px; color:#333;">Correo:</label>
        <input type="email" id="edit-correo" value="${usuarioActual.correo || ''}" placeholder="Correo" style="width:100%; padding:8px; margin:5px 0; border:1px solid #ccc; border-radius:6px;">
        <label style="display:block; margin-top:10px; color:#333;">Nueva Contraseña (opcional):</label>
        <input type="password" id="edit-nueva-pass" placeholder="Nueva contraseña" style="width:100%; padding:8px; margin:5px 0; border:1px solid #ccc; border-radius:6px;">
        <label style="display:block; margin-top:10px; color:#333;">Contraseña actual (si cambias contraseña):</label>
        <input type="password" id="edit-old-pass" placeholder="Contraseña actual" style="width:100%; padding:8px; margin:5px 0; border:1px solid #ccc; border-radius:6px;">
        <div style="display:flex; gap:10px; margin-top:20px;">
            <button id="edit-guardar" style="flex:1; background:#2e7d32; color:white; padding:10px; border:none; border-radius:6px; cursor:pointer;">Guardar</button>
            <button id="edit-cancelar" style="flex:1; background:#757575; color:white; padding:10px; border:none; border-radius:6px; cursor:pointer;">Cancelar</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('edit-guardar').onclick = function() {
        let nuevoNombre = document.getElementById('edit-nombre').value.trim();
        let nuevoApellido = document.getElementById('edit-apellido').value.trim();
        let nuevoCorreo = document.getElementById('edit-correo').value.trim();
        let nuevaPass = document.getElementById('edit-nueva-pass').value;
        let oldPass = document.getElementById('edit-old-pass').value;
        
        if (editarPerfil(nuevoNombre, nuevoApellido, nuevoCorreo, nuevaPass, oldPass)) {
            modal.remove();
        }
    };
    
    document.getElementById('edit-cancelar').onclick = function() {
        modal.remove();
    };
}

document.addEventListener('DOMContentLoaded', function() {
    const pantallaLogin = document.getElementById('pantalla-login');
    const pantallaRegistro = document.getElementById('pantalla-registro');
    const pantallaRecuperar = document.getElementById('pantalla-recuperar');
    const pantallaProyectos = document.getElementById('pantalla-proyectos');
    
    document.getElementById('btn-login').onclick = function() {
        let usuario = document.getElementById('login-usuario').value;
        let pass = document.getElementById('login-pass').value;
        if (iniciarSesion(usuario, pass)) {
            pantallaLogin.style.display = 'none';
            if (typeof cargarProyectosDelUsuario === 'function') {
                cargarProyectosDelUsuario();
            }
            pantallaProyectos.style.display = 'flex';
        }
    };
    
    document.getElementById('btn-ir-registro').onclick = function() {
        pantallaLogin.style.display = 'none';
        pantallaRegistro.style.display = 'flex';
    };
    
    document.getElementById('btn-olvide').onclick = function() {
        pantallaLogin.style.display = 'none';
        
        let modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.top = '50%';
        modal.style.left = '50%';
        modal.style.transform = 'translate(-50%, -50%)';
        modal.style.backgroundColor = 'white';
        modal.style.border = '1px solid #aaa';
        modal.style.borderRadius = '12px';
        modal.style.padding = '25px';
        modal.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
        modal.style.zIndex = '10002';
        modal.style.minWidth = '320px';
        modal.style.background = 'white';
        
        modal.innerHTML = `
            <h3 style="margin-bottom: 15px; text-align: center; color: #2e7d32;">Recuperar contraseña</h3>
            <label style="display:block; margin-bottom: 5px; color:#333;">Usuario o correo electrónico:</label>
            <input type="text" id="recuperar-identificador" placeholder="Ej: juan123 o juan@correo.com" style="width:100%; padding:8px; margin-bottom: 20px; border:1px solid #ccc; border-radius:6px;">
            <div style="display:flex; gap:10px;">
                <button id="recuperar-enviar" style="flex:1; background:#2e7d32; color:white; padding:10px; border:none; border-radius:6px; cursor:pointer;">Enviar código</button>
                <button id="recuperar-cancelar" style="flex:1; background:#757575; color:white; padding:10px; border:none; border-radius:6px; cursor:pointer;">Cancelar</button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById('recuperar-enviar').onclick = function() {
            let identificador = document.getElementById('recuperar-identificador').value.trim();
            if (!identificador) {
                alert('Ingresa tu usuario o correo');
                return;
            }
            
            if (enviarCodigoRecuperacion(identificador)) {
                modal.remove();
                pantallaRecuperar.style.display = 'flex';
                document.getElementById('codigo-mostrado').innerHTML = '';
                document.getElementById('codigo-ingresado').value = '';
                document.getElementById('nueva-pass').value = '';
                document.getElementById('confirm-nueva-pass').value = '';
            }
        };
        
        document.getElementById('recuperar-cancelar').onclick = function() {
            modal.remove();
            pantallaLogin.style.display = 'flex';
        };
    };
    
    document.getElementById('btn-registrar').onclick = function() {
        let nombre = document.getElementById('reg-nombre').value;
        let apellido = document.getElementById('reg-apellido').value;
        let correo = document.getElementById('reg-correo').value;
        let name = document.getElementById('reg-name').value;
        let pass = document.getElementById('reg-pass').value;
        let confirm = document.getElementById('reg-confirm').value;
        if (pass !== confirm) {
            alert('Las contraseñas no coinciden');
            return;
        }
        if (registrarUsuario(nombre, apellido, correo, name, pass)) {
            pantallaRegistro.style.display = 'none';
            pantallaLogin.style.display = 'flex';
        }
    };
    
    document.getElementById('btn-volver-login').onclick = function() {
        pantallaRegistro.style.display = 'none';
        pantallaLogin.style.display = 'flex';
    };
    
    document.getElementById('btn-cambiar-pass').onclick = function() {
        let codigoIngresado = document.getElementById('codigo-ingresado').value;
        let nuevaPass = document.getElementById('nueva-pass').value;
        let confirmPass = document.getElementById('confirm-nueva-pass').value;
        
        if (cambiarPasswordConCodigo(codigoIngresado, nuevaPass, confirmPass)) {
            pantallaRecuperar.style.display = 'none';
            pantallaLogin.style.display = 'flex';
        }
    };
    
    document.getElementById('btn-volver-login2').onclick = function() {
        usuarioRecuperando = null;
        codigoRecuperacion = null;
        pantallaRecuperar.style.display = 'none';
        pantallaLogin.style.display = 'flex';
    };
    
    if (cargarSesionActual()) {
        pantallaLogin.style.display = 'none';
        if (typeof cargarProyectosDelUsuario === 'function') {
            cargarProyectosDelUsuario();
        }
        pantallaProyectos.style.display = 'flex';
    }
});