package app.gesundertag;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

/** Plant immer genau einen Wecker: den fuer die naechste faellige Gewohnheit. */
final class Reminders {
    private static final String CHANNEL = "erinnerungen";
    private static final long MAX_LATE = 60 * 60 * 1000L;

    private Reminders() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("reminders", Context.MODE_PRIVATE);
    }

    /** Die Seite meldet: {on, date, habits:[{id,n,t,done}]} */
    static synchronized void sync(Context c, String json) {
        fireDue(c);
        prefs(c).edit().putString("state", json).apply();
        schedule(c);
    }

    static synchronized void onAlarm(Context c) {
        fireDue(c);
        schedule(c);
    }

    private static JSONObject state(Context c) throws JSONException {
        return new JSONObject(prefs(c).getString("state", "{}"));
    }

    private static long at(LocalDate day, String time) {
        return day.atTime(LocalTime.parse(time)).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
    }

    private static void fireDue(Context c) {
        long now = System.currentTimeMillis();
        long last = Math.max(prefs(c).getLong("last", now), now - MAX_LATE);
        prefs(c).edit().putLong("last", now).apply();
        try {
            JSONObject s = state(c);
            if (!s.optBoolean("on")) return;
            LocalDate today = LocalDate.now();
            boolean doneIsToday = today.toString().equals(s.optString("date"));
            JSONArray habits = s.getJSONArray("habits");
            for (int i = 0; i < habits.length(); i++) {
                JSONObject h = habits.getJSONObject(i);
                if (h.optString("t").isEmpty() || (doneIsToday && h.optBoolean("done"))) continue;
                long due = at(today, h.getString("t"));
                if (due > last && due <= now) show(c, h.getString("id"), h.getString("n"));
            }
        } catch (JSONException | RuntimeException e) {
            Log.e("Reminders", "fireDue", e);
        }
    }

    private static void schedule(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 0, new Intent(c, AlarmReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        try {
            JSONObject s = state(c);
            if (!s.optBoolean("on")) return;
            long now = System.currentTimeMillis(), next = Long.MAX_VALUE;
            JSONArray habits = s.getJSONArray("habits");
            for (int i = 0; i < habits.length(); i++) {
                String t = habits.getJSONObject(i).optString("t");
                if (t.isEmpty()) continue;
                long due = at(LocalDate.now(), t);
                if (due <= now) due = at(LocalDate.now().plusDays(1), t);
                next = Math.min(next, due);
            }
            if (next == Long.MAX_VALUE) return;
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
            } else {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
            }
        } catch (JSONException | RuntimeException e) {
            Log.e("Reminders", "schedule", e);
        }
    }

    static void show(Context c, String id, String text) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(
                CHANNEL, "Erinnerungen", NotificationManager.IMPORTANCE_HIGH));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(id, 1, new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notify)
                .setColor(c.getColor(R.color.accent))
                .setContentTitle("Mein gesunder Tag")
                .setContentText(text)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
