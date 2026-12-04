package store.haat.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/* Haat: a native shell around the offline web app in assets/. Pages are served from a private https origin so
   storage, fonts and secure-context features work as they do on the web. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.local", ORIGIN = "https://" + HOST + "/";
  WebView web;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    Window win = getWindow();
    win.setStatusBarColor(Color.BLACK);
    win.setNavigationBarColor(Color.BLACK);

    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setTextZoom(100);
    s.setSupportMultipleWindows(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String path = u.getPath();
        if (path == null || path.equals("/") || path.isEmpty()) path = "/app.html";
        try {
          InputStream in = getAssets().open(path.substring(1));
          Map<String, String> h = new HashMap<>();
          h.put("Cache-Control", "no-cache");
          h.put("Access-Control-Allow-Origin", "*");
          return new WebResourceResponse(mime(path), "utf-8", 200, "OK", h, in);
        } catch (Exception e) {
          return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(ORIGIN)) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
        catch (Exception e) { Toast.makeText(MainActivity.this, "No app can open this link", Toast.LENGTH_SHORT).show(); }
        return true;
      }
    });
    setContentView(web);
    if (state != null) web.restoreState(state);
    else web.loadUrl(ORIGIN + "app.html#/home");
  }

  static String mime(String p) {
    p = p.toLowerCase();
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "application/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".svg")) return "image/svg+xml";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".woff2")) return "font/woff2";
    if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";
    return "application/octet-stream";
  }

  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

  @Override public void onBackPressed() {
    web.evaluateJavascript("(window.onBack && window.onBack()) === true", new ValueCallback<String>() {
      @Override public void onReceiveValue(String handled) {
        if ("true".equals(handled)) return;
        if (web.canGoBack()) web.goBack(); else finish();
      }
    });
  }

  class Bridge {
    @JavascriptInterface public void copy(String text) {
      ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
      if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Haat", text));
    }
    @JavascriptInterface public void haptic(int ms) {
      Vibrator vb = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
      if (vb != null && vb.hasVibrator()) vb.vibrate(Math.max(5, Math.min(ms, 60)));
    }
    @JavascriptInterface public String platform() { return "android " + Build.VERSION.SDK_INT; }
  }
}
