package com.quoterbackflip.sozialaktiv;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Schaut einmal am Tag nach neuen Angeboten für die gewählten Pässe und meldet sich. */
public class Neues extends JobService {
    private static final int JOB = 1;
    private static final String KANAL = "neues";
    private volatile Thread lauf;

    /** Die App gibt bei jedem Öffnen ihren Stand weiter. Was man dort schon sehen konnte, ist nicht mehr neu. */
    static synchronized void merken(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            Set<String> bekannt = new HashSet<>();
            JSONArray b = o.getJSONArray("bekannt");
            for (int i = 0; i < b.length(); i++) bekannt.add(b.getString(i));
            c.getSharedPreferences("neues", 0).edit().putString("stand", json).putStringSet("bekannt", bekannt).apply();
            JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (!o.getBoolean("an") || o.getJSONArray("paesse").length() == 0) { s.cancel(JOB); return; }
            for (JobInfo j : s.getAllPendingJobs()) if (j.getId() == JOB) return; // sonst finge der Tag bei jedem Öffnen neu an
            s.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Neues.class)).setPeriodic(24L * 60 * 60 * 1000).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
        } catch (JSONException kaputt) { }
    }

    @Override
    public boolean onStartJob(final JobParameters p) {
        lauf = new Thread(new Runnable() {
            @Override
            public void run() {
                boolean nochmal = false;
                try { schauen(); } catch (IOException e) { nochmal = true; } catch (JSONException | RuntimeException kaputt) { }
                jobFinished(p, nochmal);
            }
        });
        lauf.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) { if (lauf != null) lauf.interrupt(); return true; }

    private void schauen() throws IOException, JSONException {
        SharedPreferences s = getSharedPreferences("neues", 0);
        String stand = s.getString("stand", null);
        if (stand == null) return;
        JSONObject o = new JSONObject(stand);
        Set<String> paesse = new HashSet<>(), bekannt = new HashSet<>(s.getStringSet("bekannt", new HashSet<String>()));
        JSONArray a = o.getJSONArray("paesse");
        for (int i = 0; i < a.length(); i++) paesse.add(a.getString(i));
        List<String> neu = new ArrayList<>();
        JSONArray l = new JSONObject(hol(o.getString("url"), null)).getJSONArray("angebote");
        for (int i = 0; i < l.length(); i++) { JSONObject x = l.getJSONObject(i); if (paesse.contains(x.getString("pass")) && bekannt.add(x.getString("id"))) neu.add(x.getString("name")); }
        String projekt = o.optString("projekt");
        if (!projekt.isEmpty()) for (String pass : paesse) {
            JSONObject wo = new JSONObject().put("fieldFilter", new JSONObject().put("field", new JSONObject().put("fieldPath", "pass")).put("op", "EQUAL").put("value", new JSONObject().put("stringValue", pass)));
            JSONObject frage = new JSONObject().put("structuredQuery", new JSONObject().put("from", new JSONArray().put(new JSONObject().put("collectionId", "angebote"))).put("where", wo).put("limit", 400));
            JSONArray r = new JSONArray(hol("https://firestore.googleapis.com/v1/projects/" + projekt + "/databases/(default)/documents:runQuery", frage.toString()));
            for (int i = 0; i < r.length(); i++) {
                JSONObject d = r.getJSONObject(i).optJSONObject("document");
                if (d == null) continue;
                String n = d.getString("name");
                if (bekannt.add(n.substring(n.lastIndexOf('/') + 1))) neu.add(d.getJSONObject("fields").getJSONObject("name").getString("stringValue"));
            }
        }
        if (neu.isEmpty()) return;
        s.edit().putStringSet("bekannt", bekannt).apply();
        melden(neu, o.optBoolean("en"));
    }

    private static String hol(String adresse, String body) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(adresse).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            if (body != null) { c.setDoOutput(true); c.setRequestProperty("content-type", "application/json"); c.getOutputStream().write(body.getBytes("UTF-8")); }
            if (c.getResponseCode() != 200) throw new IOException("Antwort " + c.getResponseCode());
            InputStream i = c.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > 20000000) throw new IOException("zu groß"); }
            return o.toString("UTF-8");
        } finally { c.disconnect(); }
    }

    @SuppressWarnings("deprecation")
    private void melden(List<String> neu, boolean en) {
        NotificationManager m = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        StringBuilder t = new StringBuilder();
        for (int i = 0; i < Math.min(4, neu.size()); i++) t.append(i > 0 ? ", " : "").append(neu.get(i));
        if (neu.size() > 4) t.append(en ? " and " : " und ").append(neu.size() - 4).append(en ? " more" : " weitere");
        String titel = neu.size() == 1 ? (en ? "New offer for your pass" : "Neues Angebot für deinen Pass") : neu.size() + (en ? " new offers for your pass" : " neue Angebote für deinen Pass");
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? Kanal.bauer(this, m, KANAL, en ? "New offers" : "Neue Angebote") : new Notification.Builder(this);
        PendingIntent auf = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        m.notify(1, b.setSmallIcon(R.drawable.klein).setColor(0xffd0142c).setContentTitle(titel).setContentText(t).setStyle(new Notification.BigTextStyle().bigText(t)).setContentIntent(auf).setAutoCancel(true).build());
    }
}
