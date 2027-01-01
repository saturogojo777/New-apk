package com.broll.clipbrain;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // REGISTER local plugins BEFORE bridge — must not import Kotlin classes directly (no Kotlin plugin in app module)
        // Use reflection so Java compiler doesn't need Kotlin classpath
        try { registerPlugin((Class) Class.forName("com.broll.clipbrain.plugins.VideoMetadataPlugin")); } catch (Exception ignored) {}
        try { registerPlugin((Class) Class.forName("com.broll.clipbrain.plugins.FrameSamplerPlugin")); } catch (Exception ignored) {}
        try { registerPlugin((Class) Class.forName("com.broll.clipbrain.plugins.PcmAudioExtractorPlugin")); } catch (Exception ignored) {}
        super.onCreate(savedInstanceState);
    }
}
