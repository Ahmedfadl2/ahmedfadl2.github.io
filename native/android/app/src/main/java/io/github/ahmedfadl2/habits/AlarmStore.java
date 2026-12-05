package io.github.ahmedfadl2.habits;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Keeps the native alarm list on disk so a reboot can re-register every alarm without JS. */
final class AlarmStore {
    private static final String PREFS = "habits_alarms";
    private static final String KEY = "list";

    private AlarmStore() {}

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static synchronized JSONArray load(Context ctx) {
        try {
            return new JSONArray(prefs(ctx).getString(KEY, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static synchronized void save(Context ctx, JSONArray list) {
        prefs(ctx).edit().putString(KEY, list.toString()).apply();
    }

    static synchronized void put(Context ctx, int id, long when, String title, String body, String channelId) {
        JSONArray list = load(ctx);
        JSONArray out = new JSONArray();
        for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o != null && o.optInt("id") == id) continue;
            out.put(o);
        }
        try {
            JSONObject o = new JSONObject();
            o.put("id", id);
            o.put("when", when);
            o.put("title", title == null ? "" : title);
            o.put("body", body == null ? "" : body);
            o.put("channelId", channelId == null ? "habits_v2" : channelId);
            out.put(o);
        } catch (Exception e) {
        }
        save(ctx, out);
    }

    static synchronized void remove(Context ctx, int id) {
        JSONArray list = load(ctx);
        JSONArray out = new JSONArray();
        for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o != null && o.optInt("id") == id) continue;
            out.put(o);
        }
        save(ctx, out);
    }

    static synchronized void clear(Context ctx) {
        save(ctx, new JSONArray());
    }
}
