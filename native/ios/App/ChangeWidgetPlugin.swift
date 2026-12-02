// Change – Brücke zwischen App (JavaScript) und Widget/Siri.
// Gehört ins Ziel „App“. Speichert die Widget-Daten in der App Group und gibt Siri-Aktionen an die App weiter.
import Foundation
import Capacitor
#if canImport(WidgetKit)
import WidgetKit
#endif

let changeAppGroup = "group.ch.kompass.lifecoach"
extension Notification.Name { static let changeAction = Notification.Name("ChangeSiriAction") }

/// Siri/Kurzbefehl legt hier die gewünschte Aktion ab („voice“, „add“, „log“ + Text). Die App holt sie beim Start/Fortsetzen ab.
enum ChangePending {
    static func set(_ a: String, text: String? = nil) {
        let d = UserDefaults(suiteName: changeAppGroup)
        var o: [String: String] = ["a": a]
        if let t = text { o["t"] = t }
        d?.set(o, forKey: "pendingAction")
        NotificationCenter.default.post(name: .changeAction, object: nil, userInfo: o)
    }
    static func take() -> [String: String]? {
        let d = UserDefaults(suiteName: changeAppGroup)
        let o = d?.dictionary(forKey: "pendingAction") as? [String: String]
        d?.removeObject(forKey: "pendingAction")
        return o
    }
}

@objc(ChangeWidgetPlugin)
public class ChangeWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ChangeWidgetPlugin"
    public let jsName = "ChangeWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pending", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        NotificationCenter.default.addObserver(forName: .changeAction, object: nil, queue: .main) { [weak self] n in
            guard let o = n.userInfo as? [String: String] else { return }
            _ = ChangePending.take()          // wird direkt zugestellt, nicht doppelt
            self?.notifyListeners("action", data: o, retainUntilConsumed: true)
        }
    }

    @objc func update(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? "{}"
        UserDefaults(suiteName: changeAppGroup)?.set(json, forKey: "widget")
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        #endif
        call.resolve()
    }

    @objc func pending(_ call: CAPPluginCall) {
        call.resolve(ChangePending.take() ?? [:])
    }
}

/// Registriert das Plugin (Capacitor 7 braucht das für Plugins, die direkt in der App liegen).
/// In Main.storyboard die Klasse des Bridge View Controllers auf `ChangeViewController` setzen.
class ChangeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(ChangeWidgetPlugin())
    }
}
