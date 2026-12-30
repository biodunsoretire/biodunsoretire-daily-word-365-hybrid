package io.github.biodunsoretire.dailyword365hybrid;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.view.Window;
import android.view.WindowManager;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;

@CapacitorPlugin(name = "DailyWordTts")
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
        try {
            JSArray queue = call.getArray("queue");
            if (queue == null) queue = new JSArray();
            double requestedRate = call.getData().optDouble("rate", 1.0);
            String voice = call.getData().optString("voice", "");
            String language = call.getData().optString("language", "en-US");
            boolean repeat = call.getData().optBoolean("repeat", false);
            String title = call.getData().optString("title", "Daily Word 365 · Deep Study");
            String context = call.getData().optString("context", "deep-study");
            boolean refill = call.getData().optBoolean("refillEnabled", false);
            BackgroundTtsService.start(getContext(), queue.toString(), (float) requestedRate,
                    voice, language, repeat, title, context, refill);
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not start background Bible audio.", error);
        }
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
