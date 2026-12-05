package io.github.ahmedfadl2.habits;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;

/**
 * Fires when an alarm goes off: posts a CATEGORY_ALARM notification with a full-screen intent so it
 * comes over the lock screen instead of waiting in the shade.
 */
public class AlarmReceiver extends BroadcastReceiver {
    public static final String EXTRA_ID = "alarm_id";
    public static final String EXTRA_TITLE = "alarm_title";
    public static final String EXTRA_BODY = "alarm_body";
    public static final String EXTRA_CHANNEL = "alarm_channel";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        int id = intent.getIntExtra(EXTRA_ID, 0);
        String title = intent.getStringExtra(EXTRA_TITLE);
        String body = intent.getStringExtra(EXTRA_BODY);
        String channelId = intent.getStringExtra(EXTRA_CHANNEL);
        if (channelId == null || channelId.isEmpty()) channelId = "habits_v2";
        if (title == null) title = "";
        if (body == null) body = "";
        AlarmStore.remove(ctx, id);
        post(ctx, id, title, body, channelId);
    }

    static void ensureChannel(Context ctx, String channelId) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(channelId) != null) return;
        NotificationChannel ch = new NotificationChannel(channelId, "منبه العادات", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("تنبيه العادة بصوت عالي");
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[] { 0, 500, 300, 500, 300, 800 });
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        AudioAttributes attrs = new AudioAttributes.Builder()
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .setUsage(AudioAttributes.USAGE_ALARM)
                .build();
        ch.setSound(Settings.System.DEFAULT_ALARM_ALERT_URI, attrs);
        nm.createNotificationChannel(ch);
    }

    static void post(Context ctx, int id, String title, String body, String channelId) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        ensureChannel(ctx, channelId);

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open.putExtra("tab", "home");
        PendingIntent contentPi = PendingIntent.getActivity(ctx, id, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent full = new Intent(ctx, AlarmActivity.class);
        full.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        full.putExtra(EXTRA_ID, id);
        full.putExtra(EXTRA_TITLE, title);
        full.putExtra(EXTRA_BODY, body);
        PendingIntent fullPi = PendingIntent.getActivity(ctx, id + 500000, full,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        int iconRes = ctx.getResources().getIdentifier("ic_stat_habit", "drawable", ctx.getPackageName());
        if (iconRes == 0) iconRes = ctx.getApplicationInfo().icon;

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, channelId)
                .setSmallIcon(iconRes)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setDefaults(NotificationCompat.DEFAULT_VIBRATE)
                .setAutoCancel(true)
                .setWhen(System.currentTimeMillis())
                .setShowWhen(true)
                .setContentIntent(contentPi)
                .setFullScreenIntent(fullPi, true);

        Notification n = b.build();
        n.category = Notification.CATEGORY_ALARM;
        try {
            nm.notify(id, n);
        } catch (SecurityException e) {
            try {
                ctx.startActivity(full);
            } catch (Exception ignored) {
            }
        }
    }
}
