package com.broll.clipbrain.plugins

import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.ByteArrayOutputStream

@CapacitorPlugin(name = "FrameSamplerPlugin")
class FrameSamplerPlugin : Plugin() {

    @PluginMethod
    fun getThumbnail(call: PluginCall) {
        val uriStr = call.getString("uri") ?: return call.reject("uri required")
        val timeUs = call.getLong("timeUs") ?: 1_000_000L // 1s default
        val targetW = call.getInt("width") ?: 128
        val targetH = call.getInt("height") ?: 72
        val uri = android.net.Uri.parse(uriStr)
        val retriever = MediaMetadataRetriever()
        var bmp: Bitmap? = null
        try {
            retriever.setDataSource(context, uri)
            // OPTION_CLOSEST_SYNC for stability
            bmp = retriever.getFrameAtTime(timeUs, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
            if (bmp == null) {
                call.reject("no frame at timeUs=$timeUs")
                return
            }
            // Scale to 128x72 WebP
            val scaled = Bitmap.createScaledBitmap(bmp, targetW, targetH, true)
            val baos = ByteArrayOutputStream()
            scaled.compress(Bitmap.CompressFormat.WEBP, 80, baos)
            val b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
            val ret = JSObject()
            ret.put("base64", b64)
            ret.put("width", targetW)
            ret.put("height", targetH)
            // brightness luma quick calc on scaled 32x32
            val small = Bitmap.createScaledBitmap(scaled, 32, 32, true)
            var sum = 0.0
            for (x in 0 until 32) for (y in 0 until 32) {
                val px = small.getPixel(x, y)
                val r = android.graphics.Color.red(px)
                val g = android.graphics.Color.green(px)
                val b = android.graphics.Color.blue(px)
                sum += 0.2126 * r + 0.7152 * g + 0.0722 * b
            }
            val luma = sum / (32 * 32)
            ret.put("luma", luma)
            // mandatory cleanup per perf-memory skill
            try { bmp.recycle() } catch (_: Exception) {}
            try { scaled.recycle() } catch (_: Exception) {}
            try { small.recycle() } catch (_: Exception) {}
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("getThumbnail failed", e)
        } finally {
            try { retriever.release() } catch (_: Exception) {}
            try { bmp?.recycle() } catch (_: Exception) {}
        }
    }

    @PluginMethod
    fun sampleKeyframes(call: PluginCall) {
        val uriStr = call.getString("uri") ?: return call.reject("uri required")
        val count = call.getInt("count") ?: 3
        val uri = android.net.Uri.parse(uriStr)
        val retriever = MediaMetadataRetriever()
        try {
            retriever.setDataSource(context, uri)
            val durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
            val durMs = durStr?.toLongOrNull() ?: 10000L
            val stepUs = if (count > 0) (durMs * 1000 / (count + 1)) else 1_000_000L
            val out = com.getcapacitor.JSArray()
            for (i in 1..count) {
                val t = stepUs * i
                var bmp: Bitmap? = null
                try {
                    bmp = retriever.getFrameAtTime(t, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
                    if (bmp != null) {
                        val scaled = Bitmap.createScaledBitmap(bmp, 128, 72, true)
                        val baos = ByteArrayOutputStream()
                        scaled.compress(Bitmap.CompressFormat.WEBP, 70, baos)
                        val b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
                        val o = JSObject()
                        o.put("timeUs", t)
                        o.put("base64", b64)
                        out.put(o)
                        try { scaled.recycle() } catch (_: Exception) {}
                    }
                } finally {
                    try { bmp?.recycle() } catch (_: Exception) {}
                }
            }
            val ret = JSObject()
            ret.put("frames", out)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("sampleKeyframes failed", e)
        } finally {
            try { retriever.release() } catch (_: Exception) {}
        }
    }
}
