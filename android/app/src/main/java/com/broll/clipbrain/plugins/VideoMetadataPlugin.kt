package com.broll.clipbrain.plugins

import android.content.ContentUris
import android.content.Intent
import android.provider.MediaStore
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.media.MediaMetadataRetriever
import android.media.MediaExtractor
import android.media.MediaFormat
import androidx.core.content.ContextCompat
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback

@CapacitorPlugin(
    name = "VideoMetadataPlugin",
    permissions = [
        Permission(alias = "storage", strings = [Manifest.permission.READ_MEDIA_VIDEO, Manifest.permission.READ_EXTERNAL_STORAGE])
    ]
)
class VideoMetadataPlugin : Plugin() {

    private fun requiredPermission(): String {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            Manifest.permission.READ_MEDIA_VIDEO
        } else {
            Manifest.permission.READ_EXTERNAL_STORAGE
        }
    }

    @PluginMethod
    fun checkPermission(call: PluginCall) {
        val perm = requiredPermission()
        val granted = ContextCompat.checkSelfPermission(context, perm) == PackageManager.PERMISSION_GRANTED
        val ret = JSObject()
        ret.put("granted", granted)
        ret.put("state", if (granted) "granted" else "prompt")
        ret.put("permission", perm)
        call.resolve(ret)
    }

    @PluginMethod
    fun requestPermission(call: PluginCall) {
        val perm = requiredPermission()
        // Use Capacitor permission system — will show system dialog on Oppo
        requestPermissionForAlias("storage", call, "permissionCallback")
    }

    @PermissionCallback
    private fun permissionCallback(call: PluginCall) {
        val perm = requiredPermission()
        val granted = ContextCompat.checkSelfPermission(context, perm) == PackageManager.PERMISSION_GRANTED
        val ret = JSObject()
        ret.put("granted", granted)
        ret.put("state", if (granted) "granted" else "denied")
        if (granted) call.resolve(ret) else call.reject("Permission denied: $perm — grant in Settings → Permissions → Photos and Videos → Allow all")
    }

    @PluginMethod
    fun listVideos(call: PluginCall) {
        try {
            val projection = arrayOf(
                MediaStore.Video.Media._ID,
                MediaStore.Video.Media.DISPLAY_NAME,
                MediaStore.Video.Media.DURATION,
                MediaStore.Video.Media.WIDTH,
                MediaStore.Video.Media.HEIGHT,
                MediaStore.Video.Media.SIZE,
                MediaStore.Video.Media.DATE_TAKEN
            )
            val cursor = context.contentResolver.query(
                MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
                projection,
                null,
                null,
                "${MediaStore.Video.Media.DATE_TAKEN} DESC"
            )
            val out = JSArray()
            cursor?.use { c ->
                val idCol = c.getColumnIndexOrThrow(MediaStore.Video.Media._ID)
                val nameCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.DISPLAY_NAME)
                val durCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.DURATION)
                val wCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.WIDTH)
                val hCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.HEIGHT)
                val sizeCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.SIZE)
                val dateCol = c.getColumnIndexOrThrow(MediaStore.Video.Media.DATE_TAKEN)
                while (c.moveToNext()) {
                    val id = c.getLong(idCol)
                    val uri = ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id)
                    val obj = JSObject()
                    obj.put("id", id)
                    obj.put("uri", uri.toString())
                    obj.put("displayName", c.getString(nameCol))
                    obj.put("durationMs", c.getLong(durCol))
                    obj.put("width", c.getInt(wCol))
                    obj.put("height", c.getInt(hCol))
                    obj.put("fileSize", c.getLong(sizeCol))
                    obj.put("dateTaken", if (!c.isNull(dateCol)) c.getString(dateCol) else null)
                    // Enrich with retriever for rotation/hasAudio/bitrate when needed
                    // Keep cursor path fast; detailed per-file enrichment is via getMetadata()
                    out.put(obj)
                }
            }
            val ret = JSObject()
            ret.put("videos", out)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("listVideos failed", e)
        }
    }

    @PluginMethod
    fun getMetadata(call: PluginCall) {
        val uriStr = call.getString("uri") ?: return call.reject("uri required")
        val uri = android.net.Uri.parse(uriStr)
        val retriever = MediaMetadataRetriever()
        try {
            retriever.setDataSource(context, uri)
            val width = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull() ?: 0
            val height = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull() ?: 0
            val rotation = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
            val duration = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L
            val bitrate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE)?.toIntOrNull()
            val hasAudio = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO)?.let { it == "yes" } ?: true
            val mime = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_MIMETYPE)
            // Try extractor for fps
            var fps: Double? = null
            try {
                val extractor = MediaExtractor()
                extractor.setDataSource(context, uri, null)
                for (i in 0 until extractor.trackCount) {
                    val fmt = extractor.getTrackFormat(i)
                    val m = fmt.getString(MediaFormat.KEY_MIME) ?: ""
                    if (m.startsWith("video/") && fmt.containsKey(MediaFormat.KEY_FRAME_RATE)) {
                        fps = fmt.getInteger(MediaFormat.KEY_FRAME_RATE).toDouble()
                        break
                    }
                }
                extractor.release()
            } catch (_: Exception) {}
            val ret = JSObject()
            ret.put("width", width)
            ret.put("height", height)
            ret.put("rotation", rotation)
            ret.put("durationMs", duration)
            ret.put("bitrate", bitrate)
            ret.put("hasAudio", hasAudio)
            ret.put("mime", mime)
            ret.put("fps", fps)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("getMetadata failed", e)
        } finally {
            try { retriever.release() } catch (_: Exception) {}
        }
    }

    @PluginMethod
    fun pickFolder(call: PluginCall) {
        // Launch SAF picker — result handled via ActivityResult
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
        startActivityForResult(call, intent, "pickFolderResult")
    }

    @com.getcapacitor.annotation.ActivityCallback
    fun pickFolderResult(call: PluginCall, result: androidx.activity.result.ActivityResult) {
        // For PR1: return persisted uri permission + re-query MediaStore
        // Real impl will query DocumentsContract children; for now echo granted
        val ret = JSObject()
        ret.put("granted", result.resultCode == android.app.Activity.RESULT_OK)
        call.resolve(ret)
    }
}
