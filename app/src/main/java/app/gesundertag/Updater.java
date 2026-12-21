package app.gesundertag;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Holt neue Versionen aus den GitHub-Releases. Android installiert ein Update nur,
 * wenn es mit demselben Schluessel signiert ist wie die vorhandene App.
 */
final class Updater {
    private static final String BASE =
            "https://github.com/" + BuildConfig.REPO + "/releases/latest/download/";
    private static final ExecutorService POOL = Executors.newSingleThreadExecutor();

    private Updater() {}

    /** Meldet der Seite einen Text; busy = es laeuft gerade etwas. */
    static void status(String text, boolean busy) {
        try {
            MainActivity.call("onUpdateStatus", new JSONObject().put("text", text).put("busy", busy));
        } catch (JSONException e) {
            Log.e("Updater", "status", e);
        }
    }

    static void check() {
        POOL.execute(() -> {
            JSONObject r = new JSONObject();
            try {
                try (InputStream in = open("version.json")) {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    copy(in, out);
                    JSONObject v = new JSONObject(out.toString("UTF-8"));
                    r.put("available", v.getInt("code") > BuildConfig.VERSION_CODE);
                    r.put("name", v.getString("name"));
                    r.put("notes", v.optString("notes"));
                } catch (IOException | JSONException e) {
                    Log.w("Updater", "check", e);
                    r.put("error", true);
                }
            } catch (JSONException e) {
                Log.e("Updater", "check", e);
            }
            MainActivity.call("onUpdate", r);
        });
    }

    static void install(Context c) {
        POOL.execute(() -> {
            status("Update wird geladen …", true);
            PackageInstaller pi = c.getPackageManager().getPackageInstaller();
            int id = -1;
            try {
                PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(
                        PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(c.getPackageName());
                id = pi.createSession(p);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    try (InputStream in = open("gesunder-tag.apk");
                         OutputStream out = s.openWrite("app", 0, -1)) {
                        copy(in, out);
                        s.fsync(out);
                    }
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT
                            | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    s.commit(PendingIntent.getBroadcast(
                            c, id, new Intent(c, InstallReceiver.class), flags).getIntentSender());
                }
            } catch (IOException | RuntimeException e) {
                Log.e("Updater", "install", e);
                if (id != -1) {
                    try {
                        pi.abandonSession(id);
                    } catch (RuntimeException ignored) {
                        // Sitzung war schon beendet
                    }
                }
                status("Das Update konnte nicht geladen werden. Bist du online?", false);
            }
        });
    }

    private static InputStream open(String file) throws IOException {
        if (BuildConfig.REPO.isEmpty()) throw new IOException("Kein GitHub-Projekt hinterlegt");
        HttpURLConnection h = (HttpURLConnection) new URL(BASE + file).openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(30000);
        h.setUseCaches(false);
        int code = h.getResponseCode();
        if (code != 200) {
            h.disconnect();
            throw new IOException("HTTP " + code);
        }
        return h.getInputStream();
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] b = new byte[16384];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
    }
}
