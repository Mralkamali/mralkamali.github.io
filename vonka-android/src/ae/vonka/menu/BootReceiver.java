package ae.vonka.menu;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Opens the menu after a restart on Android 9 and older. Newer versions need the menu set as the home app. */
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) return;
        c.startActivity(new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
}
