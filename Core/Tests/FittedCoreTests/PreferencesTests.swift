import XCTest
@testable import FittedCore

func product(_ id: String, _ category: Category = .top, fit: Fit = .unisex, colors: [String] = ["black"], styles: [String] = ["casual"], price: Decimal = 50) -> Product {
    Product(id: id, name: id, category: category, fit: fit, colors: colors, styles: styles, offers: [Offer(store: "S", price: price)])
}

final class PreferencesTests: XCTestCase {
    func testQuizSeedsWeights() {
        let a = QuizAnswers(likedStyles: [.top: ["streetwear"], .shoes: ["streetwear"]], likedColors: ["black"], dislikedColors: ["pink"])
        let w = TagWeights.fromQuiz(a)
        XCTAssertEqual(w.weights["style:streetwear"], 3)
        XCTAssertEqual(w.weights["color:black"], 3)
        XCTAssertEqual(w.weights["color:pink"], -3)
    }

    func testSwipeAdjustsAllTags() {
        var w = TagWeights(weights: [:])
        let p = product("a", colors: ["red"], styles: ["edgy"])
        w.record(p, liked: true)
        XCTAssertEqual(w.weights, ["category:top": 1, "color:red": 1, "style:edgy": 1])
        w.record(p, liked: false)
        w.record(p, liked: false)
        XCTAssertEqual(w.weights["style:edgy"], -1)
    }

    func testWeightsClamp() {
        var w = TagWeights(weights: [:])
        let p = product("a")
        for _ in 0..<15 { w.record(p, liked: true) }
        XCTAssertEqual(w.weights["style:casual"], 10)
        for _ in 0..<30 { w.record(p, liked: false) }
        XCTAssertEqual(w.weights["style:casual"], -10)
    }

    func testRankedOrdersByScoreThenId() {
        let w = TagWeights(weights: ["style:edgy": 5])
        let ps = [product("b"), product("a"), product("z", styles: ["edgy"])]
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: nil, gender: .unspecified).map(\.id), ["z", "a", "b"])
        XCTAssertEqual(w.score(ps[2]), 5)
    }

    func testRankedFiltersTier() {
        let w = TagWeights(weights: [:])
        let ps = [product("cheap", price: 10), product("mid", price: 80), product("pricey", price: 300)]
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: .cheap, gender: .unspecified).map(\.id), ["cheap"])
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: nil, gender: .unspecified).count, 3)
    }

    func testRankedFiltersGender() {
        let w = TagWeights(weights: [:])
        let ps = [product("m", fit: .men), product("w", fit: .women), product("u", fit: .unisex)]
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: nil, gender: .men).map(\.id), ["m", "u"])
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: nil, gender: .women).map(\.id), ["u", "w"])
        XCTAssertEqual(w.ranked(ps, excluding: [], tier: nil, gender: .nonbinary).count, 3)
    }

    func testRankedExcludesSeen() {
        let w = TagWeights(weights: [:])
        let ps = [product("a"), product("b")]
        XCTAssertEqual(w.ranked(ps, excluding: ["a"], tier: nil, gender: .unspecified).map(\.id), ["b"])
        XCTAssertEqual(w.ranked(ps, excluding: ["a", "b"], tier: nil, gender: .unspecified), [])
    }
}
