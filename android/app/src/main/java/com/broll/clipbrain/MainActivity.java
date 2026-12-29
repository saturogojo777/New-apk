package com.broll.clipbrain;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Plugins registered via Capacitor annotation:
        // VideoMetadataPlugin, FrameSamplerPlugin, PcmAudioExtractorPlugin
    }
}
