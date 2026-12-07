import SwiftUI
import NetworkExtension
import UIKit

/// Sperre: hält das iPad in dieser App.
/// - Mit „Einzel-App-Modus“ aus Apple Configurator: startet nach jedem Neustart von selbst, nur am Mac lösbar.
/// - Mit Erlaubnis „Autonomer Einzel-App-Modus“ (Profil aus Apple Configurator): die App sperrt sich selbst
///   und kann im Admin-Menü mit PIN kurz entsperrt werden.
enum Sperre {
    private static let schluessel = "entsperrtBis"
    /// Solange die Familie im Admin-Menü entsperrt hat, nicht von selbst wieder sperren.
    static var entsperrtBis: Date {
        get { Date(timeIntervalSince1970: UserDefaults.standard.double(forKey: schluessel)) }
        set { UserDefaults.standard.set(newValue.timeIntervalSince1970, forKey: schluessel) }
    }
    /// Beim Start und jedes Mal, wenn die App wieder vorne ist: sperren, außer die Entsperr-Zeit läuft noch.
    /// Nach „Einstellungen öffnen“: sobald die App wieder vorne ist, sofort sperren.
    static var sperrenBeimZurueckkommen: Bool {
        get { UserDefaults.standard.double(forKey: "sperrenBeimZurueck") > 0 }
        set { UserDefaults.standard.set(newValue ? Date().timeIntervalSince1970 : 0, forKey: "sperrenBeimZurueck") }
    }
    /// Kurz nach dem Entsperren nicht gleich wieder zuschlagen (das Ende der Sperre kann die App kurz „aktiv“ melden).
    private static var schonEtwasHer: Bool { Date().timeIntervalSince1970 - UserDefaults.standard.double(forKey: "sperrenBeimZurueck") > 4 }
    static func beimStartEinschalten() {
        if sperrenBeimZurueckkommen && schonEtwasHer && UIApplication.shared.applicationState == .active {
            sperrenBeimZurueckkommen = false; entsperrtBis = .distantPast
        }
        guard !UIAccessibility.isGuidedAccessEnabled, Date() >= entsperrtBis else { return }
        UIAccessibility.requestGuidedAccessSession(enabled: true) { _ in }
    }
    static func setze(_ an: Bool, fertig: @escaping (Bool) -> Void) {
        UIAccessibility.requestGuidedAccessSession(enabled: an) { ok in DispatchQueue.main.async { fertig(ok) } }
    }
    /// Für eine Weile entsperren (z. B. um Bluetooth einzurichten). Danach sperrt sich die App beim nächsten Öffnen wieder.
    static func kurzEntsperren(minuten: Int, fertig: @escaping (Bool) -> Void) {
        entsperrtBis = Date().addingTimeInterval(TimeInterval(minuten * 60))
        setze(false) { ok in
            if !ok { entsperrtBis = .distantPast }
            fertig(ok)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + .seconds(minuten * 60)) {
            if UIApplication.shared.applicationState == .active { beimStartEinschalten() }
        }
    }
}

struct AdminAnsicht: View {
    @EnvironmentObject var zustand: AppZustand
    @Environment(\.dismiss) private var schliessen
    @AppStorage("adminPin") private var gespeichertePin = ""
    @State private var eingabe = ""
    @State private var neuePin = ""
    @State private var frei = false
    @State private var meldung = ""
    @State private var ssid = ""
    @State private var passwort = ""

    var body: some View {
        NavigationStack {
            Form {
                if gespeichertePin.isEmpty {
                    Section("Admin-PIN festlegen (nur für die Familie)") {
                        SecureField("Neue PIN (mind. 4 Ziffern)", text: $neuePin).keyboardType(.numberPad)
                        Button("PIN speichern") {
                            guard neuePin.count >= 4 else { meldung = "Bitte mindestens 4 Ziffern."; return }
                            gespeichertePin = neuePin; neuePin = ""; frei = true; meldung = "PIN gespeichert."
                        }
                    }
                } else if !frei {
                    Section("Admin-PIN") {
                        SecureField("PIN", text: $eingabe).keyboardType(.numberPad)
                        Button("Entsperren") {
                            if eingabe == gespeichertePin { frei = true; meldung = "" } else { meldung = "Falsche PIN." }
                            eingabe = ""
                        }
                    }
                }
                if frei {
                    Section("Seite") {
                        Button("Neu laden") { zustand.neuLaden += 1; schliessen() }
                        Button("Zur Startseite") { zustand.zurStartseite += 1; schliessen() }
                    }
                    Section("WLAN verbinden") {
                        TextField("WLAN-Name", text: $ssid).textInputAutocapitalization(.never).autocorrectionDisabled()
                        SecureField("Passwort (leer bei offenem WLAN)", text: $passwort)
                        Button("Verbinden") { wlanVerbinden() }
                    }
                    Section("Sperre") {
                        Text(UIAccessibility.isGuidedAccessEnabled ? "Das iPad ist in dieser App gesperrt." : "Das iPad ist gerade nicht gesperrt.")
                            .foregroundStyle(.secondary)
                        Button("Einstellungen öffnen (WLAN, Bluetooth …) – 15 Minuten frei") {
                            Sperre.kurzEntsperren(minuten: 15) { ok in
                                if ok || !UIAccessibility.isGuidedAccessEnabled {
                                    Sperre.sperrenBeimZurueckkommen = ok
                                    if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
                                    meldung = "Frei für 15 Minuten. Zurück: Home-Taste drücken und nahbei antippen – dann sperrt sie sich sofort wieder. Spätestens nach 15 Minuten sperrt sie sich beim nächsten Öffnen."
                                } else {
                                    meldung = "Die App ist mit „Geführter Zugriff“ gesperrt: Home-Taste dreimal drücken, Code eingeben, „Beenden“. Danach kommst du in die Einstellungen."
                                }
                            }
                        }
                        Button("Für 15 Minuten entsperren") {
                            Sperre.kurzEntsperren(minuten: 15) { ok in
                                meldung = ok ? "Entsperrt. Beim nächsten Öffnen nach 15 Minuten sperrt sich die App wieder." :
                                    (UIAccessibility.isGuidedAccessEnabled ? "Mit „Geführter Zugriff“ gesperrt: Home-Taste dreimal drücken und Code eingeben." :
                                    "Geht nicht: Die Sperre wurde am Mac (Einzel-App-Modus) gesetzt und lässt sich nur dort lösen.")
                            }
                        }
                        Button("Jetzt wieder sperren") {
                            Sperre.entsperrtBis = .distantPast
                            Sperre.setze(true) { ok in meldung = ok ? "Gesperrt." : "Selbst sperren geht nur mit dem Profil aus Apple Configurator. Sonst: Home-Taste dreimal drücken (Geführter Zugriff)." }
                        }
                    }
                    Section("PIN") {
                        Button("PIN ändern", role: .destructive) { gespeichertePin = ""; frei = false }
                    }
                }
                if !meldung.isEmpty { Section { Text(meldung) } }
                Section {
                    Text("Version \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "?") (\(Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "?"))")
                        .font(.footnote).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("nahbei – Admin")
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Fertig") { schliessen() } } }
        }
    }

    private func wlanVerbinden() {
        let name = ssid.trimmingCharacters(in: .whitespaces)
        guard !name.isEmpty else { meldung = "Bitte den WLAN-Namen eingeben."; return }
        let konf = passwort.isEmpty ? NEHotspotConfiguration(ssid: name) : NEHotspotConfiguration(ssid: name, passphrase: passwort, isWEP: false)
        konf.joinOnce = false
        NEHotspotConfigurationManager.shared.apply(konf) { fehler in
            DispatchQueue.main.async {
                if let f = fehler as NSError?, f.code != NEHotspotConfigurationError.alreadyAssociated.rawValue {
                    meldung = "Verbinden ging nicht: \(f.localizedDescription)"
                } else {
                    meldung = "Verbunden mit „\(name)“. Falls eine Anmeldeseite kommt: in der App auf „Jetzt verbinden“ tippen."
                    zustand.neuLaden += 1
                }
            }
        }
    }
}
