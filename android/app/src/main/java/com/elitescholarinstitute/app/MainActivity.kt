package com.elitescholarinstitute.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.app.Dialog
import android.app.DownloadManager
import android.content.ContentValues
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.webkit.MimeTypeMap
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.content.FileProvider
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileNotFoundException
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.Properties

// Keep native Android source build-ready without CI-time source rewriting.
// Website HTML, JavaScript, CSS and JSON are refreshed file-by-file at runtime.
// Build validation also checks the shared account and quiz JavaScript sources.
class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private var authPopup: Dialog? = null
    private var fileChooserCallback: ValueCallback<Array<android.net.Uri>>? = null
    private val offlineHome = "https://appassets.androidplatform.net/index.html"
    private val onlineOrigin = "https://elitescholarinstitute.pages.dev"
    private val diskCache by lazy { File(filesDir, "esi-web-cache").apply { mkdirs() } }
    private val shareDir by lazy { File(cacheDir, "shared").apply { mkdirs() } }
    private val fileChooserRequestCode = 41001
    @Volatile private var updateScanRunning = false
    @Volatile private var updateScanQueued = false

    private fun mimeType(path: String): String {
        val ext = path.substringAfterLast('.', "").lowercase()
        return when (ext) {
            "html", "htm" -> "text/html"
            "js", "mjs" -> "application/javascript"
            "css" -> "text/css"
            "json", "map" -> "application/json"
            "pdf" -> "application/pdf"
            "jpg", "jpeg" -> "image/jpeg"
            "png" -> "image/png"
            "gif" -> "image/gif"
            "webp" -> "image/webp"
            "svg" -> "image/svg+xml"
            "mp4" -> "video/mp4"
            "webm" -> "video/webm"
            "mp3" -> "audio/mpeg"
            "wav" -> "audio/wav"
            "woff" -> "font/woff"
            "woff2" -> "font/woff2"
            "ttf" -> "font/ttf"
            "ico" -> "image/x-icon"
            else -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: "application/octet-stream"
        }
    }

    private fun resourceEncoding(path: String): String? = when (mimeType(path)) {
        "text/html", "application/javascript", "text/css", "application/json", "image/svg+xml" -> "UTF-8"
        else -> null
    }

    private fun cacheKey(pathAndQuery: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(pathAndQuery.toByteArray())
        return digest.joinToString("") { "%02x".format(it) }
    }

    // GitHub's manifest stores Git blob SHA-1 values. Comparing these against
    // the APK-bundled or cached bytes lets first-time update checks skip files
    // that are already identical, without downloading their contents.
    private fun gitBlobSha1(bytes: ByteArray): String {
        val digest = MessageDigest.getInstance("SHA-1")
        digest.update("blob ${bytes.size}\u0000".toByteArray(Charsets.UTF_8))
        val hash = digest.digest(bytes)
        return hash.joinToString("") { "%02x".format(it.toInt() and 0xff) }
    }

    private fun bundledAsset(path: String): WebResourceResponse? = try {
        WebResourceResponse(mimeType(path), resourceEncoding(path), assets.open("site/$path"))
    } catch (_: FileNotFoundException) { null } catch (_: Exception) { null }

    private fun cachedAsset(pathAndQuery: String, path: String): WebResourceResponse? {
        val file = File(diskCache, cacheKey(pathAndQuery))
        if (!file.isFile || file.length() == 0L) return null
        return try { WebResourceResponse(mimeType(path), resourceEncoding(path), file.inputStream()) } catch (_: Exception) { null }
    }

    private fun networkAsset(pathAndQuery: String, path: String, forceDownload: Boolean = false): WebResourceResponse? {
        var connection: HttpURLConnection? = null
        val cachedFile = File(diskCache, cacheKey(pathAndQuery))
        val metadataFile = File(diskCache, cacheKey(pathAndQuery) + ".meta")
        return try {
            val metadata = Properties()
            if (metadataFile.isFile) metadataFile.inputStream().use { metadata.load(it) }
            val c = (URL(onlineOrigin + pathAndQuery).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 9000
                readTimeout = 15000
                useCaches = false
                instanceFollowRedirects = true
                if (!forceDownload && cachedFile.isFile && cachedFile.length() > 0L) {
                    metadata.getProperty("etag")?.takeIf { it.isNotBlank() }?.let {
                        setRequestProperty("If-None-Match", it)
                    }
                    if (getRequestProperty("If-None-Match").isNullOrBlank()) {
                        metadata.getProperty("lastModified")?.takeIf { it.isNotBlank() }?.let {
                            setRequestProperty("If-Modified-Since", it)
                        }
                    }
                }
            }
            connection = c
            val status = c.responseCode
            if (status == HttpURLConnection.HTTP_NOT_MODIFIED && cachedFile.isFile && cachedFile.length() > 0L) {
                return WebResourceResponse(mimeType(path), resourceEncoding(path), cachedFile.inputStream())
            }
            if (status !in 200..299) return null
            val bytes = c.inputStream.use { it.readBytes() }
            if (bytes.isEmpty()) return null
            val temporary = File(diskCache, cacheKey(pathAndQuery) + ".part")
            FileOutputStream(temporary).use { it.write(bytes) }
            if (!temporary.renameTo(cachedFile)) {
                temporary.copyTo(cachedFile, overwrite = true)
                temporary.delete()
            }
            val etag = c.getHeaderField("ETag")
            val lastModified = c.getHeaderField("Last-Modified")
            metadata.clear()
            if (!etag.isNullOrBlank()) metadata.setProperty("etag", etag)
            if (!lastModified.isNullOrBlank()) metadata.setProperty("lastModified", lastModified)
            if (metadata.isNotEmpty()) FileOutputStream(metadataFile).use { metadata.store(it, "ESI per-file update validators") } else metadataFile.delete()
            WebResourceResponse(mimeType(path), resourceEncoding(path), ByteArrayInputStream(bytes))
        } catch (_: Exception) { null } finally { connection?.disconnect() }
    }

    // Every launch, page navigation and app resume requests a fresh manifest check.
    // If a scan is already running, queue one immediate follow-up instead of dropping
    // the request; there is deliberately no five-minute polling/throttle window.
    private fun finishUpdateScan() {
        val rerun = synchronized(this) {
            updateScanRunning = false
            val pending = updateScanQueued
            updateScanQueued = false
            pending
        }
        if (rerun) scanAndUpdateSiteFiles(downloadUpdates = true, forceCheck = true)
    }

    private fun scanAndUpdateSiteFiles(downloadUpdates: Boolean = true, forceCheck: Boolean = false) {
        synchronized(this) {
            if (updateScanRunning) {
                updateScanQueued = true
                return
            }
            updateScanRunning = true
        }
        Thread {
            var checked = 0
            var changed = 0
            try {
                val manifestConnection = (URL("$onlineOrigin/app-update-manifest.json?esi_manifest_check=" + System.currentTimeMillis()).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 12000
                    readTimeout = 20000
                    useCaches = false
                    setRequestProperty("Cache-Control", "no-cache, no-store")
                    setRequestProperty("Pragma", "no-cache")
                }
                val manifestText = manifestConnection.inputStream.bufferedReader().use { it.readText() }
                manifestConnection.disconnect()
                val manifest = org.json.JSONObject(manifestText)
                // The website's generated manifest currently serializes its indexed file
                // list as a JSON object ("0": "index.html", ...). Accept both that
                // format and a JSON array so the APK can reliably detect website changes.
                val fileNames = manifest.optJSONArray("files")?.let { array ->
                    (0 until array.length()).map { index -> array.optString(index, "") }
                } ?: manifest.optJSONObject("files")?.let { objectFiles ->
                    (0 until objectFiles.length()).mapNotNull { index ->
                        objectFiles.optString(index.toString(), "").takeIf { it.isNotBlank() }
                    }
                } ?: throw IllegalStateException("Update manifest has no readable files list")
                val fileHashes = manifest.optJSONObject("fileHashes")
                val pendingUpdates = mutableListOf<Pair<String, String>>()

                for (fileName in fileNames) {
                    val path = fileName.trim().removePrefix("/")
                    if (path.isBlank() || path.contains("..") || path.contains("?") || path.contains("#")) continue
                    if (path == "app-update-manifest.json") continue
                    checked++
                    val cached = File(diskCache, cacheKey("/$path"))
                    val bundledBytes = try { assets.open("site/$path").use { it.readBytes() } } catch (_: Exception) { null }
                    val previous = if (cached.isFile && cached.length() > 0L) cached.readBytes() else bundledBytes
                    val expectedSha = fileHashes?.optString(path, "")?.takeIf {
                        it.matches(Regex("^[a-fA-F0-9]{40}$"))
                    } ?: continue

                    // Every manifest entry is part of the installed website bundle.
                    // A file added after this APK was built must be downloaded too;
                    // otherwise new homepage media and newly published pages stay missing.
                    if (previous == null || !gitBlobSha1(previous).equals(expectedSha, ignoreCase = true)) {
                        pendingUpdates.add(path to expectedSha)
                    }
                }

                if (!downloadUpdates) {
                    getSharedPreferences("esi_site_updates", MODE_PRIVATE).edit()
                        .putLong("lastSuccessfulCheck", System.currentTimeMillis()).apply()
                    val tokenSource = pendingUpdates.joinToString("|") { "${it.first}:${it.second.lowercase()}" }
                    val tokenBytes = MessageDigest.getInstance("SHA-256").digest(tokenSource.toByteArray(Charsets.UTF_8))
                    val token = tokenBytes.joinToString("") { "%02x".format(it.toInt() and 0xff) }
                    runOnUiThread {
                        webView.evaluateJavascript(
                            "window.dispatchEvent(new CustomEvent('esi:update-available',{detail:{count:${pendingUpdates.size},token:'$token'}}));",
                            null
                        )
                        finishUpdateScan()
                    }
                    return@Thread
                }

                // User accepted the prompt: fetch only the files whose local hashes
                // differ from the website manifest, then verify every downloaded file.
                for ((path, expectedSha) in pendingUpdates) {
                    val response = networkAsset("/$path", path, forceDownload = true) ?: continue
                    val fresh = response.data?.use { it.readBytes() } ?: continue
                    if (!gitBlobSha1(fresh).equals(expectedSha, ignoreCase = true)) {
                        File(diskCache, cacheKey("/$path")).delete()
                        continue
                    }
                    changed++
                }

                getSharedPreferences("esi_site_updates", MODE_PRIVATE).edit()
                    .putLong("lastSuccessfulCheck", System.currentTimeMillis()).apply()
                runOnUiThread {
                    if (changed > 0) {
                        Toast.makeText(this, "ESI updated $changed website file(s).", Toast.LENGTH_LONG).show()
                    }
                    webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('esi:files-updated',{detail:{checked:$checked,updated:$changed}}));",
                        null
                    )
                    // Activate downloaded HTML, scripts and media immediately in the
                    // current WebView instead of leaving the old page in memory.
                    if (changed > 0) webView.post { webView.reload() }
                    finishUpdateScan()
                }
            } catch (_: Exception) {
                runOnUiThread {
                    Toast.makeText(this, "Update check unavailable. Your saved ESI data is safe.", Toast.LENGTH_LONG).show()
                    webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('esi:files-updated',{detail:{error:true}}));",
                        null
                    )
                    finishUpdateScan()
                }
            }
        }.start()
    }

    private fun localOrCachedAsset(request: WebResourceRequest): WebResourceResponse? {
        val uri = request.url
        if (uri.host != "appassets.androidplatform.net") return null
        val path = uri.path?.removePrefix("/") ?: return null
        if (path.isEmpty()) return null
        val pathAndQuery = if (uri.query.isNullOrEmpty()) "/$path" else "/$path?" + uri.query

        // Native ESI uses a cache-first, user-approved update model.
        // Never fetch a newer website file while rendering a page: doing so
        // would silently overwrite the old copy before the manifest comparison
        // and would make the update popup disappear.
        val extension = path.substringAfterLast('.', "").lowercase()
        val liveUpdatable = extension in setOf(
            "html", "htm", "js", "mjs", "css", "json",
            "jpg", "jpeg", "png", "gif", "webp", "svg", "ico",
            "mp4", "webm", "woff", "woff2", "ttf"
        )

        // Query strings are cache-busters, not separate app files. An accepted
        // update is stored under the canonical path and becomes active here.
        if (liveUpdatable) {
            cachedAsset("/$path", path)?.let { return it }
            bundledAsset(path)?.let { return it }
            // Files outside the bundled update set can still load normally.
            return networkAsset("/$path", path)
        }

        cachedAsset(pathAndQuery, path)?.let { return it }
        if (pathAndQuery != "/$path") cachedAsset("/$path", path)?.let { return it }
        bundledAsset(path)?.let { return it }
        return networkAsset(pathAndQuery, path)
    }

    private fun sanitizeDownloadName(name: String, url: String, mime: String): String {
        val guessed = URLUtil.guessFileName(url, null, mime)
        val candidate = name.substringAfterLast('/').trim().ifBlank { guessed }
        return candidate.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { guessed.ifBlank { "download" } }
    }

    private fun saveLocalDownload(name: String, mime: String, bytes: ByteArray) {
        val safeName = sanitizeDownloadName(name, name, mime)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                put(MediaStore.Downloads.MIME_TYPE, mime.ifBlank { "application/octet-stream" })
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("Unable to create download")
            try {
                contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                    ?: throw IllegalStateException("Unable to open download")
                val done = ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }
                contentResolver.update(uri, done, null, null)
            } catch (e: Exception) {
                contentResolver.delete(uri, null, null)
                throw e
            }
        } else {
            val dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: filesDir
            dir.mkdirs()
            File(dir, safeName).writeBytes(bytes)
        }
        runOnUiThread { Toast.makeText(this, "Downloaded: $safeName", Toast.LENGTH_SHORT).show() }
    }

    private fun downloadAppAsset(url: String, requestedName: String, requestedMime: String) {
        Thread {
            try {
                val uri = Uri.parse(url)
                val path = uri.path?.removePrefix("/") ?: throw FileNotFoundException("Missing asset path")
                val pathAndQuery = if (uri.query.isNullOrEmpty()) "/$path" else "/$path?${uri.query}"
                val mime = requestedMime.ifBlank { mimeType(path) }
                val name = sanitizeDownloadName(requestedName, path, mime)
                val bytes = try {
                    assets.open("site/$path").use { it.readBytes() }
                } catch (_: Exception) {
                    val cached = File(diskCache, cacheKey(pathAndQuery))
                    if (cached.isFile && cached.length() > 0L) {
                        cached.readBytes()
                    } else {
                        val response = networkAsset(pathAndQuery, path)
                            ?: throw FileNotFoundException("Unable to fetch $path")
                        response.data?.use { it.readBytes() }
                            ?: throw FileNotFoundException("Empty asset $path")
                    }
                }
                saveLocalDownload(name, mime, bytes)
            } catch (_: Exception) {
                runOnUiThread { Toast.makeText(this, "Download failed", Toast.LENGTH_SHORT).show() }
            }
        }.start()
    }

    private fun startNativeDownload(url: String, requestedName: String, requestedMime: String, contentDisposition: String? = null) {
        val uri = Uri.parse(url)
        val mime = requestedMime.ifBlank { mimeType(uri.path ?: url) }
        val guessedName = URLUtil.guessFileName(url, contentDisposition, mime)
        val name = sanitizeDownloadName(requestedName.ifBlank { guessedName }, url, mime)
        if (uri.host == "appassets.androidplatform.net") {
            downloadAppAsset(url, name, mime)
            return
        }
        if (uri.scheme == "http" || uri.scheme == "https") {
            try {
                val manager = getSystemService(DownloadManager::class.java)
                    ?: throw IllegalStateException("Download service unavailable")
                val request = DownloadManager.Request(uri).apply {
                    setTitle(name)
                    setDescription("Elite Scholar Institute")
                    setMimeType(mime)
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name)
                    addRequestHeader("User-Agent", webView.settings.userAgentString)
                    val cookie = CookieManager.getInstance().getCookie(url)
                    if (!cookie.isNullOrBlank()) addRequestHeader("Cookie", cookie)
                }
                manager.enqueue(request)
                Toast.makeText(this, "Download started: $name", Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {
                Toast.makeText(this, "Download failed", Toast.LENGTH_SHORT).show()
            }
            return
        }
        Toast.makeText(this, "Unsupported download", Toast.LENGTH_SHORT).show()
    }

    private fun injectAppJs() = webView.evaluateJavascript(buildAndroidBridgeJs(), null)

    private fun buildAndroidBridgeJs(): String = """
        (function(){
          if(!window.ESIAndroid || window.__esiAndroidBridgeInstalled) return;
          window.__esiAndroidBridgeInstalled = true;
          navigator.canShare = function(data){
            data = data || {};
            return !!(data.files && data.files.length) || !!data.text || !!data.url;
          };
          navigator.share = function(data){
            data = data || {};
            if(data.files && data.files.length){
              const file = data.files[0];
              return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = function(){
                  try {
                    const result = String(reader.result || '');
                    const comma = result.indexOf(',');
                    const base64 = comma >= 0 ? result.slice(comma+1) : result;
                    const chunkSize = 180000;
                    window.ESIAndroid.beginShareFile(file.name || 'shared_file', file.type || 'application/octet-stream', data.title || '', data.text || '');
                    for(let i=0; i<base64.length; i+=chunkSize){
                      window.ESIAndroid.appendShareChunk(base64.slice(i, i+chunkSize));
                    }
                    window.ESIAndroid.finishShareFile();
                    resolve();
                  } catch(e){ reject(e); }
                };
                reader.onerror = () => reject(reader.error || new Error('Unable to read file'));
                reader.readAsDataURL(file);
              });
            }
            window.ESIAndroid.share(data.title || 'Elite Scholar Institute', data.text || '', data.url || '');
            return Promise.resolve();
          };
          if(!document.getElementById('esiNativeUpdateButton')){
            const updateButton = document.createElement('button');
            updateButton.id = 'esiNativeUpdateButton';
            updateButton.type = 'button';
            updateButton.textContent = '↻ Check ESI updates';
            updateButton.setAttribute('aria-label','Check for ESI file updates');
            updateButton.style.cssText = 'position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147483000;border:1px solid rgba(212,175,55,.75);border-radius:999px;padding:9px 13px;background:#04142f;color:#fff;font:600 11px system-ui;box-shadow:0 3px 12px rgba(0,0,0,.28);opacity:.92';
            updateButton.addEventListener('click',function(){
              if(window.ESIAndroid && typeof window.ESIAndroid.checkForUpdates === 'function'){
                updateButton.disabled = true;
                updateButton.textContent = 'Checking ESI files…';
                window.ESIAndroid.checkForUpdates();
                window.addEventListener('esi:files-updated',function(){
                  updateButton.disabled = false;
                  updateButton.textContent = '↻ Check ESI updates';
                },{once:true});
                setTimeout(function(){updateButton.disabled=false;updateButton.textContent='↻ Check ESI updates';},60000);
              }
            });
            document.body.appendChild(updateButton);
          }
          document.addEventListener('click', function(event){
            const anchor = event.target && event.target.closest ? event.target.closest('a[download]') : null;
            if(!anchor) return;
            const href = anchor.href || anchor.getAttribute('href') || '';
            if(!href) return;
            event.preventDefault();
            event.stopPropagation();
            const name = anchor.getAttribute('download') || '';
            const type = anchor.dataset.mime || '';
            if(href.indexOf('blob:') === 0 || href.indexOf('data:') === 0){
              fetch(href).then(r => r.blob()).then(blob => {
                const reader = new FileReader();
                reader.onload = function(){
                  const result = String(reader.result || '');
                  const comma = result.indexOf(',');
                  const base64 = comma >= 0 ? result.slice(comma + 1) : result;
                  const chunkSize = 180000;
                  window.ESIAndroid.beginDownloadFile(name || 'download', blob.type || type || 'application/octet-stream');
                  for(let i=0; i<base64.length; i+=chunkSize){
                    window.ESIAndroid.appendDownloadChunk(base64.slice(i, i+chunkSize));
                  }
                  window.ESIAndroid.finishDownloadFile();
                };
                reader.readAsDataURL(blob);
              }).catch(() => window.ESIAndroid.downloadUrl(href, name, type));
            } else {
              window.ESIAndroid.downloadUrl(href, name, type);
            }
          }, true);
        })();
    """.trimIndent()

    inner class AndroidBridge {
        private var pendingFile: File? = null
        private var pendingMime = "application/octet-stream"
        private var pendingTitle = ""
        private var pendingText = ""
        private var pendingOutput: FileOutputStream? = null
        private var pendingDownloadName = "download"
        private var pendingDownloadMime = "application/octet-stream"
        private var pendingDownloadOutput: FileOutputStream? = null

        @JavascriptInterface
        fun beginShareFile(name: String, mime: String, title: String, text: String) {
            synchronized(this) {
                pendingOutput?.close()
                val safeName = name.substringAfterLast('/').ifBlank { "shared_file" }
                pendingFile = File(shareDir, safeName)
                pendingMime = mime.ifBlank { "application/octet-stream" }
                pendingTitle = title
                pendingText = text
                pendingOutput = FileOutputStream(pendingFile!!, false)
            }
        }

        @JavascriptInterface
        fun appendShareChunk(chunk: String) {
            synchronized(this) {
                val out = pendingOutput ?: throw IllegalStateException("No share file is open")
                out.write(Base64.decode(chunk, Base64.DEFAULT))
            }
        }

        @JavascriptInterface
        fun finishShareFile() {
            val file: File
            val mime: String
            val title: String
            val text: String
            synchronized(this) {
                pendingOutput?.flush()
                pendingOutput?.close()
                pendingOutput = null
                file = pendingFile ?: throw IllegalStateException("No share file is open")
                mime = pendingMime
                title = pendingTitle
                text = pendingText
                pendingFile = null
            }
            runOnUiThread { shareLocalFile(file, mime, title, text) }
        }

        @JavascriptInterface
        fun beginDownloadFile(name: String, mime: String) {
            synchronized(this) {
                pendingDownloadOutput?.close()
                pendingDownloadName = name.substringAfterLast('/').ifBlank { "download" }
                pendingDownloadMime = mime.ifBlank { "application/octet-stream" }
                pendingDownloadOutput = FileOutputStream(File(cacheDir, "esi-download-${System.nanoTime()}.part"), false)
            }
        }

        @JavascriptInterface
        fun appendDownloadChunk(chunk: String) {
            synchronized(this) {
                val out = pendingDownloadOutput ?: throw IllegalStateException("No download is open")
                out.write(Base64.decode(chunk, Base64.DEFAULT))
            }
        }

        @JavascriptInterface
        fun finishDownloadFile() {
            val temp: File
            val name: String
            val mime: String
            synchronized(this) {
                pendingDownloadOutput?.flush()
                pendingDownloadOutput?.close()
                pendingDownloadOutput = null
                temp = File(cacheDir, "esi-download-temp-${System.nanoTime()}.bin")
                throwIfNoPendingDownload(temp)
                name = pendingDownloadName
                mime = pendingDownloadMime
            }
            Thread {
                try {
                    saveLocalDownload(name, mime, temp.readBytes())
                } catch (_: Exception) {
                    runOnUiThread { Toast.makeText(this@MainActivity, "Download failed", Toast.LENGTH_SHORT).show() }
                } finally {
                    temp.delete()
                }
            }.start()
        }

        private fun throwIfNoPendingDownload(target: File) {
            val candidates = cacheDir.listFiles { file -> file.name.startsWith("esi-download-") && file.name.endsWith(".part") }
            val source = candidates?.maxByOrNull { it.lastModified() } ?: throw IllegalStateException("No download is open")
            if (!source.renameTo(target)) {
                source.copyTo(target, overwrite = true)
                source.delete()
            }
        }

        @JavascriptInterface
        fun checkForWebsiteUpdates() {
            // Download and verify changed website assets automatically; no prompt or polling delay.
            scanAndUpdateSiteFiles(downloadUpdates = true, forceCheck = true)
        }

        @JavascriptInterface
        fun checkForUpdates() {
            runOnUiThread { Toast.makeText(this@MainActivity, "Checking ESI files...", Toast.LENGTH_SHORT).show() }
            scanAndUpdateSiteFiles(downloadUpdates = true, forceCheck = true)
        }

        @JavascriptInterface
        fun downloadUrl(url: String, name: String, mime: String) {
            runOnUiThread { startNativeDownload(url, name, mime) }
        }

        @JavascriptInterface
        fun openPdf(name: String, base64: String) {
            try {
                val safeName = name.substringAfterLast('/').ifBlank { "document.pdf" }
                val file = File(shareDir, safeName)
                FileOutputStream(file, false).use { out ->
                    out.write(Base64.decode(base64, Base64.DEFAULT))
                    out.flush()
                }
                runOnUiThread { openLocalPdf(file) }
            } catch (_: Exception) {
                runOnUiThread { Toast.makeText(this@MainActivity, "Unable to open PDF", Toast.LENGTH_SHORT).show() }
            }
        }

        @JavascriptInterface
        fun share(title: String, text: String, url: String) {
            runOnUiThread {
                val safeUrl = if (url.startsWith("https://appassets.androidplatform.net/")) {
                    onlineOrigin + url.removePrefix("https://appassets.androidplatform.net")
                } else url
                val body = if (safeUrl.isBlank()) text else if (text.isBlank()) safeUrl else "$text\n$safeUrl"
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, title)
                    putExtra(Intent.EXTRA_TEXT, body)
                }
                startActivity(Intent.createChooser(intent, "Share with"))
            }
        }
    }

    private val androidBridge = AndroidBridge()

    private fun openLocalPdf(file: File) {
        try {
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", file)
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/pdf")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(intent, "Open PDF with"))
        } catch (_: Exception) {
            Toast.makeText(this, "No PDF viewer is available", Toast.LENGTH_SHORT).show()
        }
    }

    private fun shareLocalFile(file: File, mime: String, title: String, text: String) {
        try {
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", file)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = mime.ifBlank { "application/octet-stream" }
                putExtra(Intent.EXTRA_STREAM, uri)
                if (text.isNotBlank()) putExtra(Intent.EXTRA_TEXT, text)
                if (title.isNotBlank()) putExtra(Intent.EXTRA_SUBJECT, title)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(intent, "Share with"))
        } catch (_: Exception) {
            Toast.makeText(this, "Unable to share file", Toast.LENGTH_SHORT).show()
        }
    }

    private fun acceptFileChooser(callback: ValueCallback<Array<android.net.Uri>>?, params: WebChromeClient.FileChooserParams): Boolean {
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = callback
        val intent = try {
            params.createIntent().apply {
                addCategory(Intent.CATEGORY_OPENABLE)
                if (params.acceptTypes.isNotEmpty()) putExtra(Intent.EXTRA_MIME_TYPES, params.acceptTypes.filter { it.isNotBlank() }.toTypedArray())
            }
        } catch (_: Exception) {
            Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                addCategory(Intent.CATEGORY_OPENABLE)
                type = "*/*"
            }
        }
        return try {
            startActivityForResult(intent, fileChooserRequestCode)
            true
        } catch (_: Exception) {
            fileChooserCallback?.onReceiveValue(null)
            fileChooserCallback = null
            false
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == fileChooserRequestCode) {
            val callback = fileChooserCallback
            fileChooserCallback = null
            if (callback != null) {
                val results = if (resultCode == RESULT_OK && data != null) {
                    WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                } else null
                callback.onReceiveValue(results)
            }
            return
        }
        super.onActivityResult(requestCode, resultCode, data)
    }

    private fun openTelegramLink(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase()
        val host = uri.host?.lowercase()
        val isTelegram = scheme == "tg" ||
                host == "t.me" ||
                host == "www.t.me" ||
                host == "telegram.me" ||
                host == "www.telegram.me"
        if (!isTelegram) return false
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: Exception) {
            false
        }
    }

    private fun incomingInvitationUrl(source: Intent?): String? {
        val uri = source?.data ?: return null
        if (uri.scheme != "https" || uri.host != "elitescholarinstitute.pages.dev" || uri.path != "/quiz.html") return null
        val kind = uri.getQueryParameter("esiInvite")
        val id = when (kind) {
            "room" -> uri.getQueryParameter("roomId")
            "tournament" -> uri.getQueryParameter("tournamentId")
            else -> null
        } ?: return null
        if (!Regex("^[A-Za-z0-9_-]{6,128}$").matches(id)) return null
        val query = uri.encodedQuery?.let { "?$it" } ?: return null
        return onlineOrigin + "/quiz.html" + query
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            scanAndUpdateSiteFiles(downloadUpdates = true, forceCheck = true)
        }
    }

    override fun onPause() {
        super.onPause()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        webView = WebView(this)
        webView.layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(true)
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = true
            builtInZoomControls = false
            displayZoomControls = false
            userAgentString = "$userAgentString ESIAndroid/4.10"
        }
        webView.addJavascriptInterface(androidBridge, "ESIAndroid")
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)
        webView.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            startNativeDownload(url, URLUtil.guessFileName(url, contentDisposition, mimeType), mimeType, contentDisposition)
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(message ?: "").setPositiveButton("OK") { _, _ -> result.confirm() }.setOnCancelListener { result.cancel() }.show()
                return true
            }
            override fun onJsConfirm(view: WebView?, url: String?, message: String?, result: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(message ?: "").setPositiveButton("OK") { _, _ -> result.confirm() }.setNegativeButton("Cancel") { _, _ -> result.cancel() }.setOnCancelListener { result.cancel() }.show()
                return true
            }
            override fun onShowFileChooser(view: WebView?, filePathCallback: ValueCallback<Array<android.net.Uri>>?, fileChooserParams: FileChooserParams?): Boolean {
                if (fileChooserParams == null) {
                    filePathCallback?.onReceiveValue(null)
                    return false
                }
                return acceptFileChooser(filePathCallback, fileChooserParams)
            }
            override fun onCreateWindow(view: WebView?, isDialog: Boolean, isUserGesture: Boolean, resultMsg: android.os.Message?): Boolean {
                if (!isUserGesture || resultMsg == null) return false
                val popup = WebView(this@MainActivity)
                popup.settings.javaScriptEnabled = true
                popup.settings.domStorageEnabled = true
                popup.settings.databaseEnabled = true
                popup.settings.javaScriptCanOpenWindowsAutomatically = true
                popup.settings.setSupportMultipleWindows(true)
                CookieManager.getInstance().setAcceptCookie(true)
                CookieManager.getInstance().setAcceptThirdPartyCookies(popup, true)
                val dialog = Dialog(this@MainActivity)
                popup.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                        val uri = request.url
                        if (openTelegramLink(uri)) return true
                        if (uri.scheme == "whatsapp" || uri.host == "wa.me" || uri.host == "api.whatsapp.com") {
                            return try {
                                startActivity(Intent(Intent.ACTION_VIEW, uri))
                                true
                            } catch (_: Exception) {
                                false
                            }
                        }
                        return false
                    }
                }
                popup.webChromeClient = object : WebChromeClient() { override fun onCloseWindow(window: WebView?) { dialog.dismiss() } }
                dialog.setContentView(popup)
                dialog.setOnDismissListener { popup.stopLoading(); popup.destroy(); if (authPopup === dialog) authPopup = null }
                authPopup = dialog
                dialog.show()
                dialog.window?.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                (resultMsg.obj as? WebView.WebViewTransport)?.webView = popup
                resultMsg.sendToTarget()
                return true
            }
            override fun onCloseWindow(window: WebView?) { authPopup?.dismiss(); authPopup = null }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? = localOrCachedAsset(request) ?: super.shouldInterceptRequest(view, request)
            override fun onPageFinished(view: WebView, url: String?) {
                super.onPageFinished(view, url)
                injectAppJs()
                if (url?.startsWith(onlineOrigin) == true || url?.startsWith("https://appassets.androidplatform.net/") == true) {
                    scanAndUpdateSiteFiles(downloadUpdates = true, forceCheck = true)
                }
            }
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (openTelegramLink(uri)) return true
                if (uri.scheme == "whatsapp" || uri.host == "wa.me" || uri.host == "api.whatsapp.com") {
                    return try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                        true
                    } catch (_: Exception) {
                        false
                    }
                }
                if (uri.scheme == "http" || uri.scheme == "https") return false
                if (uri.scheme == "blob" && uri.toString().startsWith("blob:")) {
                    val quoted = org.json.JSONObject.quote(uri.toString())
                    view.evaluateJavascript("fetch($quoted).then(r=>r.blob()).then(b=>{const x=new FileReader();x.onload=()=>{const s=String(x.result||'');window.ESIAndroid.beginDownloadFile('document.pdf','application/pdf');window.ESIAndroid.appendDownloadChunk(s.slice(s.indexOf(',')+1));window.ESIAndroid.finishDownloadFile()};x.readAsDataURL(b)})", null)
                    return true
                }
                return try { startActivity(Intent(Intent.ACTION_VIEW, uri)); true } catch (_: Exception) { true }
            }
        }

        if (savedInstanceState == null) webView.loadUrl(incomingInvitationUrl(intent) ?: offlineHome) else webView.restoreState(savedInstanceState)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { if (webView.canGoBack()) webView.goBack() else finish() }
        })
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        incomingInvitationUrl(intent)?.let { webView.loadUrl(it) }
    }

    override fun onSaveInstanceState(outState: Bundle) { webView.saveState(outState); super.onSaveInstanceState(outState) }

    override fun onDestroy() {
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = null
        authPopup?.dismiss(); authPopup = null
        webView.removeJavascriptInterface("ESIAndroid")
        webView.stopLoading(); webView.webChromeClient = null
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.destroy(); super.onDestroy()
    }
}
