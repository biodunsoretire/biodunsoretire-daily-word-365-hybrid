package io.github.biodunsoretire.dailyword365hybrid;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class BackgroundTtsService extends Service implements TextToSpeech.OnInitListener {
    public static final String ACTION_START = "io.github.biodunsoretire.dailyword365hybrid.tts.START";
    public static final String ACTION_PAUSE = "io.github.biodunsoretire.dailyword365hybrid.tts.PAUSE";
    public static final String ACTION_RESUME = "io.github.biodunsoretire.dailyword365hybrid.tts.RESUME";
    public static final String ACTION_STOP = "io.github.biodunsoretire.dailyword365hybrid.tts.STOP";
    public static final String ACTION_APPEND = "io.github.biodunsoretire.dailyword365hybrid.tts.APPEND";
    public static final String ACTION_REFILL_FAILED = "io.github.biodunsoretire.dailyword365hybrid.tts.REFILL_FAILED";
    public static final String ACTION_UPDATE_SETTINGS = "io.github.biodunsoretire.dailyword365hybrid.tts.UPDATE_SETTINGS";
    public static final String ACTION_NAVIGATE = "io.github.biodunsoretire.dailyword365hybrid.tts.NAVIGATE";
    public static final String ACTION_SET_REPEAT = "io.github.biodunsoretire.dailyword365hybrid.tts.SET_REPEAT";
    private static final String CHANNEL_ID = "dw365_hybrid_background_tts";
    private static final int NOTIFICATION_ID = 36511;
    private static final String TAG = "DailyWordTTS";
    public static final String ACTION_TTS_STATE = "io.github.biodunsoretire.dailyword365hybrid.tts.STATE";
    private static BackgroundTtsService instance;
    private String currentStatus = "Preparing audio…";

    private final List<SpeechItem> queue = new ArrayList<>();
    private TextToSpeech engine;
    private boolean usingPreferredEngine = false;
    private PowerManager.WakeLock wakeLock;
    private int index = 0;
    private int currentOffset = 0;
    private int utteranceBaseOffset = 0;
    private String currentText = "";
    private String activeUtteranceId = "";
    private String repeatMode = "off";
    private String voiceName = "";
    private String languageTag = "en-US";
    private String title = "Daily Word 365";
    private String currentContext = "reader";
    private float rate = 1.0f;
    private float pitch = 1.0f;
    private boolean repeat = false;
    private boolean paused = false;
    private boolean initialized = false;
    private boolean stopping = false;
    private boolean refillEnabled = false;
    private boolean refillRequested = false;
    private boolean refillFailed = false;
    private static final int REFILL_REMAINING_THRESHOLD = 80;

    private static final class SpeechItem {
        final String text;
        final String label;
        final String book;
        final int chapter;
        final int verse;
        SpeechItem(String text, String label, String book, int chapter, int verse) {
            this.text = text; this.label = label; this.book = book;
            this.chapter = chapter; this.verse = verse;
        }
    }

    public static void start(Context appContext, String queueJson, float rate, float pitch,
                             String voiceName, String languageTag, boolean repeat, String title, String sectionContext,
                             boolean refillEnabled) {
        Intent intent = new Intent(appContext, BackgroundTtsService.class);
        intent.setAction(ACTION_START);
        intent.putExtra("queue", queueJson);
        intent.putExtra("rate", rate);
        intent.putExtra("pitch", pitch);
        intent.putExtra("voice", voiceName);
        intent.putExtra("language", languageTag);
        intent.putExtra("repeat", repeat);
        intent.putExtra("title", title);
        intent.putExtra("context", sectionContext);
        intent.putExtra("refillEnabled", refillEnabled);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) appContext.startForegroundService(intent);
        else appContext.startService(intent);
    }

    @Override public void onCreate() {
        super.onCreate();
        instance = this;
        createNotificationChannel();
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "DailyWord365:TTS");
        wakeLock.setReferenceCounted(false);
        String preferredEngine = getSharedPreferences("dw365_tts_prefs", MODE_PRIVATE)
                .getString("engine_package", "");
        if (preferredEngine != null && !preferredEngine.trim().isEmpty()) {
            try {
                engine = new TextToSpeech(this, this, preferredEngine.trim());
                usingPreferredEngine = true;
            } catch (Exception error) {
                Log.w(TAG, "Preferred TTS engine could not be created; using Android default.", error);
                usingPreferredEngine = false;
                engine = new TextToSpeech(this, this);
            }
        } else {
            engine = new TextToSpeech(this, this);
        }
        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String utteranceId) { }
            @Override public void onDone(String utteranceId) {
                if (paused || stopping || !utteranceId.equals(activeUtteranceId)) return;
                activeUtteranceId = "";
                if ("verse".equals(repeatMode)) {
                    currentOffset = 0;
                } else if ("chapter".equals(repeatMode) && index >= 0 && index < queue.size()) {
                    SpeechItem current = queue.get(index);
                    int next = index + 1;
                    if (next >= queue.size() || !sameChapter(current, queue.get(next))) {
                        while (index > 0 && sameChapter(current, queue.get(index - 1))) index--;
                    } else {
                        index = next;
                    }
                    currentOffset = 0;
                } else {
                    index++;
                    currentOffset = 0;
                }
                currentText = "";
                beginCurrent();
            }
            @Override public void onError(String utteranceId) {
                if (paused || stopping || !utteranceId.equals(activeUtteranceId)) return;
                activeUtteranceId = "";
                index++;
                currentOffset = 0;
                currentText = "";
                beginCurrent();
            }
            @Override public void onRangeStart(String utteranceId, int start, int end, int frame) {
                if (!paused && !stopping && utteranceId.equals(activeUtteranceId)) currentOffset = utteranceBaseOffset + Math.max(0, start);
            }
        });
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) return START_STICKY;
        String action = intent.getAction();
        if (ACTION_START.equals(action)) {
            parseQueue(intent.getStringExtra("queue"));
            rate = clamp(intent.getFloatExtra("rate", 1.0f), 0.5f, 2.0f);
            pitch = clamp(intent.getFloatExtra("pitch", 1.0f), 0.5f, 2.0f);
            voiceName = safe(intent.getStringExtra("voice"));
            languageTag = safeOr(intent.getStringExtra("language"), "en-US");
            repeat = intent.getBooleanExtra("repeat", false);
            title = safeOr(intent.getStringExtra("title"), "Daily Word 365");
            currentContext = safeOr(intent.getStringExtra("context"), "reader");
            refillEnabled = intent.getBooleanExtra("refillEnabled", false);
            refillRequested = false;
            refillFailed = false;
            paused = false;
            stopping = false;
            index = 0;
            currentOffset = 0;
            startAsForeground();
            if (initialized) beginCurrent();
        } else if (ACTION_PAUSE.equals(action)) {
            pausePlayback();
        } else if (ACTION_RESUME.equals(action)) {
            resumePlayback();
        } else if (ACTION_APPEND.equals(action)) {
            appendQueue(intent.getStringExtra("queue"));
        } else if (ACTION_REFILL_FAILED.equals(action)) {
            refillFailed = true;
            if (index >= queue.size()) finishPlayback();
        } else if (ACTION_STOP.equals(action)) {
            stopPlayback();
        } else if (ACTION_UPDATE_SETTINGS.equals(action)) {
            updatePlaybackSettings(intent);
        } else if (ACTION_NAVIGATE.equals(action)) {
            navigate(intent.getStringExtra("direction"));
        } else if (ACTION_SET_REPEAT.equals(action)) {
            setRepeatMode(intent.getStringExtra("mode"));
        }
        return START_STICKY;
    }

    private void parseQueue(String raw) {
        queue.clear();
        try {
            JSONArray values = new JSONArray(raw == null ? "[]" : raw);
            for (int i = 0; i < values.length(); i++) {
                JSONObject item = values.optJSONObject(i);
                if (item == null) continue;
                String text = item.optString("text", "").trim();
                if (!text.isEmpty()) queue.add(new SpeechItem(text, item.optString("label", "Verse " + (i + 1)),
                        item.optString("book", ""), item.optInt("chapter", 0), item.optInt("verse", 0)));
            }
        } catch (Exception e) {
            Log.e(TAG, "Invalid speech queue", e);
        }
    }

    private void appendQueue(String raw) {
        int before = queue.size();
        try {
            JSONArray values = new JSONArray(raw == null ? "[]" : raw);
            for (int i = 0; i < values.length(); i++) {
                JSONObject item = values.optJSONObject(i);
                if (item == null) continue;
                String text = item.optString("text", "").trim();
                if (!text.isEmpty()) queue.add(new SpeechItem(text, item.optString("label", "Verse " + (before + i + 1)),
                        item.optString("book", ""), item.optInt("chapter", 0), item.optInt("verse", 0)));
            }
        } catch (Exception e) { Log.e(TAG, "Invalid appended speech queue", e); }
        if (queue.size() > before) {
            refillRequested = false;
            refillFailed = false;
            updateNotification(paused ? "Paused" : "More chapters loaded");
            if (!paused && index >= before && initialized) beginCurrent();
        }
    }

    @Override public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) {
            if (usingPreferredEngine) {
                Log.w(TAG, "Preferred TTS engine failed to initialize; falling back to Android default.");
                usingPreferredEngine = false;
                if (engine != null) engine.shutdown();
                engine = new TextToSpeech(this, this);
                return;
            }
            Log.e(TAG, "Android TextToSpeech initialization failed: " + status);
            stopPlayback();
            return;
        }
        initialized = true;
        configureVoice();
        if (!queue.isEmpty() && !paused && !stopping) beginCurrent();
    }

    private void configureVoice() {
        if (engine == null) return;
        Locale locale = Locale.forLanguageTag(languageTag);
        engine.setLanguage(locale);
        engine.setSpeechRate(rate);
        engine.setPitch(pitch);
        if (!voiceName.isEmpty()) {
            Set<Voice> voices = engine.getVoices();
            if (voices != null) {
                for (Voice voice : voices) {
                    if (voiceName.equalsIgnoreCase(voice.getName())) {
                        engine.setVoice(voice);
                        return;
                    }
                }
            }
        }
        // Browser voice names are not always Android engine voice names. Fall back
        // to a voice for the requested language rather than failing playback.
        Set<Voice> voices = engine.getVoices();
        if (voices != null) {
            String wanted = locale.getLanguage();
            for (Voice voice : voices) {
                if (voice.getLocale() != null && wanted.equalsIgnoreCase(voice.getLocale().getLanguage())) {
                    engine.setVoice(voice);
                    return;
                }
            }
        }
    }

    private void beginCurrent() {
        if (!initialized || paused || stopping) return;
        if (index >= queue.size()) {
            if (repeat && !queue.isEmpty()) index = 0;
            else if (refillEnabled && !refillFailed) {
                requestMoreChapters();
                updateNotification("Waiting for next chapters…");
                return;
            } else { finishPlayback(); return; }
        }
        if (refillEnabled && !refillRequested && !refillFailed && queue.size() - index <= REFILL_REMAINING_THRESHOLD) requestMoreChapters();
        SpeechItem item = queue.get(index);
        currentText = item.text;
        if (currentOffset >= currentText.length()) currentOffset = 0;
        utteranceBaseOffset = Math.max(0, currentOffset);
        String remaining = currentText.substring(utteranceBaseOffset);
        if (remaining.trim().isEmpty()) {
            index++;
            currentOffset = 0;
            beginCurrent();
            return;
        }
        acquireWakeLock();
        updateNotification("Reading " + item.label);
        String utteranceId = "dw365-" + index + "-" + System.nanoTime();
        activeUtteranceId = utteranceId;
        engine.setSpeechRate(rate);
        engine.setPitch(pitch);
        engine.speak(remaining, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
    }


    private static boolean sameChapter(SpeechItem first, SpeechItem second) {
        return first != null && second != null
                && first.chapter == second.chapter
                && first.book.equalsIgnoreCase(second.book);
    }

    private void updatePlaybackSettings(Intent intent) {
        rate = clamp(intent.getFloatExtra("rate", rate), 0.5f, 2.0f);
        pitch = clamp(intent.getFloatExtra("pitch", pitch), 0.5f, 2.0f);
        String requestedVoice = intent.getStringExtra("voice");
        if (requestedVoice != null) voiceName = safe(requestedVoice);
        languageTag = safeOr(intent.getStringExtra("language"), languageTag);
        if (engine == null || !initialized) return;
        if (!paused && !stopping && index < queue.size()) {
            activeUtteranceId = "";
            engine.stop();
            configureVoice();
            beginCurrent();
        } else {
            configureVoice();
        }
    }

    private void navigate(String direction) {
        if (queue.isEmpty() || stopping) return;
        int target = "previous".equalsIgnoreCase(direction) ? index - 1 : index + 1;
        target = Math.max(0, Math.min(queue.size() - 1, target));
        if (target == index) return;
        activeUtteranceId = "";
        if (engine != null) engine.stop();
        index = target;
        currentOffset = 0;
        currentText = "";
        if (!paused) beginCurrent();
        else updateNotification("Paused · " + queue.get(index).label);
    }

    private void setRepeatMode(String mode) {
        String selected = safeOr(mode, "off").toLowerCase(Locale.ROOT);
        if (!"off".equals(selected) && !"verse".equals(selected)
                && !"chapter".equals(selected) && !"all".equals(selected)) selected = "off";
        repeatMode = selected;
        repeat = "all".equals(selected);
        broadcastState(currentStatus, !stopping && !queue.isEmpty());
    }

    private void requestMoreChapters() {
        if (!refillEnabled || refillRequested || refillFailed || stopping) return;
        refillRequested = true;
        broadcastState("Loading next chapters…", true, true);
    }

    private void finishPlayback() {
        updateNotification("Finished reading");
        broadcastState("Finished reading", false, false);
        removeForegroundNotification();
        stopSelf();
    }

    private void pausePlayback() {
        if (stopping || queue.isEmpty()) return;
        paused = true;
        activeUtteranceId = "";
        if (engine != null) engine.stop();
        releaseWakeLock();
        updateNotification("Paused");
    }

    private void resumePlayback() {
        if (!paused || stopping) return;
        paused = false;
        configureVoice();
        beginCurrent();
    }

    private void stopPlayback() {
        stopping = true;
        paused = false;
        activeUtteranceId = "";
        if (engine != null) engine.stop();
        releaseWakeLock();
        queue.clear();
        currentText = "";
        currentOffset = 0;
        broadcastState("Stopped", false);
        removeForegroundNotification();
        stopSelf();
    }

    private void acquireWakeLock() {
        try { if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(8 * 60 * 60 * 1000L); }
        catch (Exception e) { Log.w(TAG, "Could not acquire wake lock", e); }
    }

    private void releaseWakeLock() {
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); }
        catch (Exception ignored) {}
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "Bible audio playback", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("Controls for Daily Word 365 background Bible reading");
            channel.setShowBadge(false);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(channel);
        }
    }

    private PendingIntent actionIntent(String action, int requestCode) {
        Intent intent = new Intent(this, BackgroundTtsService.class).setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, requestCode, intent, flags);
    }

    private Notification buildNotification(String status) {
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CHANNEL_ID) : new Notification.Builder(this);
        int appIcon = getApplicationInfo().icon;
        builder.setSmallIcon(appIcon != 0 ? appIcon : android.R.drawable.ic_media_play)
                .setContentTitle(title)
                .setContentText(status)
                .setOnlyAlertOnce(true)
                .setOngoing(!stopping)
                .setCategory(Notification.CATEGORY_TRANSPORT)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setShowWhen(false);
        if (paused) {
            builder.addAction(new Notification.Action.Builder(android.R.drawable.ic_media_play,
                    "Resume", actionIntent(ACTION_RESUME, 2)).build());
        } else {
            builder.addAction(new Notification.Action.Builder(android.R.drawable.ic_media_pause,
                    "Pause", actionIntent(ACTION_PAUSE, 1)).build());
        }
        builder.addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel,
                "Stop", actionIntent(ACTION_STOP, 3)).build());
        // Keep the foreground-service notification visible as a media transport control,
        // independently of the in-app floating playback dock.
        builder.setStyle(new Notification.MediaStyle().setShowActionsInCompactView(0, 1));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        return builder.build();
    }

    private void removeForegroundNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_REMOVE);
        else stopForeground(true);
    }

    private void startAsForeground() {
        Notification notification = buildNotification("Preparing audio…");
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void updateNotification(String status) {
        currentStatus = status;
        NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        manager.notify(NOTIFICATION_ID, buildNotification(status));
        broadcastState(status, !stopping && !queue.isEmpty());
    }

    private void broadcastState(String status, boolean active) { broadcastState(status, active, false); }

    private void broadcastState(String status, boolean active, boolean needMore) {
        Intent state = new Intent(ACTION_TTS_STATE);
        state.setPackage(getPackageName());
        state.putExtra("status", status);
        state.putExtra("active", active);
        state.putExtra("paused", paused);
        state.putExtra("context", currentContext);
        state.putExtra("needMore", needMore);
        String currentLabel = (!stopping && index >= 0 && index < queue.size()) ? queue.get(index).label : "";
        state.putExtra("label", currentLabel);
        SpeechItem current = (!stopping && index >= 0 && index < queue.size()) ? queue.get(index) : null;
        state.putExtra("book", current == null ? "" : current.book);
        state.putExtra("chapter", current == null ? 0 : current.chapter);
        state.putExtra("verse", current == null ? 0 : current.verse);
        state.putExtra("index", index);
        state.putExtra("queueSize", queue.size());
        state.putExtra("rate", rate);
        state.putExtra("pitch", pitch);
        state.putExtra("voice", voiceName);
        state.putExtra("language", languageTag);
        state.putExtra("repeatMode", repeatMode);
        sendBroadcast(state);
    }

    public static boolean hasActivePlayback() {
        BackgroundTtsService service = instance;
        return service != null && !service.stopping && !service.queue.isEmpty();
    }

    public static void publishCurrentState(Context context) {
        BackgroundTtsService service = instance;
        if (service != null) {
            service.broadcastState(service.currentStatus,
                    !service.stopping && (!service.queue.isEmpty() || service.refillEnabled), false);
        }
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onTaskRemoved(Intent rootIntent) {
        // Deliberately keep playback alive when the TWA task is dismissed.
        super.onTaskRemoved(rootIntent);
    }

    @Override public void onDestroy() {
        stopping = true;
        if (instance == this) instance = null;
        releaseWakeLock();
        if (engine != null) {
            engine.stop();
            engine.shutdown();
            engine = null;
        }
        super.onDestroy();
    }

    private static String safe(String value) { return value == null ? "" : value.trim(); }
    private static String safeOr(String value, String fallback) {
        String result = safe(value);
        return result.isEmpty() ? fallback : result;
    }
    private static float clamp(float value, float min, float max) {
        return Math.max(min, Math.min(max, value));
    }
}
