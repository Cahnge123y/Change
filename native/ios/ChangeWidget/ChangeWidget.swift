// Change – Homescreen-Widget. Eigenes Ziel „ChangeWidget“ (File → New → Target → Widget Extension).
// Zeigt Flamme, heutiges Training und Kalorien. Tipp öffnet den Coach (change://voice).
import WidgetKit
import SwiftUI

struct ChangeData: Codable {
    var date: String = ""
    var flame: Int = 0
    var flameToday: Bool = false
    var training: String = "Öffne Change"
    var trainingDone: Bool = false
    var kcalGoal: Int = 0
    var kcalEaten: Int = 0
    var kcalLeft: Int = 0
    var name: String = ""

    static func load() -> ChangeData {
        guard let s = UserDefaults(suiteName: "group.ch.kompass.lifecoach")?.string(forKey: "widget"),
              let d = s.data(using: .utf8),
              let o = try? JSONDecoder().decode(ChangeData.self, from: d) else { return ChangeData() }
        // Daten von gestern: Training/Kalorien nicht falsch anzeigen
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"
        if o.date != f.string(from: Date()) {
            var n = ChangeData(); n.flame = o.flame; n.training = "Tippen für deinen Tag"; return n
        }
        return o
    }
}

struct ChangeEntry: TimelineEntry { let date: Date; let data: ChangeData }

struct ChangeProvider: TimelineProvider {
    func placeholder(in context: Context) -> ChangeEntry {
        var d = ChangeData(); d.flame = 5; d.training = "Lauftraining · 45 min"; d.kcalGoal = 2200; d.kcalEaten = 1400; d.kcalLeft = 800
        return ChangeEntry(date: Date(), data: d)
    }
    func getSnapshot(in context: Context, completion: @escaping (ChangeEntry) -> Void) {
        completion(context.isPreview ? placeholder(in: context) : ChangeEntry(date: Date(), data: .load()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<ChangeEntry>) -> Void) {
        // Kurz nach Mitternacht neu laden, damit der neue Tag erscheint
        let next = Calendar.current.nextDate(after: Date(), matching: DateComponents(hour: 0, minute: 5), matchingPolicy: .nextTime) ?? Date().addingTimeInterval(3600)
        completion(Timeline(entries: [ChangeEntry(date: Date(), data: .load())], policy: .after(next)))
    }
}

let changePink = Color(red: 1.0, green: 0.30, blue: 0.62)
let changeViolet = Color(red: 0.45, green: 0.34, blue: 1.0)

struct ChangeWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: ChangeEntry
    var d: ChangeData { entry.data }

    var flame: some View {
        HStack(spacing: 4) {
            Text("🔥").font(.title2).opacity(d.flameToday ? 1 : 0.45)
            Text("\(d.flame)").font(.system(size: 30, weight: .heavy, design: .rounded))
        }
    }
    var body: some View {
        Group {
            if family == .systemSmall {
                VStack(alignment: .leading, spacing: 6) {
                    flame
                    Text(d.trainingDone ? "✓ " + d.training : d.training).font(.caption).fontWeight(.semibold).lineLimit(2)
                    Spacer(minLength: 0)
                    if d.kcalGoal > 0 { Text("\(max(d.kcalLeft, 0)) kcal übrig").font(.caption2).foregroundStyle(.secondary) }
                }.frame(maxWidth: .infinity, alignment: .leading)
            } else {
                HStack(alignment: .top, spacing: 14) {
                    VStack(alignment: .leading, spacing: 6) {
                        flame
                        Text(d.flameToday ? "Heute aktiv" : "Heute noch eintragen").font(.caption2).foregroundStyle(.secondary)
                        Spacer(minLength: 0)
                        if d.kcalGoal > 0 {
                            ProgressView(value: Double(min(d.kcalEaten, d.kcalGoal)), total: Double(max(d.kcalGoal, 1))).tint(changePink)
                            Text("\(d.kcalEaten) / \(d.kcalGoal) kcal").font(.caption2)
                        }
                    }
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Training heute").font(.caption2).foregroundStyle(.secondary)
                        Text(d.trainingDone ? "✓ " + d.training : d.training).font(.footnote).fontWeight(.semibold).lineLimit(3)
                        Spacer(minLength: 0)
                        HStack(spacing: 8) {
                            Link(destination: URL(string: "change://voice")!) {
                                Label("Sprechen", systemImage: "mic.fill").font(.caption2).fontWeight(.bold)
                                    .padding(.horizontal, 10).padding(.vertical, 6).background(changeViolet).foregroundColor(.white).clipShape(Capsule())
                            }
                            Link(destination: URL(string: "change://add")!) {
                                Label("Eintragen", systemImage: "plus").font(.caption2).fontWeight(.bold)
                                    .padding(.horizontal, 10).padding(.vertical, 6).background(changePink.opacity(0.18)).clipShape(Capsule())
                            }
                        }
                    }
                }
            }
        }
        .widgetURL(URL(string: "change://voice"))
        .modifier(ChangeBackground())
    }
}

struct ChangeBackground: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            content.containerBackground(for: .widget) { Color(.systemBackground) }
        } else {
            content.padding().background(Color(.systemBackground))
        }
    }
}

@main
struct ChangeWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "ChangeWidget", provider: ChangeProvider()) { e in ChangeWidgetView(entry: e) }
            .configurationDisplayName("Change")
            .description("Flamme, Training und Kalorien von heute. Tippen zum Sprechen.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
