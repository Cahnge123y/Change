package ch.kompass.lifecoach;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Change – Homescreen-Widget: Flamme, Training und Kalorien von heute. Tipp öffnet den Coach. */
public class ChangeWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "change_widget";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }

    static void refresh(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, ChangeWidgetProvider.class));
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }

    static PendingIntent open(Context ctx, String url, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.setPackage(ctx.getPackageName());
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews views(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.change_widget);
        String flame = "0", training = "Öffne Change", kcal = "";
        boolean active = false;
        try {
            String s = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("json", null);
            if (s != null) {
                JSONObject o = new JSONObject(s);
                flame = String.valueOf(o.optInt("flame", 0));
                String today = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
                if (today.equals(o.optString("date"))) {
                    active = o.optBoolean("flameToday", false);
                    training = (o.optBoolean("trainingDone", false) ? "✓ " : "") + o.optString("training", "");
                    int goal = o.optInt("kcalGoal", 0);
                    if (goal > 0) kcal = Math.max(0, o.optInt("kcalLeft", 0)) + " kcal übrig";
                } else {
                    training = "Tippen für deinen Tag";
                }
            }
        } catch (Exception ignored) { }
        v.setTextViewText(R.id.cw_flame, "🔥 " + flame);
        v.setTextViewText(R.id.cw_state, active ? "Heute aktiv" : "Heute noch eintragen");
        v.setTextViewText(R.id.cw_training, training);
        v.setTextViewText(R.id.cw_kcal, kcal);
        v.setOnClickPendingIntent(R.id.cw_root, open(ctx, "change://voice", 1));
        v.setOnClickPendingIntent(R.id.cw_talk, open(ctx, "change://voice", 2));
        v.setOnClickPendingIntent(R.id.cw_add, open(ctx, "change://add", 3));
        return v;
    }
}
