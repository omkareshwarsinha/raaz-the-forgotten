package io.github.omkareshwarsinha.raaz;

import android.app.Activity;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String TAG = "RAAZ";
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + APP_HOST + "/index.html";
    private static final int REQ_FILE = 1001;

    private WebView webView;
    private ProgressBar bar;
    private LinearLayout errBox;
    private TextView errTxt;
    private ValueCallback<Uri[]> fileCb;
    private long lastBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.brand_bg));
        webView = new WebView(this);
        root.addView(webView, match());

        bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        bar.setProgressTintList(ColorStateList.valueOf(getColor(R.color.brand_accent)));
        bar.setProgressBackgroundTintList(ColorStateList.valueOf(0x33000000));
        FrameLayout.LayoutParams bp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3), Gravity.TOP);
        root.addView(bar, bp);

        errBox = buildError();
        root.addView(errBox, match());
        setContentView(root);
        configure();
        immersive();
        webView.loadUrl(START_URL);
    }

    private LinearLayout buildError() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(dp(32), dp(32), dp(32), dp(32));
        box.setBackgroundColor(getColor(R.color.brand_bg));
        box.setVisibility(View.GONE);
        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.ic_error);
        LinearLayout.LayoutParams ip = new LinearLayout.LayoutParams(dp(72), dp(72));
        ip.gravity = Gravity.CENTER_HORIZONTAL;
        box.addView(icon, ip);
        TextView title = new TextView(this);
        title.setText(R.string.error_title);
        title.setTextColor(getColor(R.color.brand_text));
        title.setTextSize(22);
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tp.topMargin = dp(16);
        box.addView(title, tp);
        errTxt = new TextView(this);
        errTxt.setText(R.string.error_default);
        errTxt.setTextColor(getColor(R.color.brand_muted));
        errTxt.setTextSize(15);
        errTxt.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams ep = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        ep.topMargin = dp(8);
        box.addView(errTxt, ep);
        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setTextColor(getColor(R.color.brand_text));
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(dp(220), dp(52));
        rp.topMargin = dp(20);
        rp.gravity = Gravity.CENTER_HORIZONTAL;
        box.addView(retry, rp);
        retry.setOnClickListener(v -> {
            errBox.setVisibility(View.GONE);
            webView.loadUrl(START_URL);
        });
        return box;
    }

    private void configure() {
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.setBackgroundColor(Color.BLACK);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setWebViewClient(new Client());
        webView.setWebChromeClient(new Chrome());
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri uri = r.getUrl();
            if (uri != null && APP_HOST.equals(uri.getHost())) return false;
            if (uri != null && uri.getScheme() != null) {
                String sc = uri.getScheme();
                if ("http".equals(sc) || "https".equals(sc) || "upi".equals(sc) || "intent".equals(sc)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                }
            }
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return serve(r.getUrl());
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            errBox.setVisibility(View.GONE);
            bar.setVisibility(View.GONE);
            immersive();
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) {
                Log.e(TAG, "load error: " + e.getDescription());
                errTxt.setText(e.getDescription() == null ? getString(R.string.error_default) : e.getDescription().toString());
                errBox.setVisibility(View.VISIBLE);
            }
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView v, int p) {
            bar.setVisibility(p >= 100 ? View.GONE : View.VISIBLE);
            bar.setProgress(p);
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("image/*");
            if (params != null && params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE)
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(Intent.createChooser(intent, getString(R.string.import_title)), REQ_FILE);
                return true;
            } catch (Exception ex) {
                fileCb = null;
                Toast.makeText(MainActivity.this, "No file picker available", Toast.LENGTH_SHORT).show();
                return false;
            }
        }
    }

    private WebResourceResponse serve(Uri uri) {
        if (uri == null || !"https".equals(uri.getScheme()) || !APP_HOST.equals(uri.getHost())) return null;
        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        if (path.startsWith("/")) path = path.substring(1);
        if (path.contains("..")) return notFound();
        String low = path.toLowerCase(Locale.US);
        String mime = "application/octet-stream";
        if (low.endsWith(".html") || low.endsWith(".htm")) mime = "text/html";
        else if (low.endsWith(".js")) mime = "application/javascript";
        else if (low.endsWith(".css")) mime = "text/css";
        else if (low.endsWith(".woff2")) mime = "font/woff2";
        else if (low.endsWith(".png")) mime = "image/png";
        else if (low.endsWith(".jpg") || low.endsWith(".jpeg")) mime = "image/jpeg";
        else if (low.endsWith(".json")) mime = "application/json";
        try {
            InputStream is = getAssets().open(path);
            return new WebResourceResponse(mime, "UTF-8", is);
        } catch (Exception ex) {
            return notFound();
        }
    }

    private WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8",
                new ByteArrayInputStream("not found".getBytes(StandardCharsets.UTF_8)));
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_FILE || fileCb == null) return;
        Uri[] out = null;
        if (res == RESULT_OK && data != null && data.getData() != null) out = new Uri[]{data.getData()};
        fileCb.onReceiveValue(out);
        fileCb = null;
    }

    private void immersive() {
        View d = getWindow().getDecorView();
        d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override
    public void onBackPressed() {
        if (errBox.getVisibility() == View.VISIBLE) { finish(); return; }
        if (webView != null && webView.canGoBack()) { webView.goBack(); return; }
        long now = SystemClock.elapsedRealtime();
        if (now - lastBack < 2000) { finish(); return; }
        lastBack = now;
        Toast.makeText(this, R.string.back_exit, Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onPause() { super.onPause(); if (webView != null) webView.onPause(); }

    @Override
    protected void onResume() { super.onResume(); if (webView != null) webView.onResume(); immersive(); }

    private FrameLayout.LayoutParams match() {
        return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density + 0.5f); }
}
