(() => {
  const state = {
    data: null,
    activeFilter: "todos",
    selectedBeat: null,
    selectedLicense: "mp3",
    playingBeatId: null,
    audio: new Audio(),
  };

  state.audio.preload = "metadata";

  const el = {
    machine: document.getElementById("maquina"),
    beatsGrid: document.getElementById("beatsGrid"),
    lcdStatus: document.getElementById("lcdStatus"),
    lcdCount: document.getElementById("lcdCount"),
    lcdTrackName: document.getElementById("lcdTrackName"),
    globalProgressFill: document.getElementById("globalProgressFill"),
    globalTime: document.getElementById("globalTime"),
    zaarBtn: document.getElementById("zaarBtn"),
    trayEmpty: document.getElementById("trayEmpty"),
    trayActive: document.getElementById("trayActive"),
    trayCode: document.getElementById("trayCode"),
    trayName: document.getElementById("trayName"),
    trayMeta: document.getElementById("trayMeta"),
    trayPlayBtn: document.getElementById("trayPlayBtn"),
    trayProgressFill: document.getElementById("trayProgressFill"),
    trayTime: document.getElementById("trayTime"),
    priceMp3: document.getElementById("priceMp3"),
    priceWav: document.getElementById("priceWav"),
    priceExclusiva: document.getElementById("priceExclusiva"),
    whatsappOrderBtn: document.getElementById("whatsappOrderBtn"),
    goLicensePdfBtn: document.getElementById("goLicensePdfBtn"),
    creditsGrid: document.getElementById("creditsGrid"),
    epWhatsappBtn: document.getElementById("epWhatsappBtn"),
    customOrderForm: document.getElementById("customOrderForm"),
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMoney(num) {
    return Number(num || 0).toLocaleString("es-MX", {
      minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: 2,
    });
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function getFilteredBeats() {
    const all = state.data?.beats || [];
    if (state.activeFilter === "todos") return all;
    return all.filter((b) => b.tipo.toLowerCase() === state.activeFilter.toLowerCase());
  }

  function buildWhatsappUrl(message) {
    const phone = String(state.data?.whatsapp || "5215500000000").replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function playArcadeDropFx() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [330, 440, 660, 880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);
        gain.gain.setValueAtTime(0.04, ctx.currentTime + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.06);
        osc.stop(ctx.currentTime + i * 0.06 + 0.1);
      });
    } catch {}
  }

  function togglePlayBeat(beat) {
    if (!beat) return;

    if (state.playingBeatId === beat.id) {
      if (state.audio.paused) {
        state.audio.play().catch(() => {});
        el.lcdStatus.textContent = "SONANDO";
      } else {
        state.audio.pause();
        el.lcdStatus.textContent = "EN PAUSA";
      }
      renderBeats();
      syncTrayPlayerUi();
      return;
    }

    // Solo suena un beat a la vez
    state.audio.pause();
    state.audio.currentTime = 0;
    state.playingBeatId = beat.id;
    state.audio.src = beat.audio;
    state.audio.load();
    state.audio.play().catch(() => {});

    el.lcdStatus.textContent = "SONANDO";
    el.lcdTrackName.textContent = `${beat.codigo} · ${beat.nombre} (${beat.bpm} BPM)`;
    renderBeats();
    syncTrayPlayerUi();
  }

  function selectBeat(beat, animateDrop = false) {
    if (!beat) return;
    state.selectedBeat = beat;

    el.trayEmpty.classList.add("hidden");
    el.trayActive.classList.remove("hidden");

    if (animateDrop) {
      el.trayActive.classList.remove("drop-anim");
      void el.trayActive.offsetWidth;
      el.trayActive.classList.add("drop-anim");
    }

    el.trayCode.textContent = beat.codigo || "BEAT";
    el.trayName.textContent = beat.nombre;
    el.trayMeta.textContent = `${beat.tipo} · ${beat.bpm} BPM · ${beat.tonalidad}`;

    const precios = beat.precios || {};
    el.priceMp3.textContent = `$${formatMoney(precios.mp3 ?? 450)} MXN`;
    el.priceWav.textContent = `$${formatMoney(precios.wav ?? 1150)} MXN`;
    el.priceExclusiva.textContent = `desde $${formatMoney(precios.exclusiva ?? 5560)} MXN`;

    updateLicenseSelection();
    renderBeats();
    syncTrayPlayerUi();
  }

  function updateLicenseSelection() {
    const beat = state.selectedBeat;
    if (!beat) return;

    document.querySelectorAll(".license-card").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.license === state.selectedLicense);
    });

    const precios = beat.precios || {};
    const map = {
      mp3: { label: "MP3", price: precios.mp3 ?? 450 },
      wav: { label: "WAV", price: precios.wav ?? 1150 },
      exclusiva: { label: "Exclusiva", price: precios.exclusiva ?? 5560 },
    };
    const chosen = map[state.selectedLicense] || map.mp3;
    const priceStr = `${formatMoney(chosen.price)} MXN`;
    const msg = `Quiero el beat ${beat.nombre} en licencia ${chosen.label} por $${priceStr}`;

    el.whatsappOrderBtn.href = buildWhatsappUrl(msg);

    const params = new URLSearchParams({
      beat: beat.nombre,
      tipo: chosen.label === "Exclusiva" ? "Licencia Exclusiva" : `Licencia ${chosen.label}`,
      precio: String(chosen.price),
    });
    el.goLicensePdfBtn.href = `licencia.html?${params.toString()}`;
  }

  function syncTrayPlayerUi() {
    const beat = state.selectedBeat;
    if (!beat) return;
    const isPlayingThis = state.playingBeatId === beat.id && !state.audio.paused;
    el.trayPlayBtn.textContent = isPlayingThis ? "⏸ PAUSA" : "▶ PLAY";

    if (state.playingBeatId !== beat.id) {
      el.trayProgressFill.style.width = "0%";
      el.trayTime.textContent = "0:00 / 0:00";
    }
  }

  function updateProgressBars() {
    const dur = state.audio.duration || 0;
    const cur = state.audio.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    const timeStr = `${formatTime(cur)} / ${formatTime(dur)}`;

    el.globalProgressFill.style.width = `${pct}%`;
    el.globalTime.textContent = timeStr;

    if (state.playingBeatId) {
      const slotFill = document.querySelector(`.beat-slot[data-id="${state.playingBeatId}"] .progress-fill`);
      if (slotFill) slotFill.style.width = `${pct}%`;
    }

    if (state.selectedBeat && state.playingBeatId === state.selectedBeat.id) {
      el.trayProgressFill.style.width = `${pct}%`;
      el.trayTime.textContent = timeStr;
    }
  }

  function renderBeats() {
    const beats = getFilteredBeats();
    el.lcdCount.textContent = `${beats.length} BEAT${beats.length === 1 ? "" : "S"}`;

    if (beats.length === 0) {
      el.beatsGrid.innerHTML = `<div class="loading-slot">No hay beats en esta categoría todavía.</div>`;
      return;
    }

    el.beatsGrid.innerHTML = "";
    beats.forEach((beat) => {
      const isSelected = state.selectedBeat?.id === beat.id;
      const isPlaying = state.playingBeatId === beat.id && !state.audio.paused;
      const mp3Price = beat.precios?.mp3 ?? 450;

      const card = document.createElement("article");
      card.className = "beat-slot";
      card.dataset.id = beat.id;
      if (isSelected) card.classList.add("selected");
      if (isPlaying) card.classList.add("playing");

      const currentPct =
        state.playingBeatId === beat.id && state.audio.duration
          ? Math.min(100, (state.audio.currentTime / state.audio.duration) * 100)
          : 0;

      card.innerHTML = `
        <div class="slot-head">
          <span class="slot-code">${esc(beat.codigo || "01")}</span>
          <span class="slot-type">${esc(beat.tipo)}</span>
        </div>
        <h3 class="slot-name">${esc(beat.nombre)}</h3>
        <div class="slot-specs">
          <span class="spec-tag">${esc(beat.bpm)} BPM</span>
          <span class="spec-tag">${esc(beat.tonalidad)}</span>
        </div>
        <div class="slot-player-row">
          <button type="button" class="btn-play-slot" aria-label="Reproducir ${esc(beat.nombre)}">
            ${isPlaying ? "⏸" : "▶"}
          </button>
          <div class="progress-track">
            <div class="progress-fill" style="width:${currentPct}%"></div>
          </div>
        </div>
        <div class="slot-foot">
          <span class="slot-price-from">Desde $${formatMoney(mp3Price)} MXN</span>
          <span class="slot-pick-hint">${isSelected ? "EN BANDEJA" : "ELEGIR"}</span>
        </div>
      `;

      const playBtn = card.querySelector(".btn-play-slot");
      playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectBeat(beat, false);
        togglePlayBeat(beat);
      });

      card.addEventListener("click", () => {
        selectBeat(beat, false);
        el.trayActive.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      el.beatsGrid.appendChild(card);
    });
  }

  function renderCredits() {
    const credits = state.data?.creditos || [];
    el.creditsGrid.innerHTML = credits
      .map(
        (c) => `
        <article class="credit-card">
          <div>
            <h3>${esc(c.titulo)}</h3>
            <p>${esc(c.detalle)}</p>
          </div>
          <a href="${esc(c.spotifyUrl)}" target="_blank" rel="noopener noreferrer" class="btn-spotify">
            Escuchar en Spotify ↗
          </a>
        </article>
      `
      )
      .join("");
  }

  function setupEpAndCustom() {
    const ep = state.data?.epServicio || {
      total: 10000,
      anticipo: 4000,
      quincenas: 18,
      pagoQuincenal: 333.33,
    };
    const epMsg = `Hola 808_bab3, quiero cotizar la producción del EP de 4 tracks ($${formatMoney(ep.total)} MXN con anticipo de $${formatMoney(ep.anticipo)} MXN y ${ep.quincenas} pagos quincenales de $${formatMoney(ep.pagoQuincenal)} MXN).`;
    el.epWhatsappBtn.href = buildWhatsappUrl(epMsg);

    el.customOrderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const service = document.getElementById("customService").value;
      const genre = document.getElementById("customGenre").value;
      const bpm = document.getElementById("customBpm").value.trim();
      const artist = document.getElementById("customArtist").value.trim();
      const notes = document.getElementById("customNotes").value.trim();

      const msg = [
        `Hola 808_bab3, quiero cotizar un encargo a medida:`,
        `Servicio: ${service}`,
        `Género: ${genre}`,
        bpm ? `BPM/Tonalidad: ${bpm}` : null,
        artist ? `Artista: ${artist}` : null,
        notes ? `Notas/Ref: ${notes}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      window.open(buildWhatsappUrl(msg), "_blank", "noopener,noreferrer");
    });
  }

  // BOTÓN ZAAR: sacudida + caída a bandeja + beat listo
  el.zaarBtn.addEventListener("click", () => {
    const pool = getFilteredBeats();
    if (pool.length === 0) return;

    let candidates = pool;
    if (pool.length > 1 && state.selectedBeat) {
      candidates = pool.filter((b) => b.id !== state.selectedBeat.id);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    el.machine.classList.remove("shaking");
    void el.machine.offsetWidth;
    el.machine.classList.add("shaking");
    playArcadeDropFx();

    setTimeout(() => {
      selectBeat(chosen, true);
      if (state.playingBeatId !== chosen.id || state.audio.paused) {
        togglePlayBeat(chosen);
      }
      el.trayActive.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 320);
  });

  el.trayPlayBtn.addEventListener("click", () => {
    if (state.selectedBeat) togglePlayBeat(state.selectedBeat);
  });

  document.querySelectorAll(".filter-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeFilter = btn.dataset.type;
      renderBeats();
    });
  });

  document.querySelectorAll(".license-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedLicense = btn.dataset.license;
      updateLicenseSelection();
    });
  });

  state.audio.addEventListener("timeupdate", updateProgressBars);
  state.audio.addEventListener("loadedmetadata", updateProgressBars);
  state.audio.addEventListener("ended", () => {
    el.lcdStatus.textContent = "FINALIZADO";
    renderBeats();
    syncTrayPlayerUi();
  });

  async function init() {
    try {
      const res = await fetch("beats.json", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      renderBeats();
      renderCredits();
      setupEpAndCustom();
    } catch (err) {
      el.beatsGrid.innerHTML = `<div class="loading-slot">Error al cargar beats.json (${esc(err.message)}). Abre el sitio desde GitHub Pages o un servidor local.</div>`;
    }
  }

  init();
})();
