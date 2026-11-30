package academy.lumenary.scientia;

import android.net.Uri;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Capacitor's web view client, which in addition shows the bundled offline screen (offline.html) when
 * a page cannot load because the device is offline or the site cannot be reached, with the page's
 * address (?url=) so that "Try again" reopens it. HTTP errors (the site's own 404 page, say) are the
 * site's to show. Capacitor's own server.errorPath would show its page for those too, and without the
 * address.
 */
public class OfflineAwareWebViewClient extends BridgeWebViewClient {

    private static final Set<Integer> OFFLINE_ERRORS = new HashSet<>(
        Arrays.asList(
            WebViewClient.ERROR_HOST_LOOKUP,
            WebViewClient.ERROR_CONNECT,
            WebViewClient.ERROR_TIMEOUT,
            WebViewClient.ERROR_IO,
            WebViewClient.ERROR_UNKNOWN
        )
    );

    private final Bridge bridge;

    public OfflineAwareWebViewClient(Bridge bridge) {
        super(bridge);
        this.bridge = bridge;
    }

    @Override
    public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
        super.onReceivedError(view, request, error);
        if (!request.isForMainFrame() || !OFFLINE_ERRORS.contains(error.getErrorCode())) {
            return;
        }
        Uri failed = request.getUrl();
        Uri.Builder page = Uri.parse(bridge.getLocalUrl()).buildUpon().path("/offline.html").clearQuery();
        if ("https".equals(failed.getScheme()) && !bridge.getHost().equalsIgnoreCase(failed.getHost())) {
            page.appendQueryParameter("url", failed.toString());
        }
        view.loadUrl(page.build().toString());
    }
}
