const $ = s => document.querySelector(s);

/* ---------- Reserva ---------- */
const CORREO = 'informespalaciootamendi@gmail.com';
const form = $('#reserva'), fecha = form.elements.fecha, hora = form.elements.hora;
const hoy = new Date();
fecha.min = new Date(hoy - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

fecha.addEventListener('input', () => {
  const dia = fecha.value ? new Date(fecha.value + 'T12:00').getDay() : null;
  const horas = dia === null || dia === 0 ? [] : dia === 6 ? [12,13,14,15,16,17] : [9,10,15,16,17];
  hora.disabled = !horas.length;
  hora.innerHTML = `<option value="">${dia === 0 ? 'Domingo cerrado' : horas.length ? 'Elegí' : 'Elegí un día'}</option>` +
    horas.map(h => `<option>${h}:00</option>`).join('');
  $('#estado').textContent = dia === 0 ? 'Los domingos está cerrado. Elegí de lunes a sábado.' : '';
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (hora.disabled) { $('#estado').textContent = 'Elegí un día de lunes a sábado.'; return; }
  const d = Object.fromEntries(new FormData(form));
  const cuerpo = `Hola, quiero reservar para la instalación Vestigo.\n\nNombre: ${d.nombre}\nCorreo: ${d.email}\nDía: ${d.fecha.split('-').reverse().join('/')}\nHorario: ${d.hora}\nEntradas: ${d.cantidad}\n\n¡Gracias!`;
  $('#alternativa').hidden = false;
  $('#alternativa textarea').value = cuerpo;
  $('#estado').textContent = 'Falta un paso: enviá el correo. La reserva queda confirmada cuando te respondan.';
  location.href = `mailto:${CORREO}?subject=${encodeURIComponent('Reserva Vestigo')}&body=${encodeURIComponent(cuerpo)}`;
});

$('#copiar').addEventListener('click', async e => {
  const t = $('#alternativa textarea');
  try { await navigator.clipboard.writeText(t.value); e.target.textContent = 'Copiado'; }
  catch { t.select(); e.target.textContent = 'Seleccionado: copialo'; }
});

/* ---------- Instagram simulado ---------- */
const obra = 'La obra surge como un modo de interpretar, de manera visual y poética, el Mapa del Alma que se despliega en cada une, ajustada a cada espectadore, abriéndole las puertas a una introspección que le permitirá realizar su viaje interior.';
const posts = [
  { fotos: [['pin-magenta']] },
  { fotos: [['pin-violeta']] },
  { fotos: [['pin-azul']] },
  { fotos: [
    ['ego', 'Ego: proporciona un sentido de identidad personal, filtrando la realidad y tomando decisiones. Arroja luz a todo el sistema, permitiéndole convertirse en consciente y, por tanto, ser realizable. Hay quienes interpretan que aquí se halla un alma animal, como propone Hermann Hesse en El Lobo Estepario.'],
    ['anima', 'Ánima (mujer interior) y Ánimus (hombre interior): personificación de las tendencias psicológicas del género opuesto.']] },
  { fotos: [
    ['sombra', 'Sombra: representa el lado opuesto del Ego, los impulsos y las cualidades que negamos de nosotros mismos, expuesta a contagios colectivos (inconsciente colectivo según Jung).'],
    ['persona', 'Persona: “máscara social” usada para cumplir con las expectativas del mundo exterior y ocultar nuestra naturaleza total.']] },
  { fotos: [['obra', obra]] }
].map(p => ({ ...p, gusta: false, guardado: false, comentarios: [] }));

const grilla = $('#grilla'), perfil = $('#perfil'), vista = $('#post');
posts.forEach((p, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', `Abrir publicación ${i + 1}`);
  b.innerHTML = `<img src="img/${p.fotos[0][0]}.jpg" alt="" loading="lazy">`;
  b.onclick = () => abrir(p);
  grilla.append(b);
});

function abrir(p) {
  perfil.hidden = true; vista.hidden = false; $('#volver').hidden = false; $('#titulo').textContent = 'Posts';
  const varias = p.fotos.length > 1;
  vista.innerHTML = `
    <div class="autor"><img src="img/avatar.jpg" alt=""><b>vestigo</b></div>
    <div class="carrusel" tabindex="0">${p.fotos.map(f => `<img src="img/${f[0]}.jpg" alt="Publicación de Vestigo">`).join('')}</div>
    ${varias ? `<div class="puntos"><button class="ant" aria-label="Anterior">‹</button>${p.fotos.map(() => '<i></i>').join('')}<button class="sig" aria-label="Siguiente">›</button></div>` : ''}
    <div class="iconos">
      <button class="like" aria-label="Me gusta"></button><span class="n"></span>
      <button class="com" aria-label="Comentar">💬</button><span class="nc"></span>
      <button class="guardar" aria-label="Guardar"></button>
    </div>
    <div class="texto"><p class="pie"></p><small>21 de junio de 2026</small><div class="lista"></div>
      <form><input placeholder="Agregá un comentario…" aria-label="Comentario" maxlength="200"><button>Publicar</button></form></div>`;
  const q = s => vista.querySelector(s), car = q('.carrusel');
  const indice = () => Math.round(car.scrollLeft / car.clientWidth) || 0;
  const pie = () => {
    const i = indice(), t = p.fotos[i][1];
    q('.pie').innerHTML = '<b>vestigo</b> ' + (t || '');
    vista.querySelectorAll('.puntos i').forEach((d, n) => d.classList.toggle('on', n === i));
  };
  const estado = () => {
    q('.like').textContent = p.gusta ? '♥' : '♡';
    q('.like').classList.toggle('si', p.gusta);
    q('.like').setAttribute('aria-pressed', p.gusta);
    q('.n').textContent = 15 + p.gusta;
    q('.nc').textContent = p.comentarios.length || '';
    q('.guardar').textContent = p.guardado ? '★' : '☆';
    q('.guardar').setAttribute('aria-pressed', p.guardado);
    q('.lista').replaceChildren(...p.comentarios.map(c => {
      const el = document.createElement('p'), b = document.createElement('b');
      b.textContent = 'vos '; el.append(b, c); return el;
    }));
  };
  car.onscroll = pie;
  if (varias) {
    q('.ant').onclick = () => car.scrollTo({ left: (indice() - 1) * car.clientWidth, behavior: 'smooth' });
    q('.sig').onclick = () => car.scrollTo({ left: (indice() + 1) * car.clientWidth, behavior: 'smooth' });
  }
  q('.like').onclick = () => { p.gusta = !p.gusta; estado(); };
  car.ondblclick = () => { p.gusta = true; estado(); };
  q('.guardar').onclick = () => { p.guardado = !p.guardado; estado(); };
  q('.com').onclick = () => q('input').focus();
  q('form').onsubmit = e => {
    e.preventDefault();
    const t = q('input').value.trim();
    if (t) { p.comentarios.push(t); q('input').value = ''; estado(); }
  };
  vista.scrollTop = 0; estado(); pie();
}

$('#volver').onclick = () => { vista.hidden = true; perfil.hidden = false; $('#volver').hidden = true; $('#titulo').textContent = 'vestigo'; };
$('#seguir').onclick = e => {
  const si = e.target.getAttribute('aria-pressed') !== 'true';
  e.target.setAttribute('aria-pressed', si);
  e.target.textContent = si ? 'Siguiendo' : 'Seguir';
  $('#nseg').textContent = 2 + si;
};
let reloj;
const historia = $('#historia');
const cerrar = () => { clearTimeout(reloj); historia.hidden = true; };
document.querySelectorAll('[data-historia]').forEach(b => b.onclick = () => { historia.hidden = false; reloj = setTimeout(cerrar, 7000); });
$('#cerrar').onclick = cerrar;
$('.lugar').onclick = cerrar;
