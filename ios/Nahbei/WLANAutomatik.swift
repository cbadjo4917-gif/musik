import Foundation
import WebKit

/// Meldet das iPad selbstständig im Heim-WLAN an, wenn das WLAN eine neue Anmeldung will
/// („Haken setzen, Verbinden tippen“). Läuft unsichtbar im Hintergrund:
/// 1. Apples Prüfseite laden – das WLAN leitet dann auf seine Anmeldeseite um.
/// 2. Auf der Anmeldeseite alle Haken setzen und den Knopf zum Verbinden drücken.
/// 3. Wieder prüfen, ob das Internet da ist. Höchstens ein paar Schritte, dann aufgeben.
final class WLANAutomatik: NSObject, WKNavigationDelegate {
    static let pruefSeite = URL(string: "http://captive.apple.com/hotspot-detect.html")!
    private var web: WKWebView?
    private var schritte = 0
    private var fertig: ((Bool) -> Void)?
    private var zeitLimit: DispatchWorkItem?
    private(set) var laeuft = false
    private var letzterVersuch = Date.distantPast

    /// Klickt auf der Anmeldeseite: Haken setzen, dann den passenden Knopf.
    /// Bewusst allgemein gehalten, damit es mit den üblichen WLAN-Anmeldeseiten klappt.
    private let klickSkript = """
    (function(){
      var muster = /(verbinden|connect|akzeptier|accept|zustimm|agree|einverstanden|anmelden|login|log in|einloggen|weiter|continue|fortfahren|starten|start|surfen|internet|go online|kostenlos|free|ok)/i;
      var hak = 0;
      document.querySelectorAll('input[type=checkbox]').forEach(function(c){ if(!c.checked){ c.click(); if(!c.checked){ c.checked = true; c.dispatchEvent(new Event('change', {bubbles:true})); } hak++; } });
      var kand = [].slice.call(document.querySelectorAll('button, input[type=submit], input[type=button], a[role=button], a.button, a.btn, [onclick]'));
      var sichtbar = function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      var text = function(e){ return (e.innerText || e.value || e.getAttribute('aria-label') || '').trim(); };
      var knopf = kand.filter(function(e){ return sichtbar(e) && !e.disabled && muster.test(text(e)); })[0] || kand.filter(function(e){ return sichtbar(e) && (e.type === 'submit'); })[0];
      if (knopf) { setTimeout(function(){ knopf.click(); }, 400); return 'knopf:' + text(knopf) + ' haken:' + hak; }
      var f = document.querySelector('form'); if (f) { setTimeout(function(){ if (f.requestSubmit) f.requestSubmit(); else f.submit(); }, 400); return 'formular haken:' + hak; }
      return 'nichts gefunden';
    })();
    """

    /// Versucht die Anmeldung. Ruft `fertig(true)` auf, wenn danach wieder Internet da ist.
    func versuchen(fertig: @escaping (Bool) -> Void) {
        guard !laeuft, Date().timeIntervalSince(letzterVersuch) > 45 else { fertig(false); return }
        laeuft = true; letzterVersuch = Date(); schritte = 0; self.fertig = fertig
        let konf = WKWebViewConfiguration()
        konf.websiteDataStore = .default()          // Anmelde-Cookies bleiben erhalten
        let w = WKWebView(frame: CGRect(x: 0, y: 0, width: 800, height: 1000), configuration: konf)
        w.navigationDelegate = self
        web = w
        let z = DispatchWorkItem { [weak self] in self?.ende(false) }
        zeitLimit = z
        DispatchQueue.main.asyncAfter(deadline: .now() + 45, execute: z)
        w.load(URLRequest(url: Self.pruefSeite, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15))
    }

    private func ende(_ ok: Bool) {
        guard laeuft else { return }
        laeuft = false; zeitLimit?.cancel(); zeitLimit = nil
        web?.stopLoading(); web?.navigationDelegate = nil; web = nil
        let f = fertig; fertig = nil
        DispatchQueue.main.async { f?(ok) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        webView.evaluateJavaScript("document.title + '|' + (document.body ? document.body.innerText.slice(0, 200) : '')") { [weak self] erg, _ in
            guard let self = self, self.laeuft else { return }
            let seite = (erg as? String) ?? ""
            let istApple = (webView.url?.host ?? "") == "captive.apple.com"
            if istApple && seite.contains("Success") { self.ende(true); return }   // Internet ist da
            self.schritte += 1
            if self.schritte > 5 { self.ende(false); return }
            if istApple {                                                          // noch nicht umgeleitet: gleich noch einmal prüfen
                DispatchQueue.main.asyncAfter(deadline: .now() + 3) { webView.load(URLRequest(url: Self.pruefSeite, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData)) }
                return
            }
            webView.evaluateJavaScript(self.klickSkript) { _, _ in
                // nach dem Klick kurz warten und prüfen, ob das Internet jetzt da ist
                DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
                    guard let self = self, self.laeuft else { return }
                    webView.load(URLRequest(url: Self.pruefSeite, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15))
                }
            }
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        schritte += 1
        if schritte > 5 { ende(false); return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
            guard let self = self, self.laeuft else { return }
            webView.load(URLRequest(url: Self.pruefSeite, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15))
        }
    }

    // Anmeldeseiten öffnen manchmal ein neues Fenster: im selben Fenster bleiben
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.targetFrame == nil, let u = action.request.url { webView.load(URLRequest(url: u)); decisionHandler(.cancel); return }
        decisionHandler(.allow)
    }
}
