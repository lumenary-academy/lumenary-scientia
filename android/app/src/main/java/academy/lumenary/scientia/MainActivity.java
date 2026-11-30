package academy.lumenary.scientia;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // The bundled offline screen when a page of the site cannot load for want of a connection.
        bridge.setWebViewClient(new OfflineAwareWebViewClient(bridge));
    }
}
