// Change – Siri-Befehle. Gehört ins Ziel „App“.
// Mit AppShortcutsProvider kennt Siri die Sätze sofort nach der Installation – niemand muss etwas einrichten.
import Foundation
import AppIntents

@available(iOS 16.0, *)
struct ChangeCoachIntent: AppIntent {
    static var title: LocalizedStringResource = "Mit dem Coach sprechen"
    static var description = IntentDescription("Öffnet Change und der Coach hört sofort zu.")
    static var openAppWhenRun: Bool = true
    @MainActor
    func perform() async throws -> some IntentResult {
        ChangePending.set("voice")
        return .result()
    }
}

@available(iOS 16.0, *)
struct ChangeLogIntent: AppIntent {
    static var title: LocalizedStringResource = "In Change eintragen"
    static var description = IntentDescription("Trägt Essen, Schritte, Schlaf oder Training ein, z. B. „8000 Schritte“ oder „Spaghetti zum Znacht“.")
    static var openAppWhenRun: Bool = true
    @Parameter(title: "Was möchtest du eintragen?", requestValueDialog: IntentDialog("Was soll ich eintragen?"))
    var text: String
    @MainActor
    func perform() async throws -> some IntentResult {
        ChangePending.set("log", text: text)
        return .result()
    }
}

@available(iOS 16.0, *)
struct ChangeShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: ChangeCoachIntent(), phrases: [
            "\(.applicationName) Coach",
            "Starte \(.applicationName) Coach",
            "Mit \(.applicationName) sprechen",
            "Open \(.applicationName) coach",
            "Talk to \(.applicationName)"
        ], shortTitle: "Coach", systemImageName: "mic.fill")
        AppShortcut(intent: ChangeLogIntent(), phrases: [
            "In \(.applicationName) eintragen",
            "\(.applicationName) eintragen",
            "Log in \(.applicationName)"
        ], shortTitle: "Eintragen", systemImageName: "plus.circle.fill")
    }
}
