import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const [controller, reader, deepStudy, programme, plugin, service, html] = await Promise.all([
  read("../tts-control-centre.js"),
  read("../independent-bible-reader.js"),
  read("../deep-study-reader.js"),
  read("../programme-ui.js"),
  read("../../native-tts/DailyWordTtsPlugin.java"),
  read("../../native-tts/BackgroundTtsService.java"),
  read("../index.html")
]);

test("shared TTS controller loads before the three reading sections", () => {
  const controllerIndex = html.indexOf('src="./tts-control-centre.js"');
  assert.ok(controllerIndex >= 0);
  for (const section of ['src="./deep-study-reader.js"', 'src="./programme-ui.js"', 'src="./independent-bible-reader.js"']) {
    assert.ok(controllerIndex < html.indexOf(section), "TTS controller must load before " + section);
  }
});

test("Bible Reader, Reading Plan and Deep Study inherit shared TTS preferences", () => {
  assert.match(reader, /DW365TtsControl\?\.withPreferences\(audioOptions\)/);
  assert.match(deepStudy, /DW365TtsControl\?\.withPreferences\(audioOptions\)/);
  assert.match(programme, /DW365TtsControl\?\.withPreferences\(audioOptions\)/);
  assert.match(controller, /dw365-tts-preferences-v1/);
});

test("native bridge supports installed engines, voice discovery and preview", () => {
  assert.match(plugin, /public void getEngines\(PluginCall call\)/);
  assert.match(plugin, /public void setPreferredEngine\(PluginCall call\)/);
  assert.match(plugin, /public void getVoices\(PluginCall call\)/);
  assert.match(plugin, /public void previewVoice\(PluginCall call\)/);
  assert.match(plugin, /public void openEngineSettings\(PluginCall call\)/);
  assert.match(service, /new TextToSpeech\(this, this, preferredEngine\.trim\(\)\)/);
  assert.match(service, /falling back to Android default/);
});

test("active playback settings preserve the current utterance and expose navigation/repeat", () => {
  assert.match(plugin, /public void setPlaybackSettings\(PluginCall call\)/);
  assert.match(plugin, /public void navigate\(PluginCall call\)/);
  assert.match(plugin, /public void setRepeatMode\(PluginCall call\)/);
  assert.match(service, /utteranceId\.equals\(activeUtteranceId\)/);
  assert.match(service, /currentOffset/);
  assert.match(service, /"verse"\.equals\(repeatMode\)/);
  assert.match(service, /"chapter"\.equals\(repeatMode\)/);
});

test("auto-continue preference controls continuous chapter preloading and queue refill", () => {
  assert.match(controller, /autoContinue: saved\.autoContinue !== false/);
  assert.match(controller, /dw365-tts-auto-continue/);
  assert.match(reader, /continueAcrossChapters = mode === "continuous" && autoContinue/);
  assert.match(reader, /refillEnabled:continueAcrossChapters/);
});


test("persistent Android audio notification remains alongside the floating dock", () => {
  assert.match(service, /startForeground\(NOTIFICATION_ID/);
  assert.match(service, /Notification\.MediaStyle\(\)/);
  assert.match(service, /setOngoing\(!stopping\)/);
  assert.match(service, /ACTION_PAUSE/);
  assert.match(service, /ACTION_RESUME/);
  assert.match(service, /ACTION_STOP/);
  assert.match(service, /setForegroundServiceBehavior/);
});

test("TTS control centre can reset the preferred engine to the phone system default", () => {
  assert.match(plugin, /public void resetPreferredEngine\(PluginCall call\)/);
  assert.match(plugin, /edit\(\)\.remove\("engine_package"\)/);
  assert.match(plugin, /edit\(\)\.remove\("engine_package"\)\.commit\(\)/);
  assert.match(plugin, /put\("resetVerified", true\)/);
  assert.match(controller, /result\.resetVerified/);
  assert.match(controller, /dw365-tts-reset-engine/);
  assert.match(controller, /plugin\.resetPreferredEngine\(\)/);
  assert.match(controller, /preferences\.rate = defaults\.rate/);
  assert.match(controller, /preferences\.pitch = defaults\.pitch/);
  assert.match(controller, /syncControls\(\)/);
  assert.match(controller, /Restore all TTS voice settings to defaults/);
  assert.match(controller, /Reset complete\. New playback will use the phone's default TTS engine\./);
});


test("Android requests notification permission before starting background Bible audio", () => {
  assert.match(plugin, /@Permission\(alias = "notifications"/);
  assert.match(plugin, /requestPermissionForAlias\("notifications", call, "startAfterNotificationPermission"\)/);
  assert.match(plugin, /@PermissionCallback/);
  assert.match(plugin, /startBackgroundAudio\(call\)/);
});
