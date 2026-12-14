/**
 * CogniCare AI — Frontend Logic (versión premium y dinámica)
 * Aplicación web de citas médicas con selección de horarios disponibles.
 * Requiere autenticación para generar citas.
 */

// En local usa el backend en localhost:3000; en producción apunta al backend de Render.
// Si cambias el nombre del servicio en Render, actualiza esta URL.
const API_BASE = window.COGNICARE_API_BASE || (
  ['localhost', '127.0.0.1', ''].includes(window.location.hostname)
    ? 'http://localhost:3000/api'
    : 'https://cognicare-leopsur-backend.onrender.com/api'
);

/* -------- Estado -------- */
let token = localStorage.getItem('cognicare_token') || null;
let currentUser = JSON.parse(localStorage.getItem('cognicare_user') || 'null');
let especialidadSeleccionada = null;
let medicoSeleccionado = null;
let fechaSeleccionada = null;
let horarioSeleccionado = null;
let medicosFiltrados = [];

/* -------- Elementos del DOM -------- */
const navbar = document.getElementById('navbar');
const btnLogin = document.getElementById('btn-login');
const btnRegistro = document.getElementById('btn-registro');
const btnLogout = document.getElementById('btn-logout');
const userName = document.getElementById('user-name');
const toast = document.getElementById('toast');

/* -------- Utilidades -------- */
function showToast(message, type = 'success') {
  // Si no existe el elemento toast (ej. en registro/login), usar el alert como respaldo
  if (!toast) {
    const respaldo = document.getElementById('alert-registro')
      || document.getElementById('alert-login')
      || document.getElementById('alert-cita');
    if (respaldo) {
      respaldo.textContent = message;
      respaldo.className = 'alert ' + (type === 'success' ? 'alert-success' : 'alert-error');
      respaldo.style.display = 'block';
      return;
    }
    return;
  }
  toast.textContent = message;
  toast.className = type === 'success' ? 'success' : 'error';
  toast.style.display = 'block';
  setTimeout(() => { toast.style.display = 'none'; }, 4000);
}

function setAuth(user, tok) {
  token = tok;
  currentUser = user;
  localStorage.setItem('cognicare_token', tok);
  localStorage.setItem('cognicare_user', JSON.stringify(user));
  updateUI();
}

function clearAuth() {
  token = null;
  currentUser = null;
  localStorage.removeItem('cognicare_token');
  localStorage.removeItem('cognicare_user');
  updateUI();
}

function requireAuth() {
  if (!token || !currentUser) {
    showToast('Debes iniciar sesión para agendar una cita', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 1200);
    return false;
  }
  return true;
}

async function api(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  } catch (networkErr) {
    // Error de red: backend caído o CORS
    throw new Error('No se puede conectar con el servidor. ¿Está el backend activo en el puerto 3000?');
  }
  if (res.status === 401) {
    clearAuth();
    if (window.location.pathname.endsWith('citas.html') || window.location.pathname.endsWith('cita-confirmada.html')) {
      showToast('Sesión expirada. Inicia sesión de nuevo.', 'error');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);
    }
    throw new Error('Sesión expirada');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error ${res.status} del servidor`);
  }
  return res.json();
}

/* -------- UI: Navbar con efecto scroll -------- */
function updateUI() {
  const isAuth = !!token;
  if (btnLogin) btnLogin.style.display = isAuth ? 'none' : 'inline-block';
  if (btnRegistro) btnRegistro.style.display = isAuth ? 'none' : 'inline-block';
  if (btnLogout) btnLogout.style.display = isAuth ? 'inline-block' : 'none';
  if (userName && currentUser) userName.textContent = currentUser.nombre_completo || currentUser.nombre || 'Paciente';

  if (btnLogout) {
    btnLogout.onclick = async (e) => {
      e.preventDefault();
      try {
        if (token) await api('/logout', { method: 'POST' });
      } catch (err) {
        // La sesión local se limpia igualmente aunque el servidor no responda.
      }
      clearAuth();
      window.location.href = 'index.html';
    };
  }
}

/* -------- Menú móvil -------- */
function initMobileMenu() {
  const toggle = document.getElementById('mobile-toggle');
  const menu = document.querySelector('.nav-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const abierto = menu.classList.toggle('active');
    toggle.setAttribute('aria-expanded', String(abierto));
    toggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  menu.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      menu.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    });
  });
}

window.addEventListener('scroll', () => {
  if (navbar) {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
});

/* -------- Animación al hacer clic en tarjetas -------- */
function animarClick(elemento) {
  elemento.style.transform = 'scale(0.95)';
  setTimeout(() => {
    elemento.style.transform = '';
  }, 150);
}

/* -------- Páginas de Auth -------- */
function initRegistro() {
  const form = document.getElementById('form-registro');
  const alert = document.getElementById('alert-registro');
  if (!form) return;

  form.onsubmit = async (e) => {
    e.preventDefault();
    alert.style.display = 'none';

    // Leer campos con form.elements
    const val = (name) => (form.elements[name] ? form.elements[name].value.trim() : '');

    const nombre_completo = val('nombre_completo');
    const correo = val('correo');
    const telefono = val('telefono');
    const fecha_nacimiento = val('fecha_nacimiento');
    const contrasena = form.elements['contrasena'] ? form.elements['contrasena'].value : '';

    // Validación: nombre, correo, contraseña y fecha de nacimiento obligatorios
    const faltantes = [];
    if (!nombre_completo) faltantes.push('Nombre completo');
    if (!correo) faltantes.push('Correo electrónico');
    if (!fecha_nacimiento) faltantes.push('Fecha de nacimiento');
    if (!contrasena) faltantes.push('Contraseña');

    if (faltantes.length > 0) {
      alert.textContent = 'Faltan campos obligatorios: ' + faltantes.join(', ');
      alert.style.display = 'block';
      return;
    }

    const payload = { nombre_completo, correo, telefono, fecha_nacimiento, contrasena };

    const btn = form.querySelector('button[type="submit"]');
    const textoOriginal = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Procesando...'; }

    try {
      await api('/registro', { method: 'POST', body: JSON.stringify(payload) });
      alert.className = 'alert alert-success';
      alert.textContent = 'Registro exitoso. Redirigiendo al inicio de sesión...';
      alert.style.display = 'block';
      setTimeout(() => { window.location.href = 'login.html'; }, 1500);
    } catch (err) {
      console.error('[Registro] Error:', err);
      alert.className = 'alert alert-error';
      alert.textContent = err.message || 'No se pudo conectar con el servidor.';
      alert.style.display = 'block';
      if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
    }
  };
}

function initLogin() {
  const form = document.getElementById('form-login');
  const alert = document.getElementById('alert-login');
  if (!form) return;

  form.onsubmit = async (e) => {
    e.preventDefault();
    alert.style.display = 'none';

    const correo = form.elements['correo'] ? form.elements['correo'].value.trim() : '';
    const contrasena = form.elements['contrasena'] ? form.elements['contrasena'].value : '';

    if (!correo || !contrasena) {
      alert.textContent = 'Introduce correo y contraseña';
      alert.style.display = 'block';
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const textoOriginal = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Entrando...'; }

    try {
      const data = await api('/login', {
        method: 'POST',
        body: JSON.stringify({ correo, contrasena }),
      });
      if (!data.token) {
        throw new Error('El servidor no devolvió un token de sesión');
      }
      setAuth(data.usuario, data.token);
      window.location.href = 'citas.html';
    } catch (err) {
      alert.className = 'alert alert-error';
      alert.textContent = err.message || 'No se pudo conectar con el servidor.';
      alert.style.display = 'block';
      if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
    }
  };
}

/* -------- Panel de Citas (requiere autenticación) -------- */
function initCitas() {
  // Verificar autenticación antes de permitir acceso
  if (!requireAuth()) {
    return;
  }

  const form = document.getElementById('form-cita');
  const alert = document.getElementById('alert-cita');
  if (!form) return;

  const hoy = new Date().toISOString().split('T')[0];
  const inputFecha = form['fecha-cita'];
  if (inputFecha) {
    inputFecha.min = hoy;
    inputFecha.value = hoy;
    fechaSeleccionada = hoy;
    if (medicoSeleccionado) {
      cargarHorarios(hoy, medicoSeleccionado.id);
    }
  }

  inputFecha.onchange = async (e) => {
    fechaSeleccionada = e.target.value;
    if (medicoSeleccionado) {
      await cargarHorarios(e.target.value, medicoSeleccionado.id);
    }
  };

  form.onsubmit = async (e) => {
    e.preventDefault();
    alert.style.display = 'none';

    if (!requireAuth()) return;

    if (!medicoSeleccionado) {
      alert.textContent = 'Selecciona un médico primero';
      alert.style.display = 'block';
      return;
    }
    if (!fechaSeleccionada) {
      alert.textContent = 'Selecciona una fecha';
      alert.style.display = 'block';
      return;
    }
    if (!horarioSeleccionado) {
      alert.textContent = 'Selecciona un horario disponible';
      alert.style.display = 'block';
      return;
    }

    const payload = {
      id_medico: medicoSeleccionado.id,
      fecha_cita: fechaSeleccionada,
      hora_cita: horarioSeleccionado,
      motivo: form.motivo.value,
    };

    try {
      await api('/citas', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Cita generada correctamente');

      const citaConfirmada = {
        medico: `Dr./Dra. ${medicoSeleccionado.nombre}`,
        especialidad: especialidadSeleccionada,
        fecha: fechaSeleccionada,
        hora: horarioSeleccionado,
        motivo: form.motivo.value || '—'
      };
      localStorage.setItem('cognicare_cita_confirmada', JSON.stringify(citaConfirmada));

      setTimeout(() => {
        window.location.href = 'cita-confirmada.html';
      }, 800);
    } catch (err) {
      alert.textContent = err.message;
      alert.style.display = 'block';
    }
  };

  cargarEspecialidades();
  cargarHistorial();
}

async function cargarEspecialidades() {
  const cont = document.getElementById('especialidades-list');
  if (!cont) return;
  cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem">Cargando especialidades...</div>';
  try {
    const datos = await api('/especialidades');
    cont.innerHTML = datos.map(e => `
      <article class="card especialidad-card" data-id="${e.id_especialidad}">
        <div class="tag tag-primary">${e.nombre}</div>
        <h3>${e.nombre}</h3>
        <p>${e.descripcion || 'Atención médica especializada'}</p>
      </article>
    `).join('');

    cont.querySelectorAll('.especialidad-card').forEach(card => {
      card.onclick = (e) => {
        e.stopPropagation();
        animarClick(card);
        cont.querySelectorAll('.especialidad-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        especialidadSeleccionada = parseInt(card.dataset.id);
        document.getElementById('medicos-seccion').style.display = 'block';
        cargarMedicos(especialidadSeleccionada);
        document.getElementById('medicos-seccion').scrollIntoView({ behavior: 'smooth' });
      };
    });
  } catch (err) {
    cont.innerHTML = '<p style="color:var(--danger);text-align:center;padding:2rem">Error cargando especialidades</p>';
  }
}

async function cargarMedicos(idEspecialidad) {
  const cont = document.getElementById('medicos-list');
  if (!cont) return;
  cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem">Cargando médicos...</div>';
  try {
    const url = idEspecialidad ? `/medicos?id_especialidad=${idEspecialidad}` : '/medicos';
    const datos = await api(url);
    medicosFiltrados = datos;
    cont.innerHTML = datos.map(m => `
      <article class="card medico-card" data-id="${m.id_medico}" data-nombre="${m.nombre_completo}">
        <div class="medico-avatar">${m.nombre_completo.charAt(0)}</div>
        <div class="medico-info">
          <h3>Dr./Dra. ${m.nombre_completo}</h3>
          <p>${m.correo}</p>
          <div class="medico-rating">★ 5.0 · Disponible</div>
        </div>
      </article>
    `).join('');

    cont.querySelectorAll('.medico-card').forEach(card => {
      card.onclick = (e) => {
        e.stopPropagation();
        animarClick(card);
        cont.querySelectorAll('.medico-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        medicoSeleccionado = {
          id: parseInt(card.dataset.id),
          nombre: card.dataset.nombre
        };
        document.getElementById('medico-id').value = medicoSeleccionado.id;
        document.getElementById('medico-nombre').value = medicoSeleccionado.nombre;
        document.getElementById('medico-nombre-display').value = `Dr./Dra. ${medicoSeleccionado.nombre}`;
        document.getElementById('cita-form-seccion').style.display = 'block';
        document.getElementById('cita-form-seccion').scrollIntoView({ behavior: 'smooth' });
      };
    });
  } catch (err) {
    cont.innerHTML = '<p style="color:var(--danger);text-align:center;padding:2rem">Error cargando médicos</p>';
  }
}

async function cargarHorarios(fecha, idMedico) {
  const cont = document.getElementById('horarios-list');
  const vacio = document.getElementById('horario-vacio');
  if (!cont) return;

  cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem">Cargando horarios...</div>';

  // Generar horarios de 09:00 a 17:00 cada 30 minutos
  const horarios = [];
  for (let h = 9; h <= 17; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      horarios.push(`${hh}:${mm}`);
    }
  }

  try {
    let ocupadas = [];
    if (currentUser) {
      try {
        const citas = await api('/mis-citas');
        ocupadas = citas
          .filter(c => c.id_medico === idMedico && c.fecha_cita === fecha)
          .map(c => c.hora_cita);
      } catch (err) {
        console.warn('No se pudieron obtener citas existentes:', err.message);
      }
    }

    cont.innerHTML = horarios.map(hora => {
      const estaOcupada = ocupadas.includes(hora);
      const clase = estaOcupada ? 'ocupado' : '';
      return `<div class="horario-slot ${clase}" data-hora="${hora}"${!estaOcupada ? ' onclick="seleccionarHorario(this,\'' + hora + '\')"' : ''}>${hora}</div>`;
    }).join('');

    if (ocupadas.length === horarios.length) {
      vacio.style.display = 'block';
    } else {
      vacio.style.display = 'none';
    }
  } catch (err) {
    cont.innerHTML = '<p style="color:var(--danger);text-align:center;padding:2rem">Error cargando horarios</p>';
  }
}

window.seleccionarHorario = function(element, hora) {
  animarClick(element);
  document.querySelectorAll('.horario-slot').forEach(slot => {
    slot.classList.remove('selected');
  });
  element.classList.add('selected');
  horarioSeleccionado = hora;
  document.getElementById('hora-cita').value = hora;
  showToast('Horario seleccionado: ' + hora, 'success');
};

async function cargarHistorial() {
  const cont = document.getElementById('historial-body');
  if (!cont) return;
  try {
    const datos = await api('/mis-citas');

    const total = datos.length;
    const confirmadas = datos.filter(c => c.estado === 'confirmada').length;
    const pendientes = datos.filter(c => c.estado === 'pendiente').length;
    document.getElementById('stat-citas').textContent = total;
    document.getElementById('stat-confirmadas').textContent = confirmadas;
    document.getElementById('stat-pendientes').textContent = pendientes;

    if (datos.length === 0) {
      cont.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem">No tienes citas registradas</td></tr>';
      return;
    }
    cont.innerHTML = datos.map(c => `
      <tr>
        <td><span class="cita-fecha">${c.fecha_cita}</span></td>
        <td>${c.hora_cita}</td>
        <td><span class="cita-medico">${c.medico}</span></td>
        <td><span class="tag tag-primary">${c.especialidad}</span></td>
        <td><span class="cita-motivo">${c.motivo || '—'}</span></td>
        <td><span class="badge badge-${c.estado}">${c.estado.charAt(0).toUpperCase() + c.estado.slice(1)}</span></td>
      </tr>
    `).join('');
  } catch (err) {
    cont.innerHTML = '<tr><td colspan="6" style="color:var(--danger);text-align:center;padding:2rem">Error cargando historial</td></tr>';
  }
}

/* -------- Página de cita confirmada -------- */
function initCitaConfirmada() {
  const datos = JSON.parse(localStorage.getItem('cognicare_cita_confirmada') || 'null');
  if (!datos) {
    window.location.href = 'citas.html';
    return;
  }
  document.getElementById('det-medico').textContent = datos.medico;
  document.getElementById('det-especialidad').textContent = datos.especialidad;
  document.getElementById('det-fecha').textContent = datos.fecha;
  document.getElementById('det-hora').textContent = datos.hora;
  document.getElementById('det-motivo').textContent = datos.motivo;
}

/* -------- Inicialización -------- */
document.addEventListener('DOMContentLoaded', () => {
  updateUI();
  initMobileMenu();

  if (document.getElementById('form-registro')) initRegistro();
  if (document.getElementById('form-login')) initLogin();
  if (document.getElementById('form-cita')) initCitas();
  if (document.getElementById('det-medico')) initCitaConfirmada();
});