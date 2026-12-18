import XCTest
@testable import FittedCore

final class SearchTests: XCTestCase {
    let boots = Product(id: "boots", name: "Chelsea Boots", category: .shoes, fit: .men, colors: ["black"], styles: ["classic"],
                        offers: [Offer(store: "B", price: 90), Offer(store: "A", price: 70, shippingDays: 3)])
    let tee = Product(id: "tee", name: "Plain Tee", category: .top, fit: .women, colors: ["black"], styles: ["casual"],
                      offers: [Offer(store: "A", price: 15)])

    func testSearchMatchesAllTokens() {
        let r = CatalogSearch.search("black boots", in: [boots, tee], tier: nil, gender: .unspecified)
        XCTAssertEqual(Set(r.map(\.product.id)), ["boots"])
        XCTAssertEqual(CatalogSearch.search("black", in: [boots, tee], tier: nil, gender: .unspecified).count, 3)
        XCTAssertEqual(CatalogSearch.search("shoes", in: [boots, tee], tier: nil, gender: .unspecified).count, 2, "category matches")
    }

    func testSearchNormalizesQuery() {
        let a = CatalogSearch.search("  BLACK,  boots! ", in: [boots, tee], tier: nil, gender: .unspecified)
        XCTAssertEqual(a, CatalogSearch.search("black boots", in: [boots, tee], tier: nil, gender: .unspecified))
        XCTAssertFalse(a.isEmpty)
        XCTAssertEqual(CatalogSearch.search("   ", in: [boots, tee], tier: nil, gender: .unspecified), [])
        XCTAssertEqual(CatalogSearch.search("?!", in: [boots, tee], tier: nil, gender: .unspecified), [])
    }

    func testOneResultPerOfferSortedByPrice() {
        let r = CatalogSearch.search("boots", in: [boots], tier: nil, gender: .unspecified)
        XCTAssertEqual(r.map(\.offer.store), ["A", "B"])
        XCTAssertEqual(r.map(\.id), ["boots|A", "boots|B"])
    }

    func testTierFiltersByOfferPrice() {
        let pricey = Product(id: "p", name: "Boots", category: .shoes, fit: .unisex, colors: [], styles: [],
                             offers: [Offer(store: "A", price: 100), Offer(store: "B", price: 150)])
        let r = CatalogSearch.search("boots", in: [pricey], tier: .expensive, gender: .unspecified)
        XCTAssertEqual(r.map(\.offer.store), ["B"])
    }

    func testPluralTokensMatchSingularNames() {
        XCTAssertEqual(Set(CatalogSearch.search("black boot", in: [boots, tee], tier: nil, gender: .unspecified).map(\.product.id)), ["boots"])
        XCTAssertEqual(Set(CatalogSearch.search("black tees", in: [boots, tee], tier: nil, gender: .unspecified).map(\.product.id)), ["tee"])
    }

    func testSearchFiltersGender() {
        XCTAssertEqual(CatalogSearch.search("black", in: [boots, tee], tier: nil, gender: .women).map(\.product.id), ["tee"])
        XCTAssertEqual(Set(CatalogSearch.search("black", in: [boots, tee], tier: nil, gender: .men).map(\.product.id)), ["boots"])
    }
}
