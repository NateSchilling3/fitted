import XCTest
@testable import FittedCore

final class CatalogTests: XCTestCase {
    func testSampleCatalogLoads() throws {
        let products = try BundledCatalog.sample.allProducts()
        XCTAssertGreaterThanOrEqual(products.count, 60)
        for c in Category.allCases {
            for f in Fit.allCases {
                XCTAssertTrue(products.contains { $0.category == c && $0.fit == f }, "missing \(c) \(f)")
            }
        }
        XCTAssertEqual(Set(products.map(\.tier)), Set(PriceTier.allCases))
        XCTAssertEqual(Set(products.map(\.id)).count, products.count, "duplicate ids")
        for p in products {
            XCTAssertFalse(p.offers.isEmpty, p.id)
            XCTAssertTrue(Set(p.colors).isSubset(of: Vocabulary.colorVocabulary), p.id)
            XCTAssertTrue(Set(p.styles).isSubset(of: Vocabulary.styleVocabulary), p.id)
        }
    }

    func testTierBoundaries() {
        XCTAssertEqual(PriceTier.of(Decimal(string: "39.99")!), .cheap)
        XCTAssertEqual(PriceTier.of(40), .medium)
        XCTAssertEqual(PriceTier.of(120), .medium)
        XCTAssertEqual(PriceTier.of(Decimal(string: "120.01")!), .expensive)
    }

    func testMalformedCatalogThrows() throws {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("bad-\(UUID()).json")
        try Data("{oops".utf8).write(to: url)
        XCTAssertThrowsError(try BundledCatalog(url: url).allProducts())
        XCTAssertThrowsError(try BundledCatalog(url: url.appendingPathExtension("missing")).allProducts())
    }

    func testMissingBundledResourceThrows() {
        XCTAssertThrowsError(try BundledCatalog.bundled("no-such-catalog").allProducts())
    }

    func testGenderAllows() {
        XCTAssertTrue(Gender.men.allows(.men))
        XCTAssertTrue(Gender.men.allows(.unisex))
        XCTAssertFalse(Gender.men.allows(.women))
        XCTAssertTrue(Gender.women.allows(.women))
        XCTAssertTrue(Gender.women.allows(.unisex))
        XCTAssertFalse(Gender.women.allows(.men))
        for g in [Gender.nonbinary, .unspecified] {
            XCTAssertTrue(Fit.allCases.allSatisfy(g.allows))
        }
    }

    func testTagsLowercased() {
        let p = Product(id: "x", name: "X", category: .top, fit: .unisex, colors: ["Black"], styles: ["Casual"], offers: [])
        XCTAssertEqual(p.tags, ["category:top", "color:black", "style:casual"])
        let c = ClosetItem(id: UUID(), category: .shoes, colors: ["White"], styles: [])
        XCTAssertEqual(c.tags, ["category:shoes", "color:white"])
    }
}
