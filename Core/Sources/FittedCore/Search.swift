import Foundation

public struct SearchResult: Hashable, Identifiable, Sendable {
    public var product: Product
    public var offer: Offer
    public var id: String { product.id + "|" + offer.store }
}

public enum CatalogSearch {
    public static func search(_ query: String, in products: [Product], tier: PriceTier?, gender: Gender) -> [SearchResult] {
        let cleaned = String(query.lowercased().map { $0.isLetter || $0.isNumber ? $0 : " " })
        let tokens: [String] = cleaned.split(separator: " ").map(String.init)
        guard !tokens.isEmpty else { return [] }

        let matches: [Product] = products.filter { p in
            guard gender.allows(p.fit) else { return false }
            let fields: [String] = ([p.name, p.category.rawValue] + p.colors + p.styles).map { $0.lowercased() }
            return tokens.allSatisfy { t in
                // "tees" should find "Tee": also try the token without a trailing "s".
                let singular = t.count > 3 && t.hasSuffix("s") ? String(t.dropLast()) : t
                return fields.contains { $0.contains(t) || $0.contains(singular) }
            }
        }
        var results: [SearchResult] = []
        for p in matches {
            for o in p.offers where tier == nil || PriceTier.of(o.price) == tier {
                results.append(SearchResult(product: p, offer: o))
            }
        }
        return results.sorted { a, b in
            a.offer.price != b.offer.price ? a.offer.price < b.offer.price : a.offer.store < b.offer.store
        }
    }
}
