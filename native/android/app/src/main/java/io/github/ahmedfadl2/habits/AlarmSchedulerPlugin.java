package io.github.ahmedfadl2.habits;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Native alarm scheduling. Uses AlarmManager.setAlarmClock so the alarm is exact, survives Doze and
 * shows up in the system "next alarm" slot, and the receiver posts it as a full-screen alarm.
 */
@CapacitorPlugin(name = "AlarmScheduler")
public class AlarmSchedulerPlugin extends Plugin {

    static PendingIntent buildPendingIntent(Context ctx, int id, String title, String body, String channelId) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction("io.github.ahmedfadl2.habits.ALARM");
        i.putExtra(AlarmReceiver.EXTRA_ID, id);
        i.putExtra(AlarmReceiver.EXTRA_TITLE, title == null ? "" : title);
        i.putExtra(AlarmReceiver.EXTRA_BODY, body == null ? "" : body);
        i.putExtra(AlarmReceiver.EXTRA_CHANNEL, channelId == null ? "habits" : channelId);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, id, i, flags);
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        Context ctx = getContext();
        Double whenD = call.getDouble("when");
        if (whenD == null) {
            call.reject("when is required");
            return;
        }
        long when = whenD.longValue();
        Integer idI = call.getInt("id");
        int id = idI == null ? (int) (when % 1000000) : idI;
        String title = call.getString("title", "");
        String body = call.getString("body", "");
        String channelId = call.getString("channelId", "habits");

        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) {
            call.reject("no alarm service");
            return;
        }
        AlarmReceiver.ensureChannel(ctx, channelId);
        PendingIntent pi = buildPendingIntent(ctx, id, title, body, channelId);
        PendingIntent show = PendingIntent.getActivity(ctx, id,
                new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0));
        boolean exact = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            exact = am.canScheduleExactAlarms();
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP && exact) {
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(when, show), pi);
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            }
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            exact = false;
        }
        AlarmStore.put(ctx, id, when, title, body, channelId);
        JSObject ret = new JSObject();
        ret.put("id", id);
        ret.put("exact", exact);
        call.resolve(ret);
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Context ctx = getContext();
        Integer id = call.getInt("id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = buildPendingIntent(ctx, id, "", "", "habits");
        if (am != null) am.cancel(pi);
        pi.cancel();
        AlarmStore.remove(ctx, id);
        call.resolve();
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        Context ctx = getContext();
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        org.json.JSONArray list = AlarmStore.load(ctx);
        for (int i = 0; i < list.length(); i++) {
            org.json.JSONObject o = list.optJSONObject(i);
            if (o == null) continue;
            int id = o.optInt("id", 0);
            PendingIntent pi = buildPendingIntent(ctx, id, "", "", "habits");
            if (am != null) am.cancel(pi);
            pi.cancel();
        }
        AlarmStore.clear(ctx);
        call.resolve();
    }

    @PluginMethod
    public void canScheduleExact(PluginCall call) {
        boolean ok = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
            ok = am != null && am.canScheduleExactAlarms();
        }
        JSObject ret = new JSObject();
        ret.put("value", ok);
        call.resolve(ret);
    }

    @PluginMethod
    public void isIgnoringBatteryOptimizations(PluginCall call) {
        boolean ok = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            ok = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        }
        JSObject ret = new JSObject();
        ret.put("value", ok);
        call.resolve(ret);
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        Context ctx = getContext();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                i.setData(Uri.parse("package:" + ctx.getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
                call.resolve();
                return;
            }
        } catch (Exception e) {
        }
        try {
            Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("cannot open battery settings");
        }
    }
}
