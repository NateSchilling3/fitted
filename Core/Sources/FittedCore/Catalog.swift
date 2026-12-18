import Foundation

public protocol CatalogProvider {
    func allProducts() throws -> [Product]
}

public struct BundledCatalog: CatalogProvider {
    public let url: URL
    public init(url: URL) { self.url = url }

    public static var sample: BundledCatalog { bundled("sample-catalog") }

    /// A missing resource becomes a URL that fails to load, so `allProducts()` throws instead of crashing.
    static func bundled(_ name: String) -> BundledCatalog {
        BundledCatalog(url: Bundle.module.url(forResource: name, withExtension: "json")
            ?? URL(fileURLWithPath: "/missing-resource/\(name).json"))
    }

    public func allProducts() throws -> [Product] {
        try JSONDecoder().decode([Product].self, from: Data(contentsOf: url))
    }
}
