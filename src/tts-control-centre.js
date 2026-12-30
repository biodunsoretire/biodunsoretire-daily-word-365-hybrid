(() => {
  "use strict";
  const plugin = window.Capacitor?.Plugins?.DailyWordTts || null;
  const STORAGE_KEY = "dw365-tts-preferences-v1";
  const defaults = { rate: 1, pitch: 1, voice: "", language: "", repeatMode: "off", autoContinue: true };
  const readPreferences = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { ...defaults, ...saved,
        rate: Math.max(.5, Math.min(2, Number(saved.rate) || 1)),
        pitch: Math.max(.5, Math.min(2, Number(saved.pitch) || 1)),
        repeatMode: ["off", "verse", "chapter", "all"].includes(saved.repeatMode) ? saved.repeatMode : "off",
      autoContinue: saved.autoContinue !== false
      };
    } catch { return { ...defaults }; }
  };
  let preferences = readPreferences();
  let playback = { active: false, paused: false, index: 0, queueSize: 0 };
  let expanded = false;
  let pendingEngineChange = false;
  let settingsTimer = null;
  let enginesLoaded = false;
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch {} };
  window.DW365TtsControl = {
    getPreferences: () => ({ ...preferences }),
    withPreferences: options => ({
      ...options,
      rate: preferences.rate,
      pitch: preferences.pitch,
      voice: preferences.voice,
      language: preferences.language || options.language || "en-US",
      repeatMode: options.repeat ? "all" : preferences.repeatMode,
      autoContinue: preferences.autoContinue
    })
  };
  if (!plugin) return;

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "./tts-control-centre.css";
  document.head.append(style);

  const dock = document.createElement("section");
  dock.id = "dw365-tts-dock";
  dock.className = "dw365-tts-dock";
  dock.hidden = true;
  dock.setAttribute("aria-label", "Bible audio controls");
  dock.innerHTML = `
    <div class="dw365-tts-compact">
      <div class="dw365-tts-now" aria-live="polite"><strong id="dw365-tts-label">Bible audio</strong><small id="dw365-tts-status">Preparing…</small></div>
      <button type="button" class="dw365-tts-icon" id="dw365-tts-prev" aria-label="Previous verse">‹</button>
      <button type="button" class="dw365-tts-icon dw365-tts-primary" id="dw365-tts-toggle" aria-label="Pause audio">Ⅱ</button>
      <button type="button" class="dw365-tts-icon" id="dw365-tts-next" aria-label="Next verse">›</button>
      <button type="button" class="dw365-tts-icon" id="dw365-tts-stop" aria-label="Stop audio">■</button>
      <button type="button" class="dw365-tts-icon" id="dw365-tts-expand" aria-expanded="false" aria-label="Open audio settings">⌃</button>
    </div>
    <div class="dw365-tts-settings" id="dw365-tts-settings" hidden>
      <div class="dw365-tts-setting-head"><strong>Audio settings</strong><button type="button" id="dw365-tts-close" class="dw365-tts-text-button">Close</button></div>
      <label for="dw365-tts-engine">Text-to-speech engine</label>
      <select id="dw365-tts-engine"><option value="">System default</option></select>
      <button type="button" id="dw365-tts-reset-engine" class="dw365-tts-manage">Restore all TTS voice settings to defaults</button>
      <button type="button" id="dw365-tts-manage" class="dw365-tts-manage">Install / manage engines in Android</button>
      <p class="dw365-tts-hint" id="dw365-tts-engine-note">Engine changes apply to the next playback session.</p>
      <label for="dw365-tts-voice">Voice and language</label>
      <select id="dw365-tts-voice"><option value="">Engine default voice</option></select>
      <button type="button" id="dw365-tts-preview" class="dw365-tts-manage">Preview selected voice</button>
      <label for="dw365-tts-rate">Speech rate <output id="dw365-tts-rate-value">1.00×</output></label>
      <input id="dw365-tts-rate" type="range" min="0.5" max="2" step="0.05">
      <label for="dw365-tts-pitch">Pitch <output id="dw365-tts-pitch-value">1.00×</output></label>
      <input id="dw365-tts-pitch" type="range" min="0.5" max="2" step="0.05">
      <label for="dw365-tts-repeat">Repeat mode</label>
      <label class="dw365-tts-check"><input id="dw365-tts-auto-continue" type="checkbox"> Auto-continue to the next chapter in continuous reading</label>
      <select id="dw365-tts-repeat">
        <option value="off">Off</option><option value="verse">Current verse</option>
        <option value="chapter">Current chapter</option><option value="all">Entire queue</option>
      </select>
      <p class="dw365-tts-hint" id="dw365-tts-availability">Voice and language availability depends on the selected Android engine.</p>
    </div>`;
  document.body.append(dock);
  const launcher = document.createElement("button");
  launcher.type = "button"; launcher.id = "dw365-tts-settings-launcher";
  launcher.className = "dw365-tts-launcher"; launcher.textContent = "♪";
  launcher.setAttribute("aria-label", "Open Bible audio settings");
  document.body.append(launcher);
  const $ = id => document.getElementById(id);
  const label = $("dw365-tts-label"), status = $("dw365-tts-status");
  const toggle = $("dw365-tts-toggle"), prev = $("dw365-tts-prev"), next = $("dw365-tts-next");
  const settings = $("dw365-tts-settings"), expand = $("dw365-tts-expand");
  const engineSelect = $("dw365-tts-engine"), voiceSelect = $("dw365-tts-voice");
  const rateInput = $("dw365-tts-rate"), pitchInput = $("dw365-tts-pitch"), repeatSelect = $("dw365-tts-repeat");
  const previewButton = $("dw365-tts-preview"), autoContinueInput = $("dw365-tts-auto-continue");
  const rateValue = $("dw365-tts-rate-value"), pitchValue = $("dw365-tts-pitch-value");
  const setExpanded = value => {
    expanded = value; settings.hidden = !value; expand.setAttribute("aria-expanded", String(value));
    expand.textContent = value ? "⌄" : "⌃";
    if (value) { dock.hidden = false; launcher.hidden = true; }
    else if (!playback.active) { dock.hidden = true; launcher.hidden = false; }
  };
  const updateSliderLabels = () => {
    rateValue.value = Number(rateInput.value).toFixed(2) + "×";
    pitchValue.value = Number(pitchInput.value).toFixed(2) + "×";
  };
  const syncControls = () => {
    rateInput.value = String(preferences.rate); pitchInput.value = String(preferences.pitch);
    repeatSelect.value = preferences.repeatMode; autoContinueInput.checked = preferences.autoContinue !== false; updateSliderLabels();
  };
  const applyLiveSettings = async () => {
    if (!playback.active) return;
    try {
      await plugin.setPlaybackSettings({ rate: preferences.rate, pitch: preferences.pitch, voice: pendingEngineChange ? (playback.voice || "") : preferences.voice, language: pendingEngineChange ? (playback.language || "en-US") : preferences.language });
      await plugin.setRepeatMode({ mode: preferences.repeatMode });
    } catch (error) { $("dw365-tts-availability").textContent = error?.message || "Audio settings could not be applied."; }
  };
  const refreshVoices = async () => {
    voiceSelect.replaceChildren(new Option("Engine default voice", ""));
    try {
      const result = await plugin.getVoices();
      (result.voices || []).sort((a,b) => String(a.languageTag).localeCompare(String(b.languageTag)) || String(a.name).localeCompare(String(b.name))).forEach(voice => {
        const labelText = voice.name + (voice.languageTag ? " · " + voice.languageTag : "") + (voice.networkRequired ? " · online" : "");
        voiceSelect.add(new Option(labelText, voice.name));
      });
      voiceSelect.value = [...voiceSelect.options].some(option => option.value === preferences.voice) ? preferences.voice : "";
      if (!voiceSelect.value && preferences.voice) { preferences.voice = ""; save(); }
      $("dw365-tts-availability").textContent = result.voices?.length ? result.voices.length + " installed voices reported by this engine." : "This engine did not report any selectable voices.";
    } catch (error) {
      $("dw365-tts-availability").textContent = error?.message || "Voice list is unavailable for this engine.";
    }
  };
  const refreshEngines = async () => {
    try {
      const result = await plugin.getEngines();
      const selected = result.preferredPackage || "";
      engineSelect.replaceChildren(new Option("System default", ""));
      (result.engines || []).sort((a,b) => String(a.name).localeCompare(String(b.name))).forEach(engine => {
        engineSelect.add(new Option(engine.name + (engine.isSystemDefault ? " · system default" : ""), engine.packageName));
      });
      engineSelect.value = selected;
      if (selected && !engineSelect.value) engineSelect.value = "";
      await refreshVoices();
      enginesLoaded = true;
    } catch (error) { $("dw365-tts-engine-note").textContent = error?.message || "Installed engines could not be listed."; }
  };
  const onState = state => {
    if (!state) return;
    if (state.status === "Stopped" || state.status === "Finished reading") pendingEngineChange = false;
    playback = { ...playback, ...state, active: Boolean(state.active) };
    if (playback.active || playback.paused) {
      dock.hidden = false;
      launcher.hidden = true;
      label.textContent = state.label || "Daily Word 365 · Bible audio";
      status.textContent = state.paused ? "Paused" : (state.status || "Playing");
      toggle.textContent = state.paused ? "▶" : "Ⅱ";
      toggle.setAttribute("aria-label", state.paused ? "Resume audio" : "Pause audio");
      previewButton.disabled = true;
      prev.disabled = Number(state.index || 0) <= 0;
      next.disabled = Number(state.index || 0) >= Number(state.queueSize || 0) - 1;
    } else if (state.status === "Stopped" || state.status === "Finished reading" || state.active === false) {
      previewButton.disabled = false;
      if (expanded) { dock.hidden = false; launcher.hidden = true; }
      else { dock.hidden = true; launcher.hidden = false; }
    }
  };
  plugin.addListener?.("state", onState);
  $("dw365-tts-toggle").addEventListener("click", async () => {
    try { if (playback.paused) await plugin.resume(); else await plugin.pause(); }
    catch (error) { status.textContent = error?.message || "Playback control failed."; }
  });
  prev.addEventListener("click", () => plugin.navigate({ direction: "previous" }).catch(error => { status.textContent = error?.message || "Previous verse unavailable."; }));
  next.addEventListener("click", () => plugin.navigate({ direction: "next" }).catch(error => { status.textContent = error?.message || "Next verse unavailable."; }));
  $("dw365-tts-stop").addEventListener("click", () => plugin.stop().catch(() => {}));
  expand.addEventListener("click", () => { const opening = !expanded; setExpanded(opening); if (opening && !enginesLoaded) void refreshEngines(); });
  launcher.addEventListener("click", () => { setExpanded(true); if (!enginesLoaded) void refreshEngines(); });
  $("dw365-tts-close").addEventListener("click", () => setExpanded(false));
  $("dw365-tts-manage").addEventListener("click", () => plugin.openEngineSettings().catch(error => { $("dw365-tts-engine-note").textContent = error?.message || "Android TTS settings could not be opened."; }));
  $("dw365-tts-reset-engine").addEventListener("click", async () => {
    const resetButton = $("dw365-tts-reset-engine");
    resetButton.disabled = true;
    try {
      const result = await plugin.resetPreferredEngine();
      preferences.voice = "";
      preferences.language = "";
      preferences.rate = defaults.rate;
      preferences.pitch = defaults.pitch;
      save();
      syncControls();
      pendingEngineChange = playback.active;
      await refreshEngines();
      engineSelect.value = "";
      $("dw365-tts-engine-note").textContent = playback.active
        ? "Reset saved. Stop the current audio and start again to use the phone's default TTS engine."
        : "Reset complete. New playback will use the phone's default TTS engine.";
      const selected = [...engineSelect.options].find(option => option.value === result.systemDefaultPackage);
      if (selected && selected.value) $("dw365-tts-engine-note").textContent += " Current system engine: " + selected.textContent.replace(/\s*·\s*system default$/, "") + ".";
      if (!result.resetVerified || result.preferredPackage) {
        $("dw365-tts-engine-note").textContent = "Reset could not be verified. Please retry.";
        throw new Error("The phone-default TTS reset was not verified.");
      }
    } catch (error) {
      $("dw365-tts-engine-note").textContent = error?.message || "Could not reset the TTS engine.";
    } finally {
      resetButton.disabled = false;
    }
  });

  previewButton.addEventListener("click", async () => {
    previewButton.disabled = true;
    try {
      await plugin.previewVoice({ voice: preferences.voice, language: preferences.language || playback.language || "en-US", rate: preferences.rate, pitch: preferences.pitch });
      $("dw365-tts-availability").textContent = "Voice preview started.";
      setTimeout(() => { previewButton.disabled = Boolean(playback.active); }, 4500);
    } catch (error) {
      $("dw365-tts-availability").textContent = error?.message || "Voice preview could not be started.";
      previewButton.disabled = Boolean(playback.active);
    }
  });
  autoContinueInput.addEventListener("change", () => { preferences.autoContinue = autoContinueInput.checked; save(); });
  engineSelect.addEventListener("change", async () => {
    try {
      await plugin.setPreferredEngine({ packageName: engineSelect.value });
      pendingEngineChange = playback.active;
      preferences.voice = ""; preferences.language = ""; save();
      $("dw365-tts-engine-note").textContent = "Saved. Stop the current audio, then start playback again to use this engine.";
      await refreshVoices();
    } catch (error) { $("dw365-tts-engine-note").textContent = error?.message || "Engine selection failed."; }
  });
  voiceSelect.addEventListener("change", () => {
    preferences.voice = voiceSelect.value;
    const selected = [...voiceSelect.options].find(option => option.value === voiceSelect.value);
    const lang = selected?.textContent?.match(/·\s*([a-z]{2,3}(?:-[A-Za-z0-9]+)*)/);
    preferences.language = lang?.[1] || "";
    save(); void applyLiveSettings();
  });
  const scheduleLiveSettings = () => { clearTimeout(settingsTimer); settingsTimer = setTimeout(() => { void applyLiveSettings(); }, 250); };
  rateInput.addEventListener("input", () => { preferences.rate = Number(rateInput.value); updateSliderLabels(); save(); scheduleLiveSettings(); });
  pitchInput.addEventListener("input", () => { preferences.pitch = Number(pitchInput.value); updateSliderLabels(); save(); scheduleLiveSettings(); });
  repeatSelect.addEventListener("change", () => { preferences.repeatMode = repeatSelect.value; save(); void applyLiveSettings(); });
  syncControls();
  plugin.getState?.().catch(() => {});
})();
