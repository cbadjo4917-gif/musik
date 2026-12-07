import SwiftUI
import NetworkExtension
import UIKit

/// Sperre: hält das iPad in dieser App.
/// - Mit „Einzel-App-Modus“ aus Apple Configurator: startet nach jedem Neustart von selbst, nur am Mac lösbar.
/// - Mit Erlaubnis „Autonomer Einzel-App-Modus“ (Profil aus Apple Configurator): die App sperrt sich selbst
///   und kann im Admin-Menü mit PIN kurz entsperrt werden.
enum Sperre {
    static func beimStartEinschalten() {
        guard !UIAccessibility.isGuidedAccessEnabled else { return }
        UIAccessibility.requestGuidedAccessSession(enabled: true) { _ in }
    }
    static func setze(_ an: Bool, fertig: @escaping (Bool) -> Void) {
        UIAccessibility.requestGuidedAccessSession(enabled: an) { ok in DispatchQueue.main.async { fertig(ok) } }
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
                        Button("Für 10 Minuten entsperren") {
                            Sperre.setze(false) { ok in
                                meldung = ok ? "Entsperrt. In 10 Minuten sperrt sich die App wieder." :
                                    "Geht nicht: Die Sperre wurde am Mac (Einzel-App-Modus) gesetzt und lässt sich nur dort lösen."
                                if ok { DispatchQueue.main.asyncAfter(deadline: .now() + 600) { Sperre.setze(true) { _ in } } }
                            }
                        }
                        Button("Jetzt sperren") { Sperre.setze(true) { ok in meldung = ok ? "Gesperrt." : "Sperren geht nur mit dem Profil aus Apple Configurator." } }
                        Button("Einstellungen öffnen") {
                            if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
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
