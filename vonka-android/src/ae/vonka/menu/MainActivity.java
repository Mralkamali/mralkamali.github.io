package ae.vonka.menu;

import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.os.Bundle;
import android.provider.Settings;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Shows the bundled menu full screen, with no network needed. */
public class MainActivity extends Activity {
    private WebView web;
    private int taps;
    private long firstTap;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(0xFF232323);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) { return true; }
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            // Nothing in the menu links anywhere; ignore any navigation.
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            // If the display runs low on memory and Android stops the page, open it again.
            // Overrides an Android 8 method; no @Override because this builds against an older SDK.
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.addJavascriptInterface(new Store(), "VonkaApp");
        setContentView(web);
        hideBars();
        open();
    }

    /** The menu is copied out of the app once per install, because video plays most reliably from a plain file. */
    private void open() {
        final File root = new File(getFilesDir(), "menu");
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    long installed = getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime;
                    File done = new File(getFilesDir(), "menu-" + installed);
                    if (!done.exists()) {
                        for (File f : getFilesDir().listFiles()) if (f.getName().startsWith("menu-")) f.delete();
                        copy(getAssets(), "menu", root);
                        done.createNewFile();
                    }
                    show("file://" + new File(root, "index.html").getAbsolutePath());
                } catch (Exception e) {
                    // Storage full: run straight from the app package instead.
                    show("file:///android_asset/menu/index.html");
                }
            }
        }).start();
    }

    private void show(final String url) {
        runOnUiThread(new Runnable() {
            @Override public void run() { if (!isDestroyed()) web.loadUrl(url); }
        });
    }

    private static void copy(AssetManager am, String from, File to) throws IOException {
        String[] kids = am.list(from);
        if (kids.length > 0) {
            to.mkdirs();
            for (String k : kids) copy(am, from + "/" + k, new File(to, k));
            return;
        }
        InputStream in = am.open(from);
        try {
            OutputStream out = new FileOutputStream(to);
            try {
                byte[] b = new byte[1 << 16];
                for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            } finally { out.close(); }
        } finally { in.close(); }
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) hideBars(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); hideBars(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
    @Override public void onBackPressed() { /* guests cannot leave the menu */ }

    /** Keeps the staff settings. Written to disk at once, so they survive a power cut, and kept across app updates. */
    class Store {
        @JavascriptInterface public String load() { return getSharedPreferences("menu", MODE_PRIVATE).getString("settings", ""); }
        @JavascriptInterface public boolean save(String json) { return getSharedPreferences("menu", MODE_PRIVATE).edit().putString("settings", json).commit(); }
        @JavascriptInterface public void androidSettings() {
            runOnUiThread(new Runnable() { @Override public void run() { openAndroidSettings(); } });
        }
    }

    private void openAndroidSettings() { startActivity(new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }

    /** The menu's own staff settings; if the page is not answering, Android settings instead. */
    private void openStaffSettings() {
        web.evaluateJavascript("window.openSettings ? openSettings() : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String ok) { if (!"true".equals(ok)) openAndroidSettings(); }
        });
    }

    /** Seven quick taps in the top left corner open the staff settings. */
    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (e.getActionMasked() == MotionEvent.ACTION_DOWN) {
            float corner = Math.min(web.getWidth(), web.getHeight()) * 0.12f;
            if (e.getX() < corner && e.getY() < corner) {
                if (taps == 0 || e.getEventTime() - firstTap > 4000) { taps = 0; firstTap = e.getEventTime(); }
                if (++taps == 7) { taps = 0; openStaffSettings(); return true; }
            } else taps = 0;
        }
        return super.dispatchTouchEvent(e);
    }
}
