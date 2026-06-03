// ============================================================
// ELITE SPORT BGA — app.js
// Lógica unificada del portal. Carga data.json y detecta
// la página activa para inicializar el módulo correspondiente.
// ============================================================

// ============================================================
// UTILIDADES COMPARTIDAS
// ============================================================
function initHamburger() {
  const hambBtn    = document.getElementById('hambBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hambBtn) return;
  hambBtn.addEventListener('click', () => {
    hambBtn.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  document.querySelectorAll('.mob-link').forEach(l => {
    l.addEventListener('click', () => {
      hambBtn.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });
}

function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

function formatTime(s) {
  if (isNaN(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

// ============================================================
// POO: ScheduleManager — Página principal (horarios)
// ============================================================
class ScheduleManager {
  constructor(data, tbodyId) {
    this.data  = data;
    this.tbody = document.getElementById(tbodyId);
  }

  levelBadge(level) {
    const map = { 'Básico': 'level-bas', 'Intermedio': 'level-int', 'Avanzado': 'level-avz' };
    return `<span class="badge-level ${map[level] || 'level-bas'}">${level}</span>`;
  }

  render() {
    this.tbody.innerHTML = '';
    this.data.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="sched-sport">${item.deporte}</span></td>
        <td>${item.dias}</td>
        <td>${item.horario}</td>
        <td>${this.levelBadge(item.nivel)}</td>
        <td>${item.entrenador}</td>
        <td>${item.cupos} cupos</td>`;
      this.tbody.appendChild(tr);
    });
  }
}

// ============================================================
// POO: ContactForm — Página de contacto
// ============================================================
class ContactForm {
  constructor() {
    this.currentStep = 1;
    this.init();
  }

  init() {
    this.bindEvents();
    this.animateFields(1);
    this.initCharCounter();
    this.initDropZone();
    this.showOpenStatus();
  }

  goTo(step) {
    $(`#step${this.currentStep}`).removeClass('active');
    this.currentStep = step;
    $(`#step${step}`).addClass('active');
    this.updateStepBar();
    this.animateFields(step);
    $('html,body').animate({ scrollTop: $('.form-panel').offset().top - 100 }, 400);
  }

  updateStepBar() {
    $('#stepBar .step').each((i, el) => {
      const n = i + 1;
      $(el).removeClass('active done');
      if (n === this.currentStep) $(el).addClass('active');
      if (n < this.currentStep)   $(el).addClass('done');
    });
  }

  animateFields(step) {
    $(`#step${step} .field-group`).each(function (i) {
      const $el = $(this).removeClass('visible');
      setTimeout(() => $el.addClass('visible'), i * 90);
    });
  }

  validateStep1() {
    let ok = true;
    const checks = [
      { id: 'nombre',   fn: v => v.trim().length >= 2 },
      { id: 'apellido', fn: v => v.trim().length >= 2 },
      { id: 'email',    fn: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { id: 'telefono', fn: v => v.replace(/\D/g,'').length >= 7 },
    ];
    checks.forEach(c => {
      if (c.fn($(`#${c.id}`).val())) this.clearError(c.id);
      else { this.showError(c.id); ok = false; }
    });
    return ok;
  }

  validateStep2() {
    let ok = true;
    if (!$('#deporte').val())                             { this.showError('deporte'); ok = false; } else this.clearError('deporte');
    if (!$('input[name="horario"]:checked').length)      { this.showError('horario'); ok = false; } else this.clearError('horario');
    return ok;
  }

  validateStep3() {
    let ok = true;
    if (!$('#asunto').val())                   { this.showError('asunto');   ok = false; } else this.clearError('asunto');
    if ($('#mensaje').val().trim().length < 20){ this.showError('mensaje');  ok = false; } else this.clearError('mensaje');
    if (!$('#terminos').is(':checked'))        { this.showError('terminos'); ok = false; } else this.clearError('terminos');
    return ok;
  }

  showError(f)  { $(`#${f}`).addClass('is-invalid').removeClass('is-valid'); $(`#err-${f}`).addClass('show'); }
  clearError(f) { $(`#${f}`).addClass('is-valid').removeClass('is-invalid'); $(`#err-${f}`).removeClass('show'); }

  initCharCounter() {
    $('#mensaje').on('input', function () {
      const len = $(this).val().length;
      const $c  = $('#charCount').text(`${len} / 500`).removeClass('warn over');
      if (len > 400) $c.addClass('warn');
      if (len >= 500) $c.addClass('over');
    });
  }

  initDropZone() {
    const $z = $('#dropZone');
    $z.on('dragover', e => { e.preventDefault(); $z.addClass('drag-over'); });
    $z.on('dragleave drop', () => $z.removeClass('drag-over'));
    $z.on('drop', e => { e.preventDefault(); this.showFiles(e.originalEvent.dataTransfer.files); });
    $('#archivo').on('change', e => this.showFiles(e.target.files));
  }

  showFiles(files) {
    if (!files.length) return;
    $('#dropFiles').html(`<i class="fa-solid fa-file-circle-check" style="color:var(--success)"></i> ${Array.from(files).map(f=>f.name).join(', ')}`);
  }

  showOpenStatus() {
    const h = new Date().getHours(), d = new Date().getDay();
    const open = (d>=1&&d<=5&&h>=6&&h<21)||(d===6&&h>=7&&h<18)||(d===0&&h>=8&&h<14);
    $('#statusHoy').text(open ? '✓ Abierto ahora' : '✗ Cerrado ahora');
    if (!open) $('#statusHoy').css('color','rgba(240,236,228,.35)');
  }

  submit() {
    $('#submitBtn').html('<span><i class="fa-solid fa-spinner fa-spin me-2"></i>Enviando...</span>').prop('disabled', true);
    setTimeout(() => {
      $('#contactForm').fadeOut(300, () => $('#successState').css('display','flex').hide().fadeIn(400));
    }, 1800);
  }

  bindEvents() {
    $('#next1').on('click', () => { if (this.validateStep1()) this.goTo(2); });
    $('#prev2').on('click', () => this.goTo(1));
    $('#next2').on('click', () => { if (this.validateStep2()) this.goTo(3); });
    $('#prev3').on('click', () => this.goTo(2));
    $('#submitBtn').on('click', () => { if (this.validateStep3()) this.submit(); });

    $('#nombre,#apellido,#ciudad,#edad').on('blur', function () {
      if ($(this).val().trim().length >= 2) { $(this).addClass('is-valid').removeClass('is-invalid'); $(`#err-${$(this).attr('id')}`).removeClass('show'); }
    });
    $('#email').on('blur', function () {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($(this).val())) { $(this).addClass('is-valid').removeClass('is-invalid'); $('#err-email').removeClass('show'); }
    });
    $('#telefono').on('blur', function () {
      if ($(this).val().replace(/\D/g,'').length >= 7) { $(this).addClass('is-valid').removeClass('is-invalid'); $('#err-telefono').removeClass('show'); }
    });
  }
}

// ============================================================
// POO: WeatherWidget — API Open-Meteo (sin API key)
// ============================================================
class WeatherWidget {
  constructor() {
    this.url = 'https://api.open-meteo.com/v1/forecast?latitude=7.1193&longitude=-73.1227&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=America%2FBogota';
    this.load();
  }
  icon(c) { return c===0?'☀️':c<=2?'⛅':c<=3?'☁️':c<=48?'🌫️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌦️':'⛈️'; }
  desc(c) { return c===0?'Despejado':c<=2?'Parcialmente nublado':c<=3?'Nublado':c<=48?'Neblina':c<=57?'Llovizna':c<=67?'Lluvia':c<=77?'Nieve':c<=82?'Chubascos':'Tormenta'; }
  async load() {
    try {
      const r = await fetch(this.url), d = await r.json(), c = d.current;
      document.getElementById('wTemp').textContent  = `${Math.round(c.temperature_2m)}°C`;
      document.getElementById('wIcon').textContent  = this.icon(c.weather_code);
      document.getElementById('wDesc').textContent  = this.desc(c.weather_code);
      document.getElementById('wHum').textContent   = `${c.relative_humidity_2m}%`;
      document.getElementById('wWind').textContent  = `${Math.round(c.wind_speed_10m)} km/h`;
      document.getElementById('wFeel').textContent  = `${Math.round(c.apparent_temperature)}°C`;
    } catch { document.getElementById('wDesc').textContent = 'Clima no disponible'; }
  }
}

// ============================================================
// POO: ServiceCatalog — Página de servicios
// ============================================================
class ServiceCatalog {
  constructor(services, plans) {
    this.allServices  = services;
    this.allPlans     = plans;
    this.activeFilter = 'todos';
    this.searchTerm   = '';
    this.sortMode     = 'default';
    this.init();
  }

  init() { this.renderPlans(); this.renderServices(); this.bindEvents(); }

  renderPlans() {
    const grid = document.getElementById('planesGrid');
    grid.innerHTML = '';
    this.allPlans.forEach(p => {
      const feats = p.features.map(f =>
        `<li class="${f.ok?'':'off'}"><i class="fa-solid ${f.ok?'fa-check':'fa-xmark'}"></i> ${f.text}</li>`).join('');
      const card = document.createElement('div');
      card.className = `plan-card reveal${p.featured?' featured':''}`;
      card.innerHTML = `
        <span class="plan-badge ${p.badgeClass}">${p.badge}</span>
        <div class="plan-name">${p.name}</div>
        <div class="plan-desc">${p.desc}</div>
        <div class="plan-price">
          <span class="plan-currency">COP $</span>
          <span class="plan-amount">${p.price}</span>
          <span class="plan-period">/ mes</span>
        </div>
        <ul class="plan-features">${feats}</ul>
        <a href="contacto.html" class="btn-plan ${p.featured?'featured-btn':''}">
          <span>Elegir ${p.name} <i class="fa-solid fa-arrow-right ms-1"></i></span>
        </a>`;
      grid.appendChild(card);
    });
    setTimeout(() => document.querySelectorAll('.plan-card.reveal').forEach(el => {
      new IntersectionObserver(([e], o) => { if(e.isIntersecting){el.classList.add('visible');o.disconnect();} },{threshold:.08}).observe(el);
    }), 100);
  }

  getFiltered() {
    let list = [...this.allServices];
    if (this.activeFilter !== 'todos') list = list.filter(s => s.cat === this.activeFilter);
    if (this.searchTerm) {
      const t = this.searchTerm.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(t) || s.desc.toLowerCase().includes(t) || s.cat.toLowerCase().includes(t));
    }
    if (this.sortMode==='price-asc')  list.sort((a,b) => parseInt(a.precio.replace('.',''))-parseInt(b.precio.replace('.','')));
    if (this.sortMode==='price-desc') list.sort((a,b) => parseInt(b.precio.replace('.',''))-parseInt(a.precio.replace('.','')));
    if (this.sortMode==='rating')     list.sort((a,b) => b.rating-a.rating||b.reviews-a.reviews);
    if (this.sortMode==='name')       list.sort((a,b) => a.name.localeCompare(b.name));
    return list;
  }

  renderServices() {
    const grid = document.getElementById('serviciosGrid');
    grid.querySelectorAll('.serv-card').forEach(el => el.remove());
    const filtered = this.getFiltered();
    document.getElementById('countNum').textContent = filtered.length;
    document.getElementById('noResults').style.display = filtered.length ? 'none' : 'block';

    filtered.forEach((s, i) => {
      const stars = '★'.repeat(s.rating)+'☆'.repeat(5-s.rating);
      const chips = s.chips.map(c=>`<span class="meta-chip"><i class="fa-solid ${c.icon}"></i>${c.text}</span>`).join('');
      const card  = document.createElement('div');
      card.className  = 'serv-card';
      card.dataset.id = s.id;
      card.innerHTML  = `
        <div class="serv-top ${s.topClass}"></div>
        <div class="serv-body">
          <div class="serv-icon-wrap">${s.icon}</div>
          <div class="serv-cat">${s.cat}</div>
          <div class="serv-name">${s.name}</div>
          <div class="serv-desc">${s.desc}</div>
          <div class="serv-meta">${chips}</div>
          <div class="serv-rating"><span class="stars">${stars}</span><span class="rating-val">${s.rating}.0 (${s.reviews} reseñas)</span></div>
          <div class="serv-footer">
            <div class="serv-price">$${s.precio}<small>${s.precioLabel}</small></div>
            <button class="btn-serv btn-detalle" data-id="${s.id}">Ver detalle <i class="fa-solid fa-arrow-right ms-1"></i></button>
          </div>
        </div>`;
      grid.appendChild(card);
      setTimeout(() => card.classList.add('visible'), i * 80);
    });

    document.querySelectorAll('.btn-detalle').forEach(btn =>
      btn.addEventListener('click', e => this.openModal(parseInt(e.currentTarget.dataset.id))));
  }

  openModal(id) {
    const s = this.allServices.find(x => x.id === id);
    if (!s) return;
    document.getElementById('modalTop').className    = `modal-top ${s.topClass}`;
    document.getElementById('modalCat').textContent  = s.cat.toUpperCase();
    document.getElementById('modalName').textContent = s.name;
    document.getElementById('modalDesc').textContent = s.desc;
    document.getElementById('modalPrice').textContent= `$${s.precio}`;
    document.getElementById('modalIncludes').innerHTML = s.includes.map(i=>`<li><i class="fa-solid fa-check"></i>${i}</li>`).join('');
    document.getElementById('modalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  closeModal() { document.getElementById('modalOverlay').classList.remove('open'); document.body.style.overflow=''; }

  bindEvents() {
    document.querySelectorAll('.pill').forEach(pill => pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      this.activeFilter = pill.dataset.cat;
      this.renderServices();
    }));

    let deb;
    document.getElementById('searchInput').addEventListener('input', e => {
      clearTimeout(deb);
      deb = setTimeout(() => { this.searchTerm = e.target.value.trim(); this.renderServices(); }, 280);
    });

    document.getElementById('sortSelect').addEventListener('change', e => { this.sortMode = e.target.value; this.renderServices(); });
    document.getElementById('modalClose').addEventListener('click', () => this.closeModal());
    document.getElementById('modalOverlay').addEventListener('click', e => { if (e.target===document.getElementById('modalOverlay')) this.closeModal(); });
    document.addEventListener('keydown', e => { if (e.key==='Escape') this.closeModal(); });
  }
}

// ============================================================
// POO: VideoPlayer — YouTube IFrame API
// ============================================================
class VideoPlayer {
  constructor(videos) {
    this.videos  = videos;
    this.current = 0;
    this.player  = null;   // YT.Player instance
    this.ticker  = null;   // setInterval para la barra de progreso
    this.init();
  }

  init() {
    this.renderPlaylist();
    this.bindControls();
    // Si la API de YouTube ya cargó, crear el player; si no, esperar el callback global
    if (window.YT && window.YT.Player) {
      this.createPlayer(0);
    } else {
      window._ytReadyCbs = window._ytReadyCbs || [];
      window._ytReadyCbs.push(() => this.createPlayer(0));
    }
  }

  createPlayer(idx) {
    const v = this.videos[idx];
    this.player = new YT.Player('ytPlayer', {
      height: '100%',
      width:  '100%',
      videoId: v.ytId,
      playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onStateChange: (e) => this.onStateChange(e),
        onReady: () => {
          this.updateMeta(idx);
          this.setVolume(document.getElementById('volSlider').value);
        }
      }
    });
  }

  onStateChange(e) {
    const ppBtn = document.getElementById('playPauseBtn');
    if (e.data === YT.PlayerState.PLAYING) {
      ppBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      this.startTicker();
    } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
      ppBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      this.stopTicker();
      if (e.data === YT.PlayerState.ENDED) {
        this.loadVideo((this.current + 1) % this.videos.length, true);
      }
    }
  }

  startTicker() {
    this.stopTicker();
    this.ticker = setInterval(() => {
      if (!this.player || !this.player.getDuration) return;
      const cur = this.player.getCurrentTime() || 0;
      const dur = this.player.getDuration()    || 0;
      if (dur > 0) {
        const pct = (cur / dur) * 100;
        document.getElementById('progressWrap').style.setProperty('--prog', pct + '%');
        document.getElementById('vidTime').textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
    }, 500);
  }

  stopTicker() { if (this.ticker) { clearInterval(this.ticker); this.ticker = null; } }

  loadVideo(idx, autoplay = false) {
    this.current = idx;
    this.updateMeta(idx);
    const ytId = this.videos[idx].ytId;
    if (this.player && this.player.loadVideoById) {
      if (autoplay) this.player.loadVideoById(ytId);
      else          this.player.cueVideoById(ytId);
    }
    document.querySelectorAll('.playlist-item').forEach((el, i) => el.classList.toggle('active', i === idx));
    // reset barra
    document.getElementById('progressWrap').style.setProperty('--prog', '0%');
    document.getElementById('vidTime').textContent = '0:00 / 0:00';
    document.getElementById('playPauseBtn').innerHTML = '<i class="fa-solid fa-play"></i>';
  }

  updateMeta(idx) {
    const v = this.videos[idx];
    document.getElementById('vidBadge').textContent = v.badge || v.sport.toUpperCase();
    document.getElementById('vidName').textContent  = v.title + ' — Temporada 2026';
  }

  setVolume(val) {
    if (this.player && this.player.setVolume) this.player.setVolume(Math.round(val * 100));
  }

  renderPlaylist() {
    const wrap = document.getElementById('videoPlaylist');
    wrap.innerHTML = '';
    this.videos.forEach((v, i) => {
      const item = document.createElement('div');
      item.className = `playlist-item${i === 0 ? ' active' : ''}`;
      item.innerHTML = `
        <div class="pl-thumb"><img src="${v.thumb}" alt="${v.title}" style="width:100%;height:100%;object-fit:cover;border-radius:2px;" onerror="this.style.background='#1f1008'"></div>
        <div class="pl-info"><div class="pl-title">${v.title}</div><div class="pl-sub">${v.sport}</div></div>
        <span class="pl-dur">${v.dur}</span>
        <i class="fa-solid fa-play pl-play-icon"></i>`;
      item.addEventListener('click', () => this.loadVideo(i, true));
      wrap.appendChild(item);
    });
  }

  bindControls() {
    document.getElementById('playPauseBtn').addEventListener('click', () => {
      if (!this.player) return;
      const state = this.player.getPlayerState();
      if (state === YT.PlayerState.PLAYING) this.player.pauseVideo();
      else this.player.playVideo();
    });

    document.getElementById('prevVid').addEventListener('click', () =>
      this.loadVideo((this.current - 1 + this.videos.length) % this.videos.length, true));

    document.getElementById('nextVid').addEventListener('click', () =>
      this.loadVideo((this.current + 1) % this.videos.length, true));

    document.getElementById('volSlider').addEventListener('input', e => this.setVolume(e.target.value));

    document.getElementById('muteBtn').addEventListener('click', function () {
      if (!window._vpInstance) return;
      const p = window._vpInstance.player;
      if (p.isMuted()) { p.unMute(); this.innerHTML = '<i class="fa-solid fa-volume-high"></i>'; }
      else             { p.mute();   this.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>'; }
    });

    document.getElementById('progressWrap').addEventListener('click', e => {
      if (!this.player || !this.player.getDuration) return;
      const r = document.getElementById('progressWrap').getBoundingClientRect();
      this.player.seekTo(((e.clientX - r.left) / r.width) * this.player.getDuration(), true);
    });

    document.getElementById('fullscreenBtn').addEventListener('click', () => {
      const c = document.getElementById('videoContainer');
      document.fullscreenElement ? document.exitFullscreen() : c.requestFullscreen();
    });

    // Referencia global para el botón mute
    window._vpInstance = this;
  }
}

// Callback global requerido por YouTube IFrame API
window.onYouTubeIframeAPIReady = function () {
  (window._ytReadyCbs || []).forEach(cb => cb());
};

// ============================================================
// POO: GalleryManager — Galería masonry + lightbox
// ============================================================
class GalleryManager {
  constructor(images) {
    this.images   = images;
    this.filtered = [...images];
    this.lbIndex  = 0;
    this.init();
  }
  init() { this.render('todos'); this.bindFilterEvents(); this.bindLightbox(); }

  render(cat) {
    this.filtered = cat==='todos' ? [...this.images] : this.images.filter(i => i.cat===cat);
    const grid = document.getElementById('masonryGrid');
    grid.innerHTML = '';
    this.filtered.forEach((img, i) => {
      const item = document.createElement('div');
      item.className = 'masonry-item';
      const bgStyle = img.thumb
        ? `height:${img.h}px;background:url('${img.thumb}') center/cover no-repeat`
        : `height:${img.h}px;background:${img.bg||'#1c2128'}`;
      item.innerHTML = `
        <div class="img-placeholder" data-label="${img.label}" style="${bgStyle}"></div>
        <span class="img-cat">${img.cat}</span>
        <div class="img-overlay"><i class="fa-solid fa-magnifying-glass-plus"></i><span>Ver imagen</span></div>`;
      item.addEventListener('click', () => this.openLightbox(i));
      grid.appendChild(item);
      setTimeout(() => item.classList.add('visible'), i*60);
    });
  }

  openLightbox(idx) {
    this.lbIndex = idx; this.updateLightbox();
    document.getElementById('lightbox').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  closeLightbox() { document.getElementById('lightbox').classList.remove('open'); document.body.style.overflow=''; }

  updateLightbox() {
    const img = this.filtered[this.lbIndex];
    const ph  = document.getElementById('lbPlaceholder');
    if (img.thumb) {
      ph.style.background = `url('${img.thumb}') center/cover no-repeat`;
      ph.textContent = '';
    } else {
      ph.style.background = img.bg || '#1c2128';
      ph.textContent = img.emoji || '';
    }
    document.getElementById('lbCaption').textContent = `${img.label} · ${img.cat.toUpperCase()}`;
    document.getElementById('lbCounter').textContent = `${this.lbIndex+1} / ${this.filtered.length}`;
  }

  bindFilterEvents() {
    document.querySelectorAll('#galleryFilter .pill').forEach(pill => pill.addEventListener('click', () => {
      document.querySelectorAll('#galleryFilter .pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active'); this.render(pill.dataset.gcat);
    }));
  }

  bindLightbox() {
    document.getElementById('lbClose').addEventListener('click', () => this.closeLightbox());
    document.getElementById('lightbox').addEventListener('click', e => { if(e.target===document.getElementById('lightbox')) this.closeLightbox(); });
    document.getElementById('lbPrev').addEventListener('click', () => { this.lbIndex=(this.lbIndex-1+this.filtered.length)%this.filtered.length; this.updateLightbox(); });
    document.getElementById('lbNext').addEventListener('click', () => { this.lbIndex=(this.lbIndex+1)%this.filtered.length; this.updateLightbox(); });
    document.addEventListener('keydown', e => {
      if (!document.getElementById('lightbox').classList.contains('open')) return;
      if (e.key==='ArrowLeft')  { this.lbIndex=(this.lbIndex-1+this.filtered.length)%this.filtered.length; this.updateLightbox(); }
      if (e.key==='ArrowRight') { this.lbIndex=(this.lbIndex+1)%this.filtered.length; this.updateLightbox(); }
      if (e.key==='Escape')     this.closeLightbox();
    });
  }
}

// ============================================================
// POO: AudioPlayer — Reproductor de música
// ============================================================
class AudioPlayer {
  constructor(tracks) {
    this.tracks  = tracks;
    this.current = -1;
    this.shuffle = false;
    this.repeat  = false;
    this.audio   = document.getElementById('audioEl');
    this.playing = false;
    this.init();
  }
  init() { this.renderTracks(); this.bindEvents(); }

  renderTracks() {
    const list = document.getElementById('trackList');
    list.innerHTML = '';
    this.tracks.forEach((t, i) => {
      const item = document.createElement('div');
      item.className = 'track-item';
      item.innerHTML = `
        <div class="track-eq"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></div>
        <span class="track-num">${i+1}</span>
        <i class="fa-solid fa-play track-icon-play"></i>
        <div class="track-info"><div class="track-title">${t.title}</div><div class="track-artist">${t.artist}</div></div>
        <span class="track-dur">${t.dur}</span>`;
      item.addEventListener('click', () => this.loadTrack(i));
      list.appendChild(item);
    });
  }

  loadTrack(idx) {
    this.current   = idx;
    const t        = this.tracks[idx];
    this.audio.src = t.src;
    this.audio.volume = parseFloat(document.getElementById('apVolSlider').value);
    document.getElementById('apTitle').textContent  = t.title;
    document.getElementById('apArtist').textContent = t.artist + ' · Elite Sport BGA';
    document.getElementById('apEmoji').textContent  = t.emoji;
    document.querySelectorAll('.track-item').forEach((el,i) => el.classList.toggle('playing', i===idx));
    this.playAudio();
  }

  playAudio()  { this.audio.play().catch(()=>{}); this.playing=true; document.getElementById('apPlay').innerHTML='<i class="fa-solid fa-pause"></i>'; document.getElementById('apEmoji').classList.add('spinning'); }
  pauseAudio() { this.audio.pause(); this.playing=false; document.getElementById('apPlay').innerHTML='<i class="fa-solid fa-play"></i>'; document.getElementById('apEmoji').classList.remove('spinning'); }

  nextTrack() {
    let next = this.shuffle ? (()=>{ let n; do{n=Math.floor(Math.random()*this.tracks.length);}while(n===this.current); return n; })() : (this.current+1)%this.tracks.length;
    this.loadTrack(next);
  }
  prevTrack() { this.loadTrack((this.current-1+this.tracks.length)%this.tracks.length); }

  bindEvents() {
    document.getElementById('apPlay').addEventListener('click', () => { if(this.current===-1){this.loadTrack(0);return;} this.playing?this.pauseAudio():this.playAudio(); });
    document.getElementById('apNext').addEventListener('click', () => this.nextTrack());
    document.getElementById('apPrev').addEventListener('click', () => this.prevTrack());

    document.getElementById('apShuffle').addEventListener('click', e => { this.shuffle=!this.shuffle; $(e.currentTarget).css('color',this.shuffle?'var(--naranja)':''); });
    document.getElementById('apRepeat').addEventListener('click',  e => { this.repeat=!this.repeat;   $(e.currentTarget).css('color',this.repeat ?'var(--naranja)':''); });

    this.audio.addEventListener('timeupdate', () => {
      if (!this.audio.duration) return;
      const pct = (this.audio.currentTime/this.audio.duration)*100;
      document.getElementById('apFill').style.width    = pct+'%';
      document.getElementById('apCurrent').textContent = formatTime(this.audio.currentTime);
      document.getElementById('apTotal').textContent   = formatTime(this.audio.duration);
    });

    this.audio.addEventListener('ended', () => { if(this.repeat){this.audio.currentTime=0;this.playAudio();}else this.nextTrack(); });

    document.getElementById('apProgress').addEventListener('click', e => {
      const r = document.getElementById('apProgress').getBoundingClientRect();
      this.audio.currentTime = ((e.clientX-r.left)/r.width)*this.audio.duration;
    });

    document.getElementById('apVolSlider').addEventListener('input', e => { this.audio.volume=e.target.value; });
  }
}

// ============================================================
// INIT PÁGINA PRINCIPAL
// ============================================================
function initIndex(data) {
  // navbar scroll
  $(window).on('scroll', function() { $('#navbar').toggleClass('scrolled', $(this).scrollTop()>60); });

  // counter animation
  const animate = () => document.querySelectorAll('[data-target]').forEach(el => {
    const target=+el.dataset.target, suffix=target>=100?'+':(target===95?'%':'+');
    let cur=0; const t=setInterval(()=>{ cur+=Math.ceil(target/60); if(cur>=target){cur=target;clearInterval(t);} el.textContent=cur+suffix; },25);
  });
  setTimeout(animate, 1400);

  // disc-card hover
  $('.disc-card').on('mousemove', function(e) {
    const r=this.getBoundingClientRect();
    $(this).css({'--mx':(e.clientX-r.left)+'px','--my':(e.clientY-r.top)+'px'});
  });

  // render horarios from data.json
  new ScheduleManager(data.horarios, 'scheduleBody').render();
}

// ============================================================
// INIT SERVICIOS
// ============================================================
function initServicios(data) {
  new WeatherWidget();
  new ServiceCatalog(data.servicios, data.planes);

  // counter animation para stats
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        const counter = e.target.querySelector('[data-target]');
        if (counter) {
          const target=parseInt(counter.dataset.target), suffix=counter.textContent.replace(/\d+/,'');
          let cur=0; const t=setInterval(()=>{ cur+=Math.max(1,Math.ceil(target/60)); if(cur>=target){cur=target;clearInterval(t);} counter.textContent=cur+suffix; },22);
        }
        obs.unobserve(e.target);
      }
    });
  }, {threshold:.1});
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ============================================================
// INIT MULTIMEDIA
// ============================================================
function initMultimedia(data) {
  // section filter tabs
  document.querySelectorAll('#filtros .pill').forEach(pill => pill.addEventListener('click', () => {
    document.querySelectorAll('#filtros .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const sec = pill.dataset.sec;
    ['video-section','galeria','audio-section'].forEach(id => {
      document.getElementById(id).style.display =
        (sec==='all'||sec===id||{videos:'video-section',galeria:'galeria',audio:'audio-section'}[sec]===id) ? 'block' : 'none';
    });
  }));

  new VideoPlayer(data.videos);
  new GalleryManager(data.galeria);
  new AudioPlayer(data.tracks);
}

// ============================================================
// INIT CONTACTO
// ============================================================
function initContacto() {
  new ContactForm();
  // reveal info-blocks con stagger
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e,i) => { if(e.isIntersecting){setTimeout(()=>e.target.classList.add('visible'),i*120);obs.unobserve(e.target);} });
  }, {threshold:.1});
  document.querySelectorAll('.info-block').forEach(el => obs.observe(el));
}

// ============================================================
// DETECTOR DE PÁGINA + CARGA DE data.json
// ============================================================
$(document).ready(() => {
  initHamburger();
  initReveal();

  const page = document.body.dataset.page;

  // Contacto no necesita data.json
  if (page === 'contacto') { initContacto(); return; }

  // El resto carga data.json
  fetch('data.json')
    .then(r => r.json())
    .then(data => {
      if (page === 'index')      initIndex(data);
      if (page === 'servicios')  initServicios(data);
      if (page === 'multimedia') initMultimedia(data);
    })
    .catch(err => console.error('Error cargando data.json:', err));
});

/* ===== CURSOR TRAIL ===== */
(function() {
  const trail = document.getElementById('cursor-trail');
  if (!trail || window.innerWidth <= 768) return;

  const COLORS = ['#ff5f1f','#ff8c42','#ff5f1f','rgba(255,95,31,0.6)','#fff3'];
  const SIZES  = [14, 10, 8, 12, 9, 11, 7];
  let lastX = -999, lastY = -999, ticking = false;

  document.addEventListener('mousemove', function(e) {
    lastX = e.clientX;
    lastY = e.clientY;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(spawnDot);
    }
  });

  function spawnDot() {
    ticking = false;
    const dot = document.createElement('div');
    const size = SIZES[Math.floor(Math.random() * SIZES.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    dot.className = 'trail-dot';
    dot.style.cssText = `
      left:${lastX}px; top:${lastY}px;
      width:${size}px; height:${size}px;
      background:${color};
      box-shadow: 0 0 ${size * 2.5}px ${color};
    `;
    trail.appendChild(dot);
    setTimeout(() => dot.remove(), 850);
  }
})();