package com.quoterbackflip.sozialaktiv;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Zeigt die Oberfläche aus den assets und gibt ihr Zugriff auf Standort, Adressen, Benachrichtigungen und Teilen. */
public class MainActivity extends Activity {
    /** Eigene Adresse für die mitgelieferten Dateien. Nur sie wird geladen, alles andere öffnet der Browser. */
    static final String HOST = "appassets.androidplatform.net", START = "https://" + HOST + "/index.html";
    private static final int STANDORT = 1, MELDEN = 2;

    private WebView web;
    private boolean bereit;
    private Kasse kasse;
    private final ExecutorService hinten = Executors.newSingleThreadExecutor();
    private final Handler vorn = new Handler(Looper.getMainLooper());
    private LocationListener warte;

    /** Käufe zum Unterstützen. Die Google-Bibliothek steckt nur in der Play-Store-Fassung. */
    interface Kasse { void auffrischen(); void kaufen(String id); void zu(); }
    interface Seite { void ruf(String script); }

    @Override
    protected void onCreate(Bundle alt) {
        super.onCreate(alt);
        web = new WebView(this);
        final boolean dunkel = (getResources().getConfiguration().uiMode & 0x30) == 0x20;
        web.setBackgroundColor(dunkel ? 0xff1e0d11 : Color.WHITE);
        setContentView(web);
        raender(dunkel);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom((int) (100 * Math.min(1.5f, getResources().getConfiguration().fontScale)));
        s.setUserAgentString(s.getUserAgentString() + " SozialAktiv/" + version() + " (+" + getPackageName() + ")");
        web.addJavascriptInterface(new Geraet(), "Geraet");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return HOST.equals(u.getHost()) ? datei(u.getPath()) : null;
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String u) { return draussen(Uri.parse(u)); }
        });
        web.loadUrl(START);
        try {
            kasse = (Kasse) Class.forName("com.quoterbackflip.sozialaktiv.PlayKasse").getConstructor(Activity.class, Seite.class).newInstance(this, new Seite() {
                @Override
                public void ruf(String script) { js(script); }
            });
        } catch (Exception ohne) { kasse = null; }
    }

    /** Ab Android 15 geht die App bis an den Rand, deshalb Platz für Statusleiste, Navigation und Tastatur lassen. */
    @SuppressWarnings("deprecation")
    private void raender(boolean dunkel) {
        int farbe = dunkel ? 0xff1e0d11 : Color.WHITE;
        getWindow().getDecorView().setBackgroundColor(farbe);
        getWindow().setStatusBarColor(farbe);
        if (Build.VERSION.SDK_INT >= 26) getWindow().setNavigationBarColor(farbe);
        if (!dunkel) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? 0x10 : 0));
        if (Build.VERSION.SDK_INT < 35) return;
        final View inhalt = findViewById(android.R.id.content);
        inhalt.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets i) {
                v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
                return i.consumeSystemWindowInsets();
            }
        });
    }

    private WebResourceResponse datei(String pfad) {
        if (pfad == null || pfad.contains("..")) return leer();
        String f = pfad.startsWith("/") ? pfad.substring(1) : pfad, art = f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".json") ? "application/json" : f.endsWith(".woff2") ? "font/woff2" : f.endsWith(".png") ? "image/png" : "text/plain";
        try { return new WebResourceResponse(art, art.startsWith("font") || art.startsWith("image") ? null : "utf-8", getAssets().open(f)); } catch (IOException e) { return leer(); }
    }

    private static WebResourceResponse leer() {
        Map<String, String> k = new HashMap<>();
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", k, new ByteArrayInputStream(new byte[0]));
    }

    private boolean draussen(Uri u) {
        if (HOST.equals(u.getHost())) return false;
        String s = u.getScheme();
        if ("https".equals(s) || "http".equals(s) || "mailto".equals(s) || "tel".equals(s)) {
            try { startActivity(new Intent("mailto".equals(s) ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException keine) { }
        }
        return true;
    }

    private void js(final String script) {
        vorn.post(new Runnable() {
            @Override
            public void run() { if (bereit && web != null) web.evaluateJavascript(script, null); }
        });
    }

    private String version() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; }
    }

    /** Alles, was die Oberfläche vom Handy braucht. Läuft nicht im Vordergrund-Faden. */
    private class Geraet {
        @JavascriptInterface
        public void bereit() {
            vorn.post(new Runnable() {
                @Override
                public void run() { bereit = true; if (kasse != null) kasse.auffrischen(); }
            });
        }

        @JavascriptInterface
        public String version() { return MainActivity.this.version(); }

        @JavascriptInterface
        public void neues(String json) { Neues.merken(MainActivity.this, json); }

        @JavascriptInterface
        public void fragen() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, MELDEN);
        }

        @JavascriptInterface
        public void teilen(String text) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)); }

        @JavascriptInterface
        public void standort() {
            vorn.post(new Runnable() {
                @Override
                public void run() {
                    if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) orten();
                    else requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, STANDORT);
                }
            });
        }

        @JavascriptInterface
        public void stelle(String adressen) { nachschlagen(adressen); }

        @JavascriptInterface
        public void suche(final String adresse) {
            hinten.execute(new Runnable() {
                @Override
                public void run() { double[] d = finde(adresse); if (d != null) js("gefunden(" + d[0] + "," + d[1] + ")"); }
            });
        }

        @JavascriptInterface
        public void kaufen(final String id) {
            vorn.post(new Runnable() {
                @Override
                public void run() { if (kasse != null) kasse.kaufen(id); }
            });
        }
    }

    private double[] finde(String adresse) {
        if (!Geocoder.isPresent()) return null;
        try {
            @SuppressWarnings("deprecation") List<Address> l = new Geocoder(this, Locale.GERMANY).getFromLocationName(adresse, 1);
            // Ohne Straße wäre es nur die Mitte des Ortes
            if (l != null && !l.isEmpty() && l.get(0).getThoroughfare() != null) return new double[]{l.get(0).getLatitude(), l.get(0).getLongitude()};
        } catch (IOException | IllegalArgumentException keinNetz) { }
        return null;
    }

    private void nachschlagen(final String adressen) {
        hinten.execute(new Runnable() {
            @Override
            public void run() {
                JSONArray gut = new JSONArray();
                try {
                    JSONArray a = new JSONArray(adressen);
                    for (int i = 0; i < a.length() && !isFinishing(); i++) {
                        double[] d = finde(a.getString(i));
                        if (d != null) gut.put(new JSONArray().put(a.getString(i)).put(d[0]).put(d[1]));
                    }
                } catch (JSONException e) { return; }
                if (gut.length() > 0) js("stellen(" + gut + ")");
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void orten() {
        final LocationManager m = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        try {
            Location gut = null;
            for (String p : m.getProviders(true)) { Location l = m.getLastKnownLocation(p); if (l != null && (gut == null || l.getTime() > gut.getTime())) gut = l; }
            if (gut != null && System.currentTimeMillis() - gut.getTime() < 10 * 60 * 1000) { js("standort(" + gut.getLatitude() + "," + gut.getLongitude() + ")"); return; }
            boolean fein = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            String p = m.isProviderEnabled(LocationManager.NETWORK_PROVIDER) ? LocationManager.NETWORK_PROVIDER : fein && m.isProviderEnabled(LocationManager.GPS_PROVIDER) ? LocationManager.GPS_PROVIDER : null;
            if (p == null) { js("standort()"); return; }
            if (warte != null) m.removeUpdates(warte);
            final LocationListener ich = new LocationListener() {
                @Override
                public void onLocationChanged(Location l) { warte = null; js("standort(" + l.getLatitude() + "," + l.getLongitude() + ")"); }
                @Override
                public void onStatusChanged(String p, int s, Bundle b) { }
                @Override
                public void onProviderEnabled(String p) { }
                @Override
                public void onProviderDisabled(String p) { }
            };
            warte = ich;
            m.requestSingleUpdate(p, ich, Looper.getMainLooper());
            vorn.postDelayed(new Runnable() {
                @Override
                public void run() { if (warte == ich) { m.removeUpdates(ich); warte = null; js("standort()"); } }
            }, 20000);
        } catch (SecurityException | IllegalArgumentException e) { js("standort()"); }
    }

    @Override
    public void onRequestPermissionsResult(int was, String[] rechte, int[] antwort) {
        if (was != STANDORT) return;
        boolean ja = false;
        for (int a : antwort) ja |= a == PackageManager.PERMISSION_GRANTED;
        if (ja) orten(); else js("standort()");
    }

    @Override
    protected void onRestart() { super.onRestart(); js("nochmal()"); if (bereit && kasse != null) kasse.auffrischen(); }

    @Override
    public void onBackPressed() {
        if (!bereit) { super.onBackPressed(); return; }
        web.evaluateJavascript("zurueck()", new android.webkit.ValueCallback<String>() {
            @Override
            public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
        });
    }

    @Override
    protected void onDestroy() {
        hinten.shutdownNow();
        if (warte != null) ((LocationManager) getSystemService(Context.LOCATION_SERVICE)).removeUpdates(warte);
        if (kasse != null) kasse.zu();
        web.destroy();
        web = null;
        super.onDestroy();
    }
}
