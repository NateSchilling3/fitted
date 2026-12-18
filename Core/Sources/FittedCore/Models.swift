import Foundation

public enum Category: String, Codable, CaseIterable, Sendable {
    case top, bottom, outerwear, shoes, accessory
}

public enum Fit: String, Codable, CaseIterable, Sendable {
    case men, women, unisex
}

public enum Gender: String, Codable, CaseIterable, Sendable {
    case men, women, nonbinary, unspecified

    public func allows(_ f: Fit) -> Bool {
        switch self {
        case .men: f != .women
        case .women: f != .men
        case .nonbinary, .unspecified: true
        }
    }

    public var label: String {
        switch self {
        case .men: "Men"
        case .women: "Women"
        case .nonbinary: "Non-binary"
        case .unspecified: "Prefer not to say"
        }
    }
}

public enum PriceTier: String, Codable, CaseIterable, Sendable {
    case cheap, medium, expensive

    /// USD: cheap < 40, medium 40...120, expensive > 120.
    public static func of(_ price: Decimal) -> PriceTier {
        price < 40 ? .cheap : price <= 120 ? .medium : .expensive
    }
}

public struct Offer: Codable, Hashable, Sendable {
    public var store: String
    public var price: Decimal
    public var shippingDays: Int?
    public var inStockNearby: Bool?
    public var url: URL?

    public init(store: String, price: Decimal, shippingDays: Int? = nil, inStockNearby: Bool? = nil, url: URL? = nil) {
        self.store = store; self.price = price; self.shippingDays = shippingDays
        self.inStockNearby = inStockNearby; self.url = url
    }
}

func makeTags(_ category: Category, _ colors: [String], _ styles: [String]) -> [String] {
    ["category:\(category.rawValue)"] + colors.map { "color:\($0.lowercased())" } + styles.map { "style:\($0.lowercased())" }
}

public struct Product: Codable, Hashable, Identifiable, Sendable {
    public var id: String
    public var name: String
    public var category: Category
    public var fit: Fit
    public var colors: [String]
    public var styles: [String]
    public var offers: [Offer]

    public init(id: String, name: String, category: Category, fit: Fit, colors: [String], styles: [String], offers: [Offer]) {
        self.id = id; self.name = name; self.category = category; self.fit = fit
        self.colors = colors; self.styles = styles; self.offers = offers
    }

    /// Catalog guarantees at least one offer; 0 only for an offer-less product.
    public var bestPrice: Decimal { offers.map(\.price).min() ?? 0 }
    public var tier: PriceTier { .of(bestPrice) }
    public var tags: [String] { makeTags(category, colors, styles) }
}

public struct ClosetItem: Codable, Hashable, Identifiable, Sendable {
    public var id: UUID
    public var category: Category
    public var colors: [String]
    public var styles: [String]

    public init(id: UUID = UUID(), category: Category, colors: [String], styles: [String]) {
        self.id = id; self.category = category; self.colors = colors; self.styles = styles
    }

    public var tags: [String] { makeTags(category, colors, styles) }
}

public enum Vocabulary {
    public static let styleVocabulary = ["casual", "streetwear", "classic", "minimal", "sporty", "boho", "preppy", "edgy"]
    public static let colorVocabulary = ["black", "white", "gray", "navy", "beige", "brown", "denim", "red", "green", "blue", "pink", "yellow", "purple", "orange"]
    public static let neutralColors: Set<String> = ["black", "white", "gray", "navy", "beige", "brown", "denim"]
}
