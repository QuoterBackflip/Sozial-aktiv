package com.quoterbackflip.sozialaktiv;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;

/** Benachrichtigungskanal ab Android 8. Über Reflexion, damit sich die App auch mit den freien Bauwerkzeugen aus Ubuntu bauen lässt. */
class Kanal {
    static Notification.Builder bauer(Context c, NotificationManager m, String id, String name) {
        try {
            Class<?> k = Class.forName("android.app.NotificationChannel");
            Object kanal = k.getConstructor(String.class, CharSequence.class, int.class).newInstance(id, name, 3);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(m, kanal);
            return Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, id);
        } catch (Exception e) { return new Notification.Builder(c); }
    }
}
