package com.ssbm.xshoot;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class UpdateChecker {

    private static final String VERSION_JSON_URL = "https://ssbm01.github.io/Xmax.ssbm/version.json";

    public static void check(final Activity activity) {
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(VERSION_JSON_URL + "?t=" + System.currentTimeMillis());
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(5000);
                conn.setReadTimeout(5000);
                conn.setUseCaches(false);

                if (conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                    return;
                }

                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONObject json = new JSONObject(sb.toString());
                int remoteCode = json.optInt("versionCode", BuildConfig.VERSION_CODE);
                String remoteName = json.optString("versionName", "New Version");
                String apkUrl = json.optString("apkUrl", "");
                String changelog = json.optString("changelog", "New improvements and bug fixes.");

                if (remoteCode > BuildConfig.VERSION_CODE && !apkUrl.isEmpty()) {
                    new Handler(Looper.getMainLooper()).post(() -> {
                        if (!activity.isFinishing() && !activity.isDestroyed()) {
                            showUpdateDialog(activity, remoteName, changelog, apkUrl);
                        }
                    });
                }
            } catch (Exception ignored) {
                // Offline বা নেটওয়ার্ক না থাকলে চুপচাপ স্কিপ করবে, গেম খেলায় কোনো বাধা দেবে না
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        }).start();
    }

    private static void showUpdateDialog(Activity activity, String versionName, String changelog, String apkUrl) {
        new AlertDialog.Builder(activity)
                .setTitle("Update Available (" + versionName + ")")
                .setMessage(changelog + "\n\nআপনার সব লেভেল, স্কিন ও সেটিংস সেভ থাকবে।")
                .setCancelable(true)
                .setNegativeButton("Later", null)
                .setPositiveButton("Update Now", (dialog, which) -> {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                            && !activity.getPackageManager().canRequestPackageInstalls()) {
                        Toast.makeText(activity, "Allow 'Install unknown apps' for XShoot, then tap Update again.", Toast.LENGTH_LONG).show();
                        Intent permIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + activity.getPackageName()));
                        activity.startActivity(permIntent);
                        return;
                    }
                    downloadAndInstallApk(activity, apkUrl);
                })
                .show();
    }

    private static void downloadAndInstallApk(Activity activity, String apkUrl) {
        Handler mainHandler = new Handler(Looper.getMainLooper());

        LinearLayout layout = new LinearLayout(activity);
        layout.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (20 * activity.getResources().getDisplayMetrics().density);
        layout.setPadding(pad, pad, pad, pad);

        TextView statusText = new TextView(activity);
        statusText.setText("Downloading XShoot update... 0%");
        layout.addView(statusText);

        ProgressBar progressBar = new ProgressBar(activity, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setIndeterminate(false);
        layout.addView(progressBar);

        AlertDialog progressDialog = new AlertDialog.Builder(activity)
                .setTitle("Updating XShoot")
                .setView(layout)
                .setCancelable(false)
                .create();
        progressDialog.show();

        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                String currentUrl = apkUrl;
                int redirects = 0;
                while (redirects < 5) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(10000);
                    conn.setReadTimeout(15000);
                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_TEMP
                            || code == HttpURLConnection.HTTP_MOVED_PERM
                            || code == HttpURLConnection.HTTP_SEE_OTHER
                            || code == 307 || code == 308) {
                        String nextUrl = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (nextUrl == null || nextUrl.isEmpty()) {
                            break;
                        }
                        currentUrl = nextUrl;
                        redirects++;
                    } else {
                        break;
                    }
                }

                if (conn == null || conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                    throw new Exception("Download failed");
                }

                int totalLength = conn.getContentLength();
                File dir = activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (dir == null) {
                    dir = activity.getCacheDir();
                }
                File outFile = new File(dir, "XShoot_update.apk");
                if (outFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    outFile.delete();
                }

                InputStream in = conn.getInputStream();
                FileOutputStream out = new FileOutputStream(outFile);
                byte[] buffer = new byte[8192];
                long downloaded = 0;
                int count;
                int lastPercent = -1;

                while ((count = in.read(buffer)) != -1) {
                    out.write(buffer, 0, count);
                    downloaded += count;
                    if (totalLength > 0) {
                        int percent = (int) ((downloaded * 100) / totalLength);
                        if (percent != lastPercent) {
                            lastPercent = percent;
                            final int p = percent;
                            mainHandler.post(() -> {
                                progressBar.setProgress(p);
                                statusText.setText("Downloading XShoot update... " + p + "%");
                            });
                        }
                    }
                }
                out.flush();
                out.close();
                in.close();

                mainHandler.post(() -> {
                    if (progressDialog.isShowing()) {
                        progressDialog.dismiss();
                    }
                    installApkFile(activity, outFile);
                });

            } catch (Exception e) {
                mainHandler.post(() -> {
                    if (progressDialog.isShowing()) {
                        progressDialog.dismiss();
                    }
                    Toast.makeText(activity, "Update download failed. Try again later.", Toast.LENGTH_SHORT).show();
                });
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        }).start();
    }

    private static void installApkFile(Activity activity, File apkFile) {
        try {
            Uri apkUri = FileProvider.getUriForFile(
                    activity,
                    BuildConfig.APPLICATION_ID + ".fileprovider",
                    apkFile
            );
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(activity, "Unable to open installer.", Toast.LENGTH_SHORT).show();
        }
    }
}
