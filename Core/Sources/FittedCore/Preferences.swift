import Foundation

public struct QuizAnswers: Codable, Sendable {
    public var likedStyles: [Category: [String]]
    public var likedColors: [String]
    public var dislikedColors: [String]

    public init(likedStyles: [Category: [String]] = [:], likedColors: [String] = [], dislikedColors: [String] = []) {
        self.likedStyles = likedStyles; self.likedColors = likedColors; self.dislikedColors = dislikedColors
    }
}

public struct TagWeights: Codable, Equatable, Sendable {
    public var weights: [String: Double]
    public static let limit = 10.0
    public static let step = 1.0

    public init(weights: [String: Double] = [:]) { self.weights = weights }

    public static func fromQuiz(_ a: QuizAnswers) -> TagWeights {
        var w: [String: Double] = [:]
        for s in Set(a.likedStyles.values.joined()) { w["style:\(s.lowercased())"] = 3 }
        for c in a.likedColors { w["color:\(c.lowercased())"] = 3 }
        for c in a.dislikedColors { w["color:\(c.lowercased())"] = -3 }
        return TagWeights(weights: w)
    }

    public mutating func record(_ p: Product, liked: Bool) {
        for t in p.tags {
            let v = (weights[t] ?? 0) + (liked ? Self.step : -Self.step)
            weights[t] = min(Self.limit, max(-Self.limit, v))
        }
    }

    public func score(_ p: Product) -> Double {
        p.tags.reduce(0) { $0 + (weights[$1] ?? 0) }
    }

    public func ranked(_ products: [Product], excluding seen: Set<String>, tier: PriceTier?, gender: Gender) -> [Product] {
        products
            .filter { !seen.contains($0.id) && gender.allows($0.fit) && (tier == nil || $0.tier == tier) }
            .map { ($0, score($0)) }
            .sorted { $0.1 != $1.1 ? $0.1 > $1.1 : $0.0.id < $1.0.id }
            .map(\.0)
    }
}
