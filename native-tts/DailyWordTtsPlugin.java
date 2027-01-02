package io.github.biodunsoretire.dailyword365hybrid;

import android.Manifest;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;
import android.view.Window;
import android.view.WindowManager;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;

@CapacitorPlugin(name = "DailyWordTts", permissions = {
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
})
public class DailyWordTtsPlugin extends Plugin {
    private BroadcastReceiver stateReceiver;

    @Override
    public void load() {
        super.load();
        stateReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                JSObject state = new JSObject();
                state.put("status", intent.getStringExtra("status"));
                state.put("active", intent.getBooleanExtra("active", false));
                state.put("paused", intent.getBooleanExtra("paused", false));
                state.put("context", intent.getStringExtra("context"));
                state.put("needMore", intent.getBooleanExtra("needMore", false));
                state.put("label", intent.getStringExtra("label"));
                state.put("book", intent.getStringExtra("book"));
                state.put("chapter", intent.getIntExtra("chapter", 0));
                state.put("verse", intent.getIntExtra("verse", 0));
                state.put("index", intent.getIntExtra("index", 0));
                state.put("queueSize", intent.getIntExtra("queueSize", 0));
                state.put("rate", intent.getFloatExtra("rate", 1.0f));
                state.put("pitch", intent.getFloatExtra("pitch", 1.0f));
                state.put("voice", intent.getStringExtra("voice"));
                state.put("language", intent.getStringExtra("language"));
                state.put("repeatMode", intent.getStringExtra("repeatMode"));
                notifyListeners("state", state);
            }
        };
        IntentFilter filter = new IntentFilter(BackgroundTtsService.ACTION_TTS_STATE);
        ContextCompat.registerReceiver(getContext(), stateReceiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED);
        BackgroundTtsService.publishCurrentState(getContext());
    }

    @Override
    protected void handleOnDestroy() {
        if (stateReceiver != null) {
            try { getContext().unregisterReceiver(stateReceiver); } catch (Exception ignored) {}
            stateReceiver = null;
        }
        super.handleOnDestroy();
    }

    @PluginMethod
    public void setKeepScreenOn(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", false);
        runOnMainThread(() -> {
            try {
                if (getActivity() == null || getActivity().isFinishing()) {
                    call.reject("The Daily Word activity is not available for screen-awake control.");
                    return;
                }
                Window window = getActivity().getWindow();
                if (window == null) {
                    call.reject("The Android window is not available for screen-awake control.");
                    return;
                }
                if (enabled) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
                JSObject result = new JSObject();
                result.put("enabled", enabled);
                call.resolve(result);
            } catch (Exception error) {
                call.reject("Could not update Android screen-awake setting.", error);
            }
        });
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissionForAlias("notifications", call, "startAfterNotificationPermission");
            return;
        }
        startBackgroundAudio(call);
    }

    @PermissionCallback
    private void startAfterNotificationPermission(PluginCall call) {
        // Do not block Bible audio if the user declines notifications. Android may
        // then show the foreground-service notice only in its active-apps surface.
        startBackgroundAudio(call);
    }

    private void startBackgroundAudio(PluginCall call) {
        try {
            JSArray queue = call.getArray("queue");
            if (queue == null) queue = new JSArray();
            double requestedRate = call.getData().optDouble("rate", 1.0);
            double requestedPitch = call.getData().optDouble("pitch", 1.0);
            String voice = call.getData().optString("voice", "");
            String language = call.getData().optString("language", "en-US");
            boolean repeat = call.getData().optBoolean("repeat", false);
            String repeatMode = call.getData().optString("repeatMode", repeat ? "all" : "off");
            String title = call.getData().optString("title", "Daily Word 365 · Deep Study");
            String context = call.getData().optString("context", "deep-study");
            boolean refill = call.getData().optBoolean("refillEnabled", false);
            BackgroundTtsService.start(getContext(), queue.toString(), (float) requestedRate, (float) requestedPitch,
                    voice, language, repeat, title, context, refill);
            Intent repeatIntent = new Intent(getContext(), BackgroundTtsService.class);
            repeatIntent.setAction(BackgroundTtsService.ACTION_SET_REPEAT);
            repeatIntent.putExtra("mode", repeatMode);
            getContext().startService(repeatIntent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not start background Bible audio.", error);
        }
    }


    @PluginMethod
    public void setPlaybackSettings(PluginCall call) {
        try {
            Intent intent = new Intent(getContext(), BackgroundTtsService.class);
            intent.setAction(BackgroundTtsService.ACTION_UPDATE_SETTINGS);
            intent.putExtra("rate", (float) call.getData().optDouble("rate", 1.0));
            intent.putExtra("pitch", (float) call.getData().optDouble("pitch", 1.0));
            intent.putExtra("voice", call.getString("voice", ""));
            intent.putExtra("language", call.getString("language", "en-US"));
            getContext().startService(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not update active Bible audio settings.", error);
        }
    }

    @PluginMethod
    public void navigate(PluginCall call) {
        String direction = call.getString("direction", "next");
        if (!"next".equals(direction) && !"previous".equals(direction)) {
            call.reject("Navigation direction must be next or previous.");
            return;
        }
        Intent intent = new Intent(getContext(), BackgroundTtsService.class);
        intent.setAction(BackgroundTtsService.ACTION_NAVIGATE);
        intent.putExtra("direction", direction);
        getContext().startService(intent);
        call.resolve();
    }

    @PluginMethod
    public void setRepeatMode(PluginCall call) {
        String mode = call.getString("mode", "off");
        if (!"off".equals(mode) && !"verse".equals(mode)
                && !"chapter".equals(mode) && !"all".equals(mode)) {
            call.reject("Unsupported repeat mode.");
            return;
        }
        Intent intent = new Intent(getContext(), BackgroundTtsService.class);
        intent.setAction(BackgroundTtsService.ACTION_SET_REPEAT);
        intent.putExtra("mode", mode);
        getContext().startService(intent);
        call.resolve();
    }

    @PluginMethod
    public void append(PluginCall call) {
        JSArray queue = call.getArray("queue");
        sendQueueAction(BackgroundTtsService.ACTION_APPEND, queue);
        call.resolve();
    }

    @PluginMethod
    public void pause(PluginCall call) {
        sendAction(BackgroundTtsService.ACTION_PAUSE);
        call.resolve();
    }

    @PluginMethod
    public void resume(PluginCall call) {
        sendAction(BackgroundTtsService.ACTION_RESUME);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        sendAction(BackgroundTtsService.ACTION_STOP);
        call.resolve();
    }

    @PluginMethod
    public void refillFailed(PluginCall call) {
        sendAction(BackgroundTtsService.ACTION_REFILL_FAILED);
        call.resolve();
    }


    @PluginMethod
    public void getEngines(PluginCall call) {
        try {
            Context context = getContext();
            Intent query = new Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
            java.util.List<ResolveInfo> services = context.getPackageManager()
                    .queryIntentServices(query, PackageManager.MATCH_DEFAULT_ONLY);
            String systemDefault = Settings.Secure.getString(
                    context.getContentResolver(), Settings.Secure.TTS_DEFAULT_SYNTH);
            String preferred = context.getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                    .getString("engine_package", "");
            JSArray engines = new JSArray();
            for (ResolveInfo service : services) {
                if (service.serviceInfo == null) continue;
                JSObject item = new JSObject();
                String packageName = service.serviceInfo.packageName;
                CharSequence label = service.loadLabel(context.getPackageManager());
                item.put("packageName", packageName);
                item.put("name", label == null ? packageName : label.toString());
                item.put("isSystemDefault", packageName.equals(systemDefault));
                item.put("isPreferred", packageName.equals(preferred));
                engines.put(item);
            }
            JSObject result = new JSObject();
            result.put("engines", engines);
            result.put("systemDefaultPackage", systemDefault == null ? "" : systemDefault);
            result.put("preferredPackage", preferred);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not list Android text-to-speech engines.", error);
        }
    }


    @PluginMethod
    public void getVoices(PluginCall call) {
        String preferred = getContext().getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                .getString("engine_package", "");
        final TextToSpeech[] holder = new TextToSpeech[1];
        try {
            TextToSpeech.OnInitListener listener = status -> {
                TextToSpeech tts = holder[0];
                if (status != TextToSpeech.SUCCESS || tts == null) {
                    if (tts != null) tts.shutdown();
                    call.reject("The selected text-to-speech engine could not provide its voice list.");
                    return;
                }
                try {
                    JSArray voices = new JSArray();
                    java.util.Set<android.speech.tts.Voice> available = tts.getVoices();
                    if (available != null) {
                        for (android.speech.tts.Voice voice : available) {
                            JSObject item = new JSObject();
                            item.put("name", voice.getName());
                            item.put("languageTag", voice.getLocale() == null ? "" : voice.getLocale().toLanguageTag());
                            item.put("quality", voice.getQuality());
                            item.put("latency", voice.getLatency());
                            item.put("networkRequired", voice.isNetworkConnectionRequired());
                            voices.put(item);
                        }
                    }
                    JSObject result = new JSObject();
                    result.put("voices", voices);
                    result.put("enginePackage", preferred == null ? "" : preferred);
                    call.resolve(result);
                } catch (Exception error) {
                    call.reject("Could not read voices from the selected text-to-speech engine.", error);
                } finally {
                    tts.shutdown();
                }
            };
            holder[0] = preferred != null && !preferred.trim().isEmpty()
                    ? new TextToSpeech(getContext(), listener, preferred.trim())
                    : new TextToSpeech(getContext(), listener);
        } catch (Exception error) {
            call.reject("Could not query voices from the selected text-to-speech engine.", error);
        }
    }

    @PluginMethod
    public void setPreferredEngine(PluginCall call) {
        String packageName = call.getString("packageName", "").trim();
        try {
            if (!packageName.isEmpty()) {
                Intent query = new Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
                boolean found = false;
                for (ResolveInfo service : getContext().getPackageManager()
                        .queryIntentServices(query, PackageManager.MATCH_DEFAULT_ONLY)) {
                    if (service.serviceInfo != null && packageName.equals(service.serviceInfo.packageName)) {
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    call.reject("That text-to-speech engine is not currently installed and available.");
                    return;
                }
            }
            getContext().getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                    .edit().putString("engine_package", packageName).apply();
            JSObject result = new JSObject();
            result.put("packageName", packageName);
            result.put("appliesOnNextPlayback", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not save the preferred text-to-speech engine.", error);
        }
    }

    @PluginMethod
    public void resetPreferredEngine(PluginCall call) {
        try {
            // Commit synchronously so an immediately-started playback cannot read a stale override.
            boolean cleared = getContext().getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                    .edit().remove("engine_package").commit();
            if (!cleared) {
                call.reject("Android could not save the system-default TTS reset.");
                return;
            }
            String preferredAfterReset = getContext().getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                    .getString("engine_package", "");
            if (preferredAfterReset != null && !preferredAfterReset.isEmpty()) {
                call.reject("The saved TTS engine override is still present after reset.");
                return;
            }
            String systemDefault = Settings.Secure.getString(
                    getContext().getContentResolver(), Settings.Secure.TTS_DEFAULT_SYNTH);
            JSObject result = new JSObject();
            result.put("packageName", "");
            result.put("preferredPackage", preferredAfterReset == null ? "" : preferredAfterReset);
            result.put("systemDefaultPackage", systemDefault == null ? "" : systemDefault);
            result.put("resetVerified", true);
            result.put("appliesOnNextPlayback", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not reset to the phone's default text-to-speech engine.", error);
        }
    }

    @PluginMethod
    public void previewVoice(PluginCall call) {
        if (BackgroundTtsService.hasActivePlayback()) {
            call.reject("Stop current Bible audio before previewing another voice.");
            return;
        }
        String preferred = getContext().getSharedPreferences("dw365_tts_prefs", Context.MODE_PRIVATE)
                .getString("engine_package", "");
        String voiceName = call.getString("voice", "");
        String language = call.getString("language", "en-US");
        float rate = Math.max(0.5f, Math.min(2.0f, (float) call.getData().optDouble("rate", 1.0)));
        float pitch = Math.max(0.5f, Math.min(2.0f, (float) call.getData().optDouble("pitch", 1.0)));
        final TextToSpeech[] holder = new TextToSpeech[1];
        try {
            TextToSpeech.OnInitListener listener = status -> {
                TextToSpeech tts = holder[0];
                if (status != TextToSpeech.SUCCESS || tts == null) {
                    if (tts != null) tts.shutdown();
                    call.reject("The selected engine could not start a voice preview.");
                    return;
                }
                try {
                    tts.setLanguage(Locale.forLanguageTag(language));
                    tts.setSpeechRate(rate);
                    tts.setPitch(pitch);
                    if (voiceName != null && !voiceName.isEmpty() && tts.getVoices() != null) {
                        for (android.speech.tts.Voice voice : tts.getVoices()) {
                            if (voiceName.equals(voice.getName())) { tts.setVoice(voice); break; }
                        }
                    }
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String utteranceId) { }
                        @Override public void onDone(String utteranceId) { tts.shutdown(); }
                        @Override public void onError(String utteranceId) { tts.shutdown(); }
                    });
                    int result = tts.speak("This is a voice preview from Daily Word 365.",
                            TextToSpeech.QUEUE_FLUSH, null, "dw365-voice-preview");
                    if (result == TextToSpeech.ERROR) {
                        tts.shutdown();
                        call.reject("The selected voice could not speak the preview.");
                    } else {
                        JSObject response = new JSObject();
                        response.put("started", true);
                        call.resolve(response);
                    }
                } catch (Exception error) {
                    tts.shutdown();
                    call.reject("Voice preview failed.", error);
                }
            };
            holder[0] = preferred != null && !preferred.trim().isEmpty()
                    ? new TextToSpeech(getContext(), listener, preferred.trim())
                    : new TextToSpeech(getContext(), listener);
        } catch (Exception error) {
            call.reject("Could not start the selected voice preview.", error);
        }
    }

    @PluginMethod
    public void openEngineSettings(PluginCall call) {
        try {
            Intent settings = new Intent("com.android.settings.TTS_SETTINGS");
            settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (settings.resolveActivity(getContext().getPackageManager()) == null) {
                settings = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            }
            getContext().startActivity(settings);
            call.resolve();
        } catch (Exception error) {
            call.reject("Android text-to-speech settings could not be opened.", error);
        }
    }


    @PluginMethod
    public void getAppInfo(PluginCall call) {
        try {
            android.content.pm.PackageInfo info = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0);
            JSObject result = new JSObject();
            result.put("version", info.versionName == null ? "" : info.versionName);
            result.put("packageName", getContext().getPackageName());
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not read the installed Daily Word 365 version.", error);
        }
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                JSObject result = new JSObject();
                result.put("supported", false);
                result.put("reason", "Android 8.0 or later is required for the system pin-widget prompt.");
                call.resolve(result);
                return;
            }
            Context context = getContext();
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName provider = new ComponentName(context, DailyWordWidgetProvider.class);
            int[] installed = manager.getAppWidgetIds(provider);
            if (installed != null && installed.length > 0) {
                JSObject result = new JSObject();
                result.put("supported", true);
                result.put("alreadyAdded", true);
                result.put("requestAccepted", false);
                call.resolve(result);
                return;
            }
            android.content.SharedPreferences prefs = context.getSharedPreferences("daily_word_365_widget", Context.MODE_PRIVATE);
            long now = System.currentTimeMillis();
            long lastPrompt = prefs.getLong("pin_prompt_at", 0L);
            boolean force = call.getBoolean("force", false);
            if (!force && lastPrompt > 0L && now >= lastPrompt && now - lastPrompt < 7L * 24L * 60L * 60L * 1000L) {
                JSObject result = new JSObject();
                result.put("supported", true);
                result.put("alreadyAdded", false);
                result.put("cooldown", true);
                result.put("requestAccepted", false);
                call.resolve(result);
                return;
            }
            boolean accepted = manager.requestPinAppWidget(provider, (Bundle) null, (PendingIntent) null);
            // Cool down even when the launcher declines the request, preventing a prompt loop on unsupported launchers.
            prefs.edit().putLong("pin_prompt_at", now).apply();
            JSObject result = new JSObject();
            result.put("supported", true);
            result.put("alreadyAdded", false);
            result.put("requestAccepted", accepted);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Android could not request the Daily Word 365 home-screen widget.", error);
        }
    }

    @PluginMethod
    public void updateWidget(PluginCall call) {
        try {
            getContext().getSharedPreferences(DailyWordWidgetProvider.PREFS, Context.MODE_PRIVATE)
                    .edit()
                    .putString("reading", call.getData().optString("reading", ""))
                    .putString("study", call.getData().optString("study", ""))
                    .putString("memoryReference", call.getData().optString("memoryReference", ""))
                    .putString("memoryVerse", call.getData().optString("memoryVerse", ""))
                    .putString("theme", call.getData().optString("theme", "white"))
                    .apply();
            DailyWordWidgetProvider.refresh(getContext());
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not update the Daily Word home-screen widget.", error);
        }
    }

    @PluginMethod
    public void getState(PluginCall call) {
        BackgroundTtsService.publishCurrentState(getContext());
        JSObject result = new JSObject();
        result.put("available", true);
        call.resolve(result);
    }

    private void runOnMainThread(Runnable action) {
        if (getActivity() != null) getActivity().runOnUiThread(action);
        else action.run();
    }

    private void sendAction(String action) {
        Intent intent = new Intent(getContext(), BackgroundTtsService.class);
        intent.setAction(action);
        getContext().startService(intent);
    }

    private void sendQueueAction(String action, JSONArray queue) {
        Intent intent = new Intent(getContext(), BackgroundTtsService.class);
        intent.setAction(action);
        intent.putExtra("queue", queue == null ? "[]" : queue.toString());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) getContext().startForegroundService(intent);
        else getContext().startService(intent);
    }
}
