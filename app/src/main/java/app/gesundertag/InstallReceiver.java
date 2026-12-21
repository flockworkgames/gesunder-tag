package app.gesundertag;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/** Rueckmeldung von Android zur Installation eines Updates. */
public class InstallReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask != null) c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            Updater.status("Bitte bestätige die Installation.", false);
        } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) {
            Updater.status("Installation abgebrochen.", false);
        } else if (st != PackageInstaller.STATUS_SUCCESS) {
            Updater.status("Installation fehlgeschlagen: "
                    + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), false);
        }
    }
}
