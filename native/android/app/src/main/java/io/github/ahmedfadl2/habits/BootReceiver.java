package io.github.ahmedfadl2.habits;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Re-registers every saved alarm after a reboot or an app update. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (action == null) return;
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action)
                && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                && !Intent.ACTION_LOCKED_BOOT_COMPLETED.equals(action)) return;

        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis();
        JSONArray list = AlarmStore.load(ctx);
        JSONArray keep = new JSONArray();
        for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o == null) continue;
            long when = o.optLong("when", 0);
            if (when <= now) continue;
            int id = o.optInt("id", 0);
            String channelId = o.optString("channelId", "habits");
            try {
                AlarmReceiver.ensureChannel(ctx, channelId);
                PendingIntent pi = AlarmSchedulerPlugin.buildPendingIntent(
                        ctx, id,
                        o.optString("title", ""),
                        o.optString("body", ""),
                        channelId);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    PendingIntent show = PendingIntent.getActivity(ctx, id,
                            new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                            PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0));
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(when, show), pi);
                } else {
                    am.setExact(AlarmManager.RTC_WAKEUP, when, pi);
                }
                keep.put(o);
            } catch (Exception e) {
            }
        }
        AlarmStore.save(ctx, keep);
    }
}
