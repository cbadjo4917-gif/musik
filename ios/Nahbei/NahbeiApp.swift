import SwiftUI
import AVFoundation

/// nahbei – eine schlanke Hülle um Muttis Web-App.
/// Keine Adressleiste, nur erlaubte Seiten, Mikrofon für die KI, Bildschirm bleibt an,
/// verstecktes Admin-Menü (drei Finger 3 Sekunden auf den Bildschirm) mit PIN.
@main
struct NahbeiApp: App {
    @StateObject private var zustand = AppZustand()

    init() {
        // Ton auch bei Stummschalter und im Hintergrund (Radio), mischt nicht mit anderen Apps
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.allowBluetoothA2DP, .allowAirPlay])
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    var body: some Scene {
        WindowGroup {
            HauptAnsicht()
                .environmentObject(zustand)
                .onAppear {
                    UIApplication.shared.isIdleTimerDisabled = true   // Display geht nie aus
                    Sperre.beimStartEinschalten()
                }
                .onReceive(NotificationCenter.default.publisher(for: UIApplication.didBecomeActiveNotification)) { _ in
                    UIApplication.shared.isIdleTimerDisabled = true
                    Sperre.beimStartEinschalten()   // nach dem Ausflug in die Einstellungen wieder sperren
                }
        }
    }
}

final class AppZustand: ObservableObject {
    @Published var adminOffen = false
    @Published var fremdeSeite = false        // z. B. WLAN-Anmeldeseite – dann „Zurück zur App“ zeigen
    @Published var neuLaden = 0               // Zähler: jede Erhöhung lädt die Seite neu
    @Published var zurStartseite = 0
}

struct HauptAnsicht: View {
    @EnvironmentObject var zustand: AppZustand

    var body: some View {
        ZStack(alignment: .top) {
            Color.black.ignoresSafeArea()
            WebAnsicht()
                .ignoresSafeArea()
            if zustand.fremdeSeite {
                Button {
                    zustand.zurStartseite += 1
                } label: {
                    Label("Zurück zur App", systemImage: "arrow.uturn.backward.circle.fill")
                        .font(.system(size: 26, weight: .heavy))
                        .padding(.horizontal, 26).padding(.vertical, 16)
                        .background(Color.yellow).foregroundColor(.black)
                        .clipShape(Capsule())
                        .shadow(radius: 10)
                }
                .padding(.top, 20)
            }
        }
        .statusBarHidden(true)
        .persistentSystemOverlays(.hidden)
        .sheet(isPresented: $zustand.adminOffen) {
            AdminAnsicht().environmentObject(zustand)
        }
    }
}
