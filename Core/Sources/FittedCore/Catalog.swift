import Foundation

public protocol CatalogProvider {
    func allProducts() throws -> [Product]
}

public struct BundledCatalog: CatalogProvider {
    public let url: URL
    public init(url: URL) { self.url = url }

    public static var sample: BundledCatalog {
        BundledCatalog(url: Bundle.module.url(forResource: "sample-catalog", withExtension: "json")!)
    }

    public func allProducts() throws -> [Product] {
        try JSONDecoder().decode([Product].self, from: Data(contentsOf: url))
    }
}
