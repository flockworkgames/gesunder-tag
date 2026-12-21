package app.gesundertag;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Wecker faellig, Handy neu gestartet, App aktualisiert oder Uhr umgestellt. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        Reminders.onAlarm(c);
    }
}
