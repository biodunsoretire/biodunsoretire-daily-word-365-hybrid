import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const android = new URL("android/", root);
const packagePath = "app/src/main/java/io/github/biodunsoretire/dailyword365hybrid/";
const javaDir = new URL(packagePath, android);
await mkdir(javaDir, { recursive: true });

for (const name of ["BackgroundTtsService.java", "DailyWordTtsPlugin.java", "DailyWordWidgetProvider.java"]) {
  await copyFile(new URL("../native-tts/" + name, import.meta.url), new URL(name, javaDir));
}


const resources = new URL("app/src/main/res/", android);
for (const folder of ["layout", "xml"]) await mkdir(new URL(folder + "/", resources), { recursive: true });
await copyFile(new URL("../native-tts/res/layout/dw365_daily_widget.xml", import.meta.url), new URL("layout/dw365_daily_widget.xml", resources));
await copyFile(new URL("../native-tts/res/xml/dw365_daily_widget_info.xml", import.meta.url), new URL("xml/dw365_daily_widget_info.xml", resources));

const activityUrl = new URL(packagePath + "MainActivity.java", android);
let activity = await readFile(activityUrl, "utf8");
if (!activity.includes("registerPlugin(DailyWordTtsPlugin.class)")) {
  const declaration = "public class MainActivity extends BridgeActivity {";
  if (!activity.includes(declaration)) {
    throw new Error("Capacitor MainActivity structure changed; refusing to patch plugin registration.");
  }

  // Reuse an existing onCreate method when present; otherwise add exactly one.
  const onCreate = /((?:public|protected)\s+void\s+onCreate\s*\(\s*Bundle\s+savedInstanceState\s*\)\s*\{)/;
  if (onCreate.test(activity)) {
    activity = activity.replace(onCreate, "$1\n        registerPlugin(DailyWordTtsPlugin.class);");
  } else {
    if (!activity.includes("import android.os.Bundle;")) {
      activity = activity.replace(/(package [^;]+;\s*)/, "$1\nimport android.os.Bundle;");
    }
    const method = `
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DailyWordTtsPlugin.class);
        super.onCreate(savedInstanceState);
    }
`;
    activity = activity.replace(declaration, declaration + method);
  }
  await writeFile(activityUrl, activity);
}

const manifestUrl = new URL("app/src/main/AndroidManifest.xml", android);
let manifest = await readFile(manifestUrl, "utf8");
if (!manifest.includes('android.intent.action.TTS_SERVICE')) {
  manifest = manifest.replace(/(<manifest[^>]*>)/, '$1\\n    <queries>\\n        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>\\n    </queries>');
}
const permissions = [
  "android.permission.FOREGROUND_SERVICE",
  "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
  "android.permission.WAKE_LOCK",
  "android.permission.POST_NOTIFICATIONS"
];
for (const permission of permissions) {
  if (!manifest.includes('android:name="' + permission + '"')) {
    manifest = manifest.replace("</manifest>", '    <uses-permission android:name="' + permission + '" />\n</manifest>');
  }
}
if (!manifest.includes("DailyWordWidgetProvider")) {
  manifest = manifest.replace("</application>",
    '        <receiver android:name=".DailyWordWidgetProvider" android:label="Daily Word 365" android:exported="true">\n' +
    '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
    '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/dw365_daily_widget_info" />\n' +
    '        </receiver>\n</application>');
}
if (!manifest.includes("BackgroundTtsService")) {
  manifest = manifest.replace("</application>",
    '        <service android:name=".BackgroundTtsService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n' +
    "</application>");
}
await writeFile(manifestUrl, manifest);
const widgetResource = new URL("xml/dw365_daily_widget_info.xml", resources);
const widgetLayout = new URL("layout/dw365_daily_widget.xml", resources);
const installedManifest = await readFile(manifestUrl, "utf8");
if (!installedManifest.includes(".DailyWordWidgetProvider") || !installedManifest.includes("@xml/dw365_daily_widget_info")) {
  throw new Error("Daily Word 365 home-screen widget receiver was not registered in AndroidManifest.xml.");
}
await Promise.all([readFile(widgetResource), readFile(widgetLayout), readFile(new URL("DailyWordWidgetProvider.java", javaDir))]);
console.log("Installed and verified Daily Word 365 Capacitor background TTS plugin, foreground service and home-screen widget.");
