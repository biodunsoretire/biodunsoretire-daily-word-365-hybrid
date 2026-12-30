package io.github.biodunsoretire.dailyword365hybrid;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

public class DailyWordWidgetProvider extends AppWidgetProvider {
    public static final String PREFS = "daily_word_365_widget";

    public static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, DailyWordWidgetProvider.class));
        if (ids != null && ids.length > 0) new DailyWordWidgetProvider().onUpdate(context, manager, ids);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String reading = prefs.getString("reading", "Open Daily Word 365 to load today's reading plan.");
        String study = prefs.getString("study", "Open Daily Word 365 to load today's Deep Study.");
        String reference = prefs.getString("memoryReference", "Weekly Memory Verse");
        String verse = prefs.getString("memoryVerse", "Your weekly memory verse will appear here.");
        String theme = prefs.getString("theme", "white");
        boolean light = "white".equals(theme);
        int background = Color.argb(208,
                "black".equals(theme) ? 9 : "gray".equals(theme) ? 35 : "sapphire".equals(theme) ? 7 : "olive".equals(theme) ? 18 : "rosewood".equals(theme) ? 27 : 250,
                "black".equals(theme) ? 12 : "gray".equals(theme) ? 37 : "sapphire".equals(theme) ? 19 : "olive".equals(theme) ? 24 : "rosewood".equals(theme) ? 13 : 248,
                "black".equals(theme) ? 20 : "gray".equals(theme) ? 43 : "sapphire".equals(theme) ? 36 : "olive".equals(theme) ? 17 : "rosewood".equals(theme) ? 18 : 245);
        int primaryText = light ? Color.rgb(32, 39, 51) : Color.WHITE;
        int secondaryText = light ? Color.rgb(86, 91, 101) : Color.rgb(185, 199, 221);
        int accentText = light ? Color.rgb(117, 83, 28) : Color.rgb(242, 201, 109);
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        PendingIntent pending = null;
        if (launch != null) {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            pending = PendingIntent.getActivity(context, 36501, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        }
        for (int id : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.dw365_daily_widget);
            views.setTextViewText(R.id.dw365_widget_reading, reading);
            views.setTextViewText(R.id.dw365_widget_study, study);
            views.setTextViewText(R.id.dw365_widget_memory_reference, reference);

            views.setTextViewText(R.id.dw365_widget_memory_verse, verse);
            views.setInt(R.id.dw365_widget_root, "setBackgroundColor", background);
            views.setTextColor(R.id.dw365_widget_reading, primaryText);
            views.setTextColor(R.id.dw365_widget_study, primaryText);
            views.setTextColor(R.id.dw365_widget_memory_verse, primaryText);
            views.setTextColor(R.id.dw365_widget_memory_reference, accentText);
            if (pending != null) views.setOnClickPendingIntent(R.id.dw365_widget_root, pending);
            manager.updateAppWidget(id, views);
        }
    }
}
