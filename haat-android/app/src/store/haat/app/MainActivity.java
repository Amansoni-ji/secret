package store.haat.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/* Haat: a native shell around the offline web app in assets/. Pages are served from a private https origin so
   storage, fonts and secure-context features work as they do on the web. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.local", ORIGIN = "https://" + HOST + "/";
  static final int PICK_PHOTO = 7, SAVE_FILE = 8;
  String pendingSave;
  WebView web;
  ValueCallback<Uri[]> fileCb;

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
    // Follow the phone's font size setting (Settings > Display > Font size), kept between 85% and 130% so screens still fit.
    float fs = getResources().getConfiguration().fontScale;
    s.setTextZoom(Math.round(Math.max(0.85f, Math.min(1.3f, fs)) * 100));
    s.setSupportMultipleWindows(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setAllowFileAccessFromFileURLs(false);
    s.setAllowUniversalAccessFromFileURLs(false);
    s.setGeolocationEnabled(false);
    s.setSaveFormData(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        // The app is fully offline: nothing is fetched from any other host, so no data can leave through a request.
        if (!"https".equals(u.getScheme()) || !HOST.equals(u.getHost())) return blocked();
        String path = u.getPath();
        if (path == null || path.equals("/") || path.isEmpty()) path = "/app.html";
        if (path.contains("..") || path.contains("\\") || !path.matches("/[A-Za-z0-9._/-]+")) return blocked();
        try {
          InputStream in = getAssets().open(path.substring(1));
          Map<String, String> h = new HashMap<>();
          h.put("Cache-Control", "no-cache");
          h.put("X-Content-Type-Options", "nosniff");
          h.put("Referrer-Policy", "no-referrer");
          if (path.endsWith(".html")) h.put("Content-Security-Policy", CSP);
          return new WebResourceResponse(mime(path), "utf-8", 200, "OK", h, in);
        } catch (Exception e) {
          return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(ORIGIN)) return false;
        // Only web, email and phone links leave the app; intent:, file:, content: and the rest are refused.
        String scheme = Uri.parse(url).getScheme();
        if (scheme == null || !(scheme.equals("https") || scheme.equals("http") || scheme.equals("mailto") || scheme.equals("tel"))) return true;
        try { Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url)); i.addCategory(Intent.CATEGORY_BROWSABLE); i.setComponent(null); i.setSelector(null); startActivity(i); }
        catch (Exception e) { Toast.makeText(MainActivity.this, "No app can open this link", Toast.LENGTH_SHORT).show(); }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      /* <input type="file"> does nothing in a WebView unless the app opens a picker itself.
         Photo inputs offer images only; anything else (a backup file) offers all files. */
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        boolean images = true;
        String[] acc = p != null ? p.getAcceptTypes() : null;
        if (acc != null) for (String a : acc) if (a != null && !a.trim().isEmpty()) for (String one : a.split(",")) if (!one.trim().startsWith("image/")) images = false;
        i.setType(images ? "image/*" : "*/*");
        try { startActivityForResult(Intent.createChooser(i, images ? "Choose a photo" : "Choose a file"), PICK_PHOTO); }
        catch (Exception e) { fileCb = null; cb.onReceiveValue(null); Toast.makeText(MainActivity.this, "No app can pick a photo", Toast.LENGTH_SHORT).show(); }
        return true;
      }
      /* Without these, confirm() silently answers "no" and alert() shows nothing. */
      @Override public boolean onJsConfirm(WebView v, String url, String msg, final JsResult r) {
        new AlertDialog.Builder(MainActivity.this).setMessage(msg)
          .setPositiveButton("OK", new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int w) { r.confirm(); } })
          .setNegativeButton("Cancel", new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int w) { r.cancel(); } })
          .setOnCancelListener(new DialogInterface.OnCancelListener() { @Override public void onCancel(DialogInterface d) { r.cancel(); } })
          .show();
        return true;
      }
      @Override public boolean onJsAlert(WebView v, String url, String msg, final JsResult r) {
        new AlertDialog.Builder(MainActivity.this).setMessage(msg)
          .setPositiveButton("OK", new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int w) { r.confirm(); } })
          .setOnCancelListener(new DialogInterface.OnCancelListener() { @Override public void onCancel(DialogInterface d) { r.confirm(); } })
          .show();
        return true;
      }
    });
    setContentView(web);
    if (state != null) web.restoreState(state);
    else web.loadUrl(ORIGIN + "app.html#/home");
  }

  static final String CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-src 'none'; worker-src 'none'";

  static WebResourceResponse blocked() {
    return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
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

  @Override protected void onActivityResult(int req, int res, Intent data) {
    if (req == PICK_PHOTO) {
      if (fileCb != null) {
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        fileCb.onReceiveValue(u != null ? new Uri[] { u } : null);
        fileCb = null;
      }
      return;
    }
    if (req == SAVE_FILE) {
      boolean ok = false;
      Uri u = res == RESULT_OK && data != null ? data.getData() : null;
      if (u != null && pendingSave != null) {
        try (OutputStream os = getContentResolver().openOutputStream(u)) { if (os != null) { os.write(pendingSave.getBytes("UTF-8")); ok = true; } }
        catch (Exception e) { ok = false; }
      }
      pendingSave = null;
      web.evaluateJavascript("window.onSaved && window.onSaved(" + ok + ")", null);
      return;
    }
    super.onActivityResult(req, res, data);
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
    /* Short system haptics for key moments: saved, error, a switch turned on or off, a sheet snapping open, something deleted.
       They follow the phone's touch-feedback setting and need no permission. Newer Androids play the matching effect
       (numbers are the platform's constants, written out because this app builds against an older SDK); older ones a plain tap. */
    @JavascriptInterface public void haptic(final String kind) {
      if (kind == null || kind.length() > 10) return;
      runOnUiThread(new Runnable() { @Override public void run() {
        int sdk = android.os.Build.VERSION.SDK_INT, c;
        switch (kind) {
          case "confirm": c = sdk >= 30 ? 16 /* CONFIRM */ : HapticFeedbackConstants.VIRTUAL_KEY; break;
          case "reject": c = sdk >= 30 ? 17 /* REJECT */ : HapticFeedbackConstants.LONG_PRESS; break;
          case "on": c = sdk >= 34 ? 21 /* TOGGLE_ON */ : HapticFeedbackConstants.VIRTUAL_KEY; break;
          case "off": c = sdk >= 34 ? 22 /* TOGGLE_OFF */ : HapticFeedbackConstants.CLOCK_TICK; break;
          case "tick": c = sdk >= 34 ? 23 /* GESTURE_THRESHOLD_ACTIVATE */ : HapticFeedbackConstants.CLOCK_TICK; break;
          case "heavy": c = HapticFeedbackConstants.LONG_PRESS; break;
          // light ones while using the app: a tab or option chosen, a button like Create, each point passed along a chart
          case "select": c = sdk >= 34 ? 26 /* SEGMENT_TICK */ : 3 /* KEYBOARD_TAP */; break;
          case "tap": c = 3 /* KEYBOARD_TAP */; break;
          case "scrub": c = sdk >= 34 ? 27 /* SEGMENT_FREQUENT_TICK */ : sdk >= 27 ? 9 /* TEXT_HANDLE_MOVE */ : HapticFeedbackConstants.CLOCK_TICK; break;
          default: return;
        }
        web.performHapticFeedback(c);
      } });
    }
    /* Save a backup: the person picks where (phone, Drive, ...) in the system dialog; the page hears back through window.onSaved. */
    @JavascriptInterface public void saveFile(final String name, final String text) {
      if (name == null || text == null || text.length() > 40000000 || !name.matches("[A-Za-z0-9._-]{1,80}")) return;
      runOnUiThread(new Runnable() { @Override public void run() {
        pendingSave = text;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/json");
        i.putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(i, SAVE_FILE); }
        catch (Exception e) { pendingSave = null; web.evaluateJavascript("window.onSaved && window.onSaved(false)", null); }
      } });
    }
    /* Print what the page is showing (it switches to a packing slip first). Android's print screen can also save a PDF. */
    @JavascriptInterface public void print(final String title) {
      runOnUiThread(new Runnable() { @Override public void run() {
        PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
        String name = title == null || title.isEmpty() ? "Haat" : title.replaceAll("[^A-Za-z0-9 #._-]", "").trim();
        if (name.isEmpty()) name = "Haat";
        if (pm == null) { done(); return; }
        final PrintDocumentAdapter inner = web.createPrintDocumentAdapter(name);
        pm.print(name, new PrintDocumentAdapter() {
          @Override public void onStart() { inner.onStart(); }
          @Override public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle x) { inner.onLayout(o, n, c, cb, x); }
          @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback cb) { inner.onWrite(p, d, c, cb); }
          @Override public void onFinish() { inner.onFinish(); done(); }
        }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
      } });
    }
    void done() { web.evaluateJavascript("window.onPrinted && window.onPrinted()", null); }
    /* Hand text to another app (WhatsApp, email, notes) through the system share sheet. */
    @JavascriptInterface public void share(final String text) {
      if (text == null || text.isEmpty() || text.length() > 20000) return;
      runOnUiThread(new Runnable() { @Override public void run() {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_TEXT, text);
        try { startActivity(Intent.createChooser(i, "Share")); }
        catch (Exception e) { Toast.makeText(MainActivity.this, "No app can share this", Toast.LENGTH_SHORT).show(); }
      } });
    }
    /* Whether the phone is in dark mode (Settings > Display), so the app can match it. */
    @JavascriptInterface public boolean isNight() {
      return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }
    @JavascriptInterface public void copy(String text) {
      if (text == null || text.length() > 100000) return;
      ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
      if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Haat", text));
    }

  }
}
