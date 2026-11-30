import Capacitor
import WebKit

/// The app's one screen: Capacitor's web view, which shows the bundled offline screen when a page of
/// the site cannot load for want of a connection.
class AppViewController: CAPBridgeViewController {
    private var offlineDelegate: OfflineNavigationDelegate?

    override func capacitorDidLoad() {
        guard let webView = webView, let bridge = bridge else {
            return
        }
        let delegate = OfflineNavigationDelegate(
            capacitor: webView.navigationDelegate,
            offlinePage: bridge.config.localURL.appendingPathComponent("offline.html")
        )
        offlineDelegate = delegate
        webView.navigationDelegate = delegate
        // Swipe from the edge to go back (or forward), as in Safari: the app has no back button.
        webView.allowsBackForwardNavigationGestures = true
    }
}

/// Stands in front of Capacitor's navigation delegate and hands it every call. In addition, when a
/// page cannot load because the device is offline or the site cannot be reached, it opens the bundled
/// offline.html with the page's address (`?url=`), so that "Try again" reopens that page. Other
/// failures (a cancelled load, a link handed to the system browser) are left alone. Capacitor's own
/// `server.errorPath` would show its page for those too, and without the address.
final class OfflineNavigationDelegate: NSObject, WKNavigationDelegate {
    private weak var capacitor: WKNavigationDelegate?
    private let offlinePage: URL

    private static let offlineErrors: Set<Int> = [
        NSURLErrorNotConnectedToInternet,
        NSURLErrorNetworkConnectionLost,
        NSURLErrorTimedOut,
        NSURLErrorCannotFindHost,
        NSURLErrorCannotConnectToHost,
        NSURLErrorDNSLookupFailed,
        NSURLErrorInternationalRoamingOff,
        NSURLErrorDataNotAllowed,
        NSURLErrorCallIsActive
    ]

    init(capacitor: WKNavigationDelegate?, offlinePage: URL) {
        self.capacitor = capacitor
        self.offlinePage = offlinePage
    }

    override func responds(to aSelector: Selector!) -> Bool {
        super.responds(to: aSelector) || (capacitor?.responds(to: aSelector) ?? false)
    }

    override func forwardingTarget(for aSelector: Selector!) -> Any? {
        capacitor?.responds(to: aSelector) == true ? capacitor : nil
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        capacitor?.webView?(webView, didFailProvisionalNavigation: navigation, withError: error)
        showOfflinePage(in: webView, after: error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        capacitor?.webView?(webView, didFail: navigation, withError: error)
        showOfflinePage(in: webView, after: error)
    }

    private func showOfflinePage(in webView: WKWebView, after error: Error) {
        let error = error as NSError
        guard error.domain == NSURLErrorDomain, Self.offlineErrors.contains(error.code) else {
            return
        }
        var page = URLComponents(url: offlinePage, resolvingAgainstBaseURL: false)
        if let failed = (error.userInfo[NSURLErrorFailingURLErrorKey] as? URL) ?? webView.url, failed.scheme == "https" {
            page?.queryItems = [URLQueryItem(name: "url", value: failed.absoluteString)]
        }
        if let url = page?.url {
            webView.load(URLRequest(url: url))
        }
    }
}
