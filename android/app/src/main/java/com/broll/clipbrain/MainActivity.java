package com.broll.clipbrain;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // REGISTER local plugins BEFORE bridge -> ensures Capacitor bridge sees them on Oppo
        registerPlugin(com.broll.clipbrain.plugins.VideoMetadataPlugin.class);
        registerPlugin(com.broll.clipbrain.plugins.FrameSamplerPlugin.class);
        registerPlugin(com.broll.clipbrain.plugins.PcmAudioExtractorPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
