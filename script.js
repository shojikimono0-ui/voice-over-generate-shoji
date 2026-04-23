(() => {
  const synth = window.speechSynthesis;

  const textInput = document.getElementById("text-input");
  const voiceSelect = document.getElementById("voice-select");
  const langFilter = document.getElementById("lang-filter");
  const rate = document.getElementById("rate");
  const pitch = document.getElementById("pitch");
  const volume = document.getElementById("volume");
  const rateVal = document.getElementById("rate-val");
  const pitchVal = document.getElementById("pitch-val");
  const volumeVal = document.getElementById("volume-val");
  const playBtn = document.getElementById("play");
  const pauseBtn = document.getElementById("pause");
  const resumeBtn = document.getElementById("resume");
  const stopBtn = document.getElementById("stop");
  const statusEl = document.getElementById("status");
  const warningEl = document.getElementById("warning");

  if (!synth) {
    warningEl.hidden = false;
    [playBtn, pauseBtn, resumeBtn, stopBtn].forEach((b) => (b.disabled = true));
    return;
  }

  let voices = [];
  let currentUtterance = null;

  const LANG_NAMES = new Intl.DisplayNames(["id"], { type: "language" });

  const describeLang = (code) => {
    try {
      const base = code.split("-")[0];
      const name = LANG_NAMES.of(base) || base;
      return `${name} (${code})`;
    } catch {
      return code;
    }
  };

  const populateVoices = () => {
    voices = synth.getVoices();

    const selectedLang = langFilter.value;
    const uniqueLangs = [...new Set(voices.map((v) => v.lang))].sort();

    const prevLangValue = langFilter.value;
    langFilter.innerHTML = '<option value="all">Semua bahasa</option>';
    uniqueLangs.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang;
      opt.textContent = describeLang(lang);
      langFilter.appendChild(opt);
    });
    if ([...langFilter.options].some((o) => o.value === prevLangValue)) {
      langFilter.value = prevLangValue;
    }

    const prevVoice = voiceSelect.value;
    const filterValue = langFilter.value;
    const filtered =
      filterValue === "all"
        ? voices
        : voices.filter((v) => v.lang === filterValue);

    voiceSelect.innerHTML = "";
    if (filtered.length === 0) {
      const opt = document.createElement("option");
      opt.textContent = "(tidak ada voice tersedia)";
      opt.disabled = true;
      voiceSelect.appendChild(opt);
      return;
    }

    filtered.forEach((voice) => {
      const opt = document.createElement("option");
      opt.value = voice.name;
      opt.textContent = `${voice.name} — ${voice.lang}${voice.default ? " · default" : ""}`;
      voiceSelect.appendChild(opt);
    });

    const restored = [...voiceSelect.options].find((o) => o.value === prevVoice);
    if (restored) {
      voiceSelect.value = prevVoice;
    } else {
      const idVoice = filtered.find((v) => v.lang.toLowerCase().startsWith("id"));
      const defVoice = filtered.find((v) => v.default);
      voiceSelect.value = (idVoice || defVoice || filtered[0]).name;
    }
  };

  populateVoices();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = populateVoices;
  }

  langFilter.addEventListener("change", populateVoices);

  const bindRange = (input, label) => {
    const update = () => (label.textContent = Number(input.value).toFixed(2));
    input.addEventListener("input", update);
    update();
  };
  bindRange(rate, rateVal);
  bindRange(pitch, pitchVal);
  bindRange(volume, volumeVal);

  const setStatus = (msg) => (statusEl.textContent = msg);

  const speak = () => {
    const text = textInput.value.trim();
    if (!text) {
      setStatus("Teks kosong. Silakan ketik sesuatu dulu.");
      return;
    }

    if (synth.speaking) {
      synth.cancel();
    }

    const utter = new SpeechSynthesisUtterance(text);
    const selectedVoice = voices.find((v) => v.name === voiceSelect.value);
    if (selectedVoice) {
      utter.voice = selectedVoice;
      utter.lang = selectedVoice.lang;
    }
    utter.rate = parseFloat(rate.value);
    utter.pitch = parseFloat(pitch.value);
    utter.volume = parseFloat(volume.value);

    utter.onstart = () => setStatus("Sedang memutar...");
    utter.onend = () => setStatus("Selesai.");
    utter.onerror = (e) => setStatus(`Kesalahan: ${e.error || "tidak diketahui"}`);
    utter.onpause = () => setStatus("Dijeda.");
    utter.onresume = () => setStatus("Dilanjutkan.");

    currentUtterance = utter;
    synth.speak(utter);
  };

  playBtn.addEventListener("click", speak);
  pauseBtn.addEventListener("click", () => {
    if (synth.speaking && !synth.paused) {
      synth.pause();
    }
  });
  resumeBtn.addEventListener("click", () => {
    if (synth.paused) {
      synth.resume();
    }
  });
  stopBtn.addEventListener("click", () => {
    synth.cancel();
    setStatus("Dihentikan.");
  });

  textInput.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      speak();
    }
  });
})();
