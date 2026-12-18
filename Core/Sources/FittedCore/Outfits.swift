import Foundation

public struct Outfit: Hashable, Identifiable, Sendable {
    public var pieces: [ClosetItem]
    public var suggestion: Product?
    public var score: Double
    public var id: String { pieces.map(\.id.uuidString).joined(separator: "+") }
}

public enum OutfitBuilder {
    /// Neutrals go with anything; two colorful pieces need a shared color.
    public static func colorsCompatible(_ a: [String], _ b: [String]) -> Bool {
        let n = Vocabulary.neutralColors
        let colorfulA = Set(a.map { $0.lowercased() }).subtracting(n)
        let colorfulB = Set(b.map { $0.lowercased() }).subtracting(n)
        return colorfulA.isEmpty || colorfulB.isEmpty || !colorfulA.isDisjoint(with: colorfulB)
    }

    static func compatible(_ item: ClosetItem, with pieces: [ClosetItem]) -> Bool {
        pieces.allSatisfy { colorsCompatible(item.colors, $0.colors) }
    }

    static func score(_ pieces: [ClosetItem], _ prefs: TagWeights) -> Double {
        let styleSets = pieces.map { Set($0.styles.map { $0.lowercased() }) }
        let shared = styleSets.dropFirst().reduce(styleSets.first ?? []) { $0.intersection($1) }
        let prefScore = pieces.flatMap(\.tags).reduce(0) { $0 + (prefs.weights[$1] ?? 0) }
        return 2 * Double(shared.count) + prefScore
    }

    public static func outfits(from closet: [ClosetItem], catalog: [Product], prefs: TagWeights, gender: Gender, limit: Int = 10) -> [Outfit] {
        func of(_ c: Category) -> [ClosetItem] { closet.filter { $0.category == c } }
        let outerwear = of(.outerwear)
        var results: [Outfit] = []

        for top in of(.top) {
            for bottom in of(.bottom) where compatible(bottom, with: [top]) {
                for shoes in of(.shoes) where compatible(shoes, with: [top, bottom]) {
                    var pieces = [top, bottom, shoes]
                    let layers = outerwear.filter { compatible($0, with: pieces) }
                    if let best = layers.max(by: { a, b in
                        let sa = score(pieces + [a], prefs), sb = score(pieces + [b], prefs)
                        return sa != sb ? sa < sb : a.id.uuidString > b.id.uuidString
                    }) {
                        pieces.append(best)
                    }
                    results.append(Outfit(pieces: pieces, suggestion: suggestion(for: pieces, catalog: catalog, prefs: prefs, gender: gender),
                                          score: score(pieces, prefs)))
                }
            }
        }
        let sorted = results.sorted { $0.score != $1.score ? $0.score > $1.score : $0.id < $1.id }
        return Array(sorted.prefix(limit))
    }

    static func suggestion(for pieces: [ClosetItem], catalog: [Product], prefs: TagWeights, gender: Gender) -> Product? {
        let missing: Category = pieces.contains { $0.category == .outerwear } ? .accessory : .outerwear
        return catalog
            .filter { p in
                p.category == missing && gender.allows(p.fit) && pieces.allSatisfy { colorsCompatible(p.colors, $0.colors) }
            }
            .max { a, b in
                let sa = prefs.score(a), sb = prefs.score(b)
                return sa != sb ? sa < sb : a.id > b.id
            }
    }
}
