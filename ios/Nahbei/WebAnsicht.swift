import SwiftUI
import WebKit
import MediaPlayer

enum Ziel {
    static let start = URL(string: "https://cbadjo4917-gif.github.io/musik/")!
    static let host = "cbadjo4917-gif.github.io"
}

/// Die Web-App in einer WKWebView – ohne Adressleiste, Links nach außen gesperrt.
struct WebAnsicht: UIViewRepresentable {
    @EnvironmentObject var zustand: AppZustand

    func makeCoordinator() -> Koordinator { Koordinator(zustand: zustand) }

    func makeUIView(context: Context) -> WKWebView {
        let konf = WKWebViewConfiguration()
        konf.allowsInlineMediaPlayback = true
        konf.mediaTypesRequiringUserActionForPlayback = []
        konf.allowsAirPlayForMediaPlayback = true
        konf.websiteDataStore = .default()                  // dauerhafter Speicher (KI-Schlüssel, Erinnerungen …)
        konf.userContentController.add(context.coordinator, name: "nahbei")
        // Die Web-App erfährt, dass sie in der nahbei-App läuft
        let skript = WKUserScript(source: "window.NAHBEI_APP = true; window.NAHBEI_KAMERA = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true)
        konf.userContentController.addUserScript(skript)
        // Werbung in eingebetteten YouTube-Videos: „Überspringen“ antippen, sobald YouTube es anbietet
        let werbung = WKUserScript(source: """
        (function () { if (!/(^|\\.)youtube(-nocookie)?\\.com$/.test(location.hostname)) return;
          setInterval(function () { var b = document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-overlay-close-button');
            if (b && b.offsetParent !== null) b.click(); }, 500); })();
        """, injectionTime: .atDocumentEnd, forMainFrameOnly: false)
        konf.userContentController.addUserScript(werbung)

        let web = WKWebView(frame: .zero, configuration: konf)
        if #available(iOS 16.4, *) { web.isInspectable = true }   // Fehlersuche: am Mac in Safari → Entwickler → iPad
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false                      // kein „Ziehen zum Aktualisieren“
        web.isOpaque = false
        web.backgroundColor = .black
        if #available(iOS 16.4, *) { web.isInspectable = false }
        context.coordinator.web = web

        // Verstecktes Admin-Menü: drei Finger 3 Sekunden auf den Bildschirm
        let lang = UILongPressGestureRecognizer(target: context.coordinator, action: #selector(Koordinator.adminGeste(_:)))
        lang.numberOfTouchesRequired = 3
        lang.minimumPressDuration = 3
        lang.cancelsTouchesInView = false
        lang.delegate = context.coordinator
        web.addGestureRecognizer(lang)

        // Akku: Stand und Ladekabel an die Web-App melden (Safari selbst kann den Akku nicht lesen)
        UIDevice.current.isBatteryMonitoringEnabled = true
        let k = context.coordinator
        NotificationCenter.default.addObserver(k, selector: #selector(Koordinator.akkuMelden), name: UIDevice.batteryLevelDidChangeNotification, object: nil)
        NotificationCenter.default.addObserver(k, selector: #selector(Koordinator.akkuMelden), name: UIDevice.batteryStateDidChangeNotification, object: nil)
        k.akkuTimer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak k] _ in k?.akkuMelden() }

        web.load(URLRequest(url: Ziel.start, cachePolicy: .reloadRevalidatingCacheData))
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {
        let k = context.coordinator
        if zustand.neuLaden != k.letztesNeuLaden { k.letztesNeuLaden = zustand.neuLaden; web.reload() }
        if zustand.zurStartseite != k.letzteStartseite {
            k.letzteStartseite = zustand.zurStartseite
            web.load(URLRequest(url: Ziel.start, cachePolicy: .reloadRevalidatingCacheData))
        }
    }

    final class Koordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, UIGestureRecognizerDelegate {
        let zustand: AppZustand
        weak var web: WKWebView?
        var letztesNeuLaden = 0, letzteStartseite = 0
        var wlanBis = Date.distantPast        // kurz erlaubt: Anmeldeseite des Heim-WLANs
        var helligkeitVorher: CGFloat? = nil  // Helligkeit vor der Nachtruhe
        let wlan = WLANAutomatik()           // meldet das iPad selbst im Heim-WLAN an

        init(zustand: AppZustand) { self.zustand = zustand }

        // Welche Seiten dürfen im Hauptfenster geöffnet werden?
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url else { decisionHandler(.cancel); return }
            if url.scheme == "tel" {                                   // „Anrufen“ (iPhone) – nur nach Tipp in der App
                UIApplication.shared.open(url); decisionHandler(.cancel); return
            }
            if url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" { decisionHandler(.allow); return }
            let hauptfenster = action.targetFrame?.isMainFrame ?? true
            if action.targetFrame == nil { decisionHandler(.cancel); return }   // neue Fenster/Tabs: nie
            if !hauptfenster { decisionHandler(.allow); return }                 // eingebettete Inhalte (YouTube, Karten) dürfen laden
            let host = url.host ?? ""
            if host == Ziel.host {
                setzeFremd(false); decisionHandler(.allow); return
            }
            if Date() < wlanBis {                                       // WLAN-Anmeldung läuft: Anmeldeseite erlauben
                setzeFremd(true); decisionHandler(.allow); return
            }
            decisionHandler(.cancel)                                     // alles andere: gesperrt
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            setzeFremd((webView.url?.host ?? Ziel.host) != Ziel.host)
            akkuMelden()
        }

        var akkuTimer: Timer?
        /// Ruft in der Web-App window.akkuStand(prozent, laedt) auf.
        @objc func akkuMelden() {
            DispatchQueue.main.async { [weak self] in
                guard let w = self?.web, (w.url?.host ?? "") == Ziel.host else { return }
                let d = UIDevice.current, level = d.batteryLevel
                w.evaluateJavaScript("window.datenStand && datenStand(\(Koordinator.mobilBytes()))", completionHandler: nil)
                guard level >= 0 else { return }                       // unbekannt (z. B. im Simulator)
                let laedt = d.batteryState == .charging || d.batteryState == .full
                w.evaluateJavaScript("window.akkuStand && akkuStand(\(Int((level * 100).rounded())), \(laedt ? "true" : "false"))", completionHandler: nil)
            }
        }

        /// Mobilfunk-Datenzähler seit dem letzten Neustart (Schnittstellen pdp_ip*, empfangen + gesendet).
        /// Die Web-App rechnet daraus Verbrauch pro Tag und Monat.
        static func mobilBytes() -> UInt64 {
            var summe: UInt64 = 0
            var liste: UnsafeMutablePointer<ifaddrs>? = nil
            guard getifaddrs(&liste) == 0, let start = liste else { return 0 }
            defer { freeifaddrs(liste) }
            var p: UnsafeMutablePointer<ifaddrs>? = start
            while let a = p {
                let i = a.pointee
                if let n = i.ifa_name, String(cString: n).hasPrefix("pdp_ip"), let adr = i.ifa_addr, adr.pointee.sa_family == UInt8(AF_LINK), let d = i.ifa_data {
                    let daten = d.assumingMemoryBound(to: if_data.self).pointee
                    summe += UInt64(daten.ifi_ibytes) + UInt64(daten.ifi_obytes)
                }
                p = i.ifa_next
            }
            return summe
        }

        // Seite nicht erreichbar (kein Internet / Anmeldeseite blockiert): nach kurzer Zeit erneut versuchen
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            automatischAnmelden()
            nochmal(webView)
        }

        /// Heim-WLAN will eine neue Anmeldung: unsichtbar Haken setzen und verbinden, danach die App neu laden.
        func automatischAnmelden() {
            wlan.versuchen { [weak self] ok in
                guard let self = self, let w = self.web else { return }
                if ok {
                    if (w.url?.host ?? "") == Ziel.host { w.evaluateJavaScript("window.netzWiederDa && netzWiederDa()", completionHandler: nil) }
                    else { w.load(URLRequest(url: Ziel.start)) }
                } else {
                    w.evaluateJavaScript("window.netzAutoGescheitert && netzAutoGescheitert()", completionHandler: nil)
                }
            }
        }
        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {}
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

        private func nochmal(_ webView: WKWebView) {
            DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak webView] in
                guard let w = webView, w.url == nil || w.isLoading == false else { return }
                if w.url == nil || (w.url?.host ?? "") != Ziel.host { w.load(URLRequest(url: Ziel.start)) } else { w.reload() }
            }
        }

        private func setzeFremd(_ f: Bool) { DispatchQueue.main.async { if self.zustand.fremdeSeite != f { self.zustand.fremdeSeite = f } } }

        // Mikrofon nur für Muttis eigene Seite freigeben
        @available(iOS 15.0, *)
        func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(origin.host == Ziel.host && type == .microphone ? .grant : .deny)
        }

        // keine fremden Fenster, keine JavaScript-Dialoge, die hängen bleiben
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { nil }
        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) { completionHandler() }
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) { completionHandler(false) }

        // Nachrichten aus der Web-App
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            // nur Muttis eigene Seite im Hauptfenster darf der App etwas sagen – eingebettete fremde Inhalte (Videos, Karten) nicht
            guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host == Ziel.host else { return }
            guard let befehl = message.body as? String else { return }
            switch befehl {
            case "wlan": wlanBis = Date().addingTimeInterval(300)       // 5 Minuten Anmeldeseiten erlauben
            case "admin": DispatchQueue.main.async { self.zustand.adminOffen = true }
            case "netzweg": DispatchQueue.main.async { self.automatischAnmelden() }
            case "dunkel": DispatchQueue.main.async {                    // Nachtruhe: Bildschirm fast aus
                if self.helligkeitVorher == nil { self.helligkeitVorher = UIScreen.main.brightness }
                UIScreen.main.brightness = 0.01 }
            case "hell": DispatchQueue.main.async {                      // aufgeweckt: vorige Helligkeit zurück
                if let h = self.helligkeitVorher { UIScreen.main.brightness = h; self.helligkeitVorher = nil } }
            case "laut": DispatchQueue.main.async { Lautstaerke.voll() }   // Musik/Video startet: Systemlautstärke ganz hoch
            default: break
            }
        }

        @objc func adminGeste(_ g: UILongPressGestureRecognizer) {
            if g.state == .began { zustand.adminOffen = true }
        }
        func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
    }
}

/// Setzt die Systemlautstärke des iPads auf 100 % – über den (unsichtbaren) Lautstärke-Regler von iOS.
enum Lautstaerke {
    private static let ansicht: MPVolumeView = {
        let v = MPVolumeView(frame: CGRect(x: -2000, y: -2000, width: 10, height: 10))
        v.alpha = 0.01
        return v
    }()
    static func voll() {
        if ansicht.superview == nil, let fenster = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.windows.first }).first {
            fenster.addSubview(ansicht)
        }
        guard let regler = ansicht.subviews.compactMap({ $0 as? UISlider }).first else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) { regler.setValue(1.0, animated: false); regler.sendActions(for: .valueChanged) }
    }
}
