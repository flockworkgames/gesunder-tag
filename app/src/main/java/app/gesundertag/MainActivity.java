package app.gesundertag;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.lang.ref.WeakReference;

/** Zeigt assets/index.html und stellt der Seite die Handy-Funktionen als "Native" bereit. */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> current = new WeakReference<>(null);
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        current = new WeakReference<>(this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        // Nur die eigene Seite darf in der App laufen.
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);
        // Adresse nie aendern: daran haengen die gespeicherten Daten.
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onDestroy() {
        if (current.get() == this) current.clear();
        web.destroy();
        web = null;
        super.onDestroy();
    }

    /** Die Seite entscheidet: Rezept schliessen, Tab wechseln oder App verlassen. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.onBack&&onBack())", done -> {
            if (!"true".equals(done)) finish();
        });
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        call("onPermission", null);
    }

    /** Ruft eine Funktion der Seite auf, falls die App gerade offen ist. */
    static void call(String function, JSONObject arg) {
        MainActivity a = current.get();
        if (a == null) return;
        a.runOnUiThread(() -> {
            if (a.web != null) {
                a.web.evaluateJavascript(
                        "window." + function + "&&" + function + "(" + (arg == null ? "" : arg) + ")", null);
            }
        });
    }

    private class Bridge {
        @JavascriptInterface
        public String version() {
            return BuildConfig.VERSION_NAME;
        }

        @JavascriptInterface
        public boolean canNotify() {
            return getSystemService(NotificationManager.class).areNotificationsEnabled();
        }

        @JavascriptInterface
        public void askPermission() {
            runOnUiThread(() -> {
                String p = Manifest.permission.POST_NOTIFICATIONS;
                boolean asked = getPreferences(MODE_PRIVATE).getBoolean("asked", false);
                // Nach endgueltiger Ablehnung zeigt Android keine Frage mehr, dann hilft nur die Einstellung.
                if (Build.VERSION.SDK_INT >= 33 && (!asked || shouldShowRequestPermissionRationale(p))) {
                    getPreferences(MODE_PRIVATE).edit().putBoolean("asked", true).apply();
                    requestPermissions(new String[]{p}, 1);
                } else {
                    startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                }
            });
        }

        // Originalrezept im Browser des Handys öffnen (nur https-Links).
        @JavascriptInterface
        public void openUrl(String url) {
            Uri u = Uri.parse(url);
            if (!"https".equals(u.getScheme())) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception ignored) {
                    // Kein Browser installiert
                }
            });
        }

        @JavascriptInterface
        public void sync(String json) {
            Reminders.sync(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void test() {
            Reminders.show(getApplicationContext(), "test", "Test: So sehen deine Erinnerungen aus.");
        }

        @JavascriptInterface
        public void checkUpdate() {
            Updater.check();
        }

        @JavascriptInterface
        public void installUpdate() {
            if (getPackageManager().canRequestPackageInstalls()) {
                Updater.install(getApplicationContext());
                return;
            }
            Updater.status("Bitte erlaube die Installation in den Einstellungen und tippe dann hier noch einmal auf Installieren.", false);
            runOnUiThread(() -> startActivity(new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))));
        }
    }
}
