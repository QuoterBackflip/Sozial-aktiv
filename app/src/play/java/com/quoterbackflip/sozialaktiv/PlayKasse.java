package com.quoterbackflip.sozialaktiv;

import android.app.Activity;

import com.android.billingclient.api.*;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.*;

/** Freiwillige Unterstützung über Google Play. Gibt es die drei Artikel in der Play Console nicht, zeigt die App nichts an. */
public class PlayKasse implements MainActivity.Kasse {
    private static final String[] IDS = {"support_small", "support_medium", "support_large"};
    private final Activity app;
    private final MainActivity.Seite seite;
    private final BillingClient play;
    private final Map<String, ProductDetails> artikel = new LinkedHashMap<>();
    private boolean verbindet;

    public PlayKasse(Activity app, MainActivity.Seite seite) {
        this.app = app;
        this.seite = seite;
        play = BillingClient.newBuilder(app).setListener((r, k) -> {
            if (ok(r) && k != null) fertig(k);
            else if (r.getResponseCode() != BillingClient.BillingResponseCode.USER_CANCELED) seite.ruf("dank(false)");
        }).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).enableAutoServiceReconnection().build();
    }

    @Override
    public void auffrischen() {
        if (play.isReady()) { offene(); if (artikel.isEmpty()) laden(); else zeigen(); return; }
        if (verbindet) return;
        verbindet = true;
        play.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) { app.runOnUiThread(() -> { verbindet = false; if (ok(r)) { offene(); laden(); } }); }
            @Override
            public void onBillingServiceDisconnected() { app.runOnUiThread(() -> verbindet = false); }
        });
    }

    private void laden() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        for (String id : IDS) l.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (r, f) -> {
            if (ok(r)) app.runOnUiThread(() -> { artikel.clear(); for (ProductDetails d : f.getProductDetailsList()) artikel.put(d.getProductId(), d); zeigen(); });
        });
    }

    private void zeigen() {
        JSONArray a = new JSONArray();
        for (String id : IDS) {
            ProductDetails d = artikel.get(id);
            if (d == null || d.getOneTimePurchaseOfferDetails() == null) continue;
            try { a.put(new JSONObject().put("id", id).put("preis", d.getOneTimePurchaseOfferDetails().getFormattedPrice())); } catch (JSONException e) { }
        }
        seite.ruf("betraege(" + a + ")");
    }

    @Override
    public void kaufen(String id) {
        ProductDetails d = artikel.get(id);
        if (d == null || d.getOneTimePurchaseOfferDetails() == null) return;
        BillingFlowParams.ProductDetailsParams.Builder b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        String angebot = d.getOneTimePurchaseOfferDetails().getOfferToken();
        if (angebot != null) b.setOfferToken(angebot);
        play.launchBillingFlow(app, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(b.build())).build());
    }

    private void offene() { play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, k) -> { if (ok(r)) fertig(k); }); }

    /** Ohne Abschluss gäbe Google das Geld nach drei Tagen zurück. Verbraucht heißt: man kann noch mal unterstützen. */
    private void fertig(List<Purchase> l) {
        for (Purchase k : l) if (k.getPurchaseState() == Purchase.PurchaseState.PURCHASED)
            play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(k.getPurchaseToken()).build(), (r, t) -> { if (ok(r)) seite.ruf("dank(true)"); });
    }

    private static boolean ok(BillingResult r) { return r.getResponseCode() == BillingClient.BillingResponseCode.OK; }

    @Override
    public void zu() { play.endConnection(); }
}
