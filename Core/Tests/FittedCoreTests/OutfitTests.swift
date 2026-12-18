import XCTest
@testable import FittedCore

func item(_ c: Category, _ colors: [String], _ styles: [String] = ["casual"]) -> ClosetItem {
    ClosetItem(category: c, colors: colors, styles: styles)
}

final class OutfitTests: XCTestCase {
    let noPrefs = TagWeights()
    let basics = [item(.top, ["black"]), item(.bottom, ["denim"]), item(.shoes, ["white"])]

    func testNoOutfitsWithoutRequiredCategories() {
        XCTAssertEqual(OutfitBuilder.outfits(from: [], catalog: [], prefs: noPrefs, gender: .unspecified), [])
        XCTAssertEqual(OutfitBuilder.outfits(from: Array(basics.prefix(2)), catalog: [], prefs: noPrefs, gender: .unspecified), [])
        XCTAssertEqual(OutfitBuilder.outfits(from: basics, catalog: [], prefs: noPrefs, gender: .unspecified).count, 1)
    }

    func testClashingColorsExcluded() {
        let closet = [item(.top, ["red"]), item(.bottom, ["green"]), item(.shoes, ["white"])]
        XCTAssertEqual(OutfitBuilder.outfits(from: closet, catalog: [], prefs: noPrefs, gender: .unspecified), [])
        XCTAssertFalse(OutfitBuilder.colorsCompatible(["red"], ["green"]))
        XCTAssertTrue(OutfitBuilder.colorsCompatible(["red", "black"], ["red"]))
    }

    func testNeutralsMatchAnything() {
        XCTAssertTrue(OutfitBuilder.colorsCompatible(["navy", "white"], ["orange"]))
        let closet = [item(.top, ["pink"]), item(.bottom, ["gray"]), item(.shoes, ["black"])]
        XCTAssertEqual(OutfitBuilder.outfits(from: closet, catalog: [], prefs: noPrefs, gender: .unspecified).count, 1)
    }

    func testSharedStyleScoresHigher() {
        let edgyTop = item(.top, ["black"], ["edgy"])
        let closet = basics + [edgyTop]
        let r = OutfitBuilder.outfits(from: closet, catalog: [], prefs: noPrefs, gender: .unspecified)
        XCTAssertEqual(r.count, 2)
        XCTAssertEqual(r[0].pieces.first, basics[0], "all-casual outfit wins")
        XCTAssertGreaterThan(r[0].score, r[1].score)
    }

    func testOuterwearAddedWhenCompatible() {
        let jacket = item(.outerwear, ["brown"])
        let r = OutfitBuilder.outfits(from: basics + [jacket], catalog: [], prefs: noPrefs, gender: .unspecified)
        XCTAssertEqual(r.first?.pieces.count, 4)
        XCTAssertTrue(r.first!.pieces.contains(jacket))
    }

    func testSuggestionFillsMissingCategory() {
        let catalog = [product("coat", .outerwear, colors: ["beige"]), product("hat", .accessory, colors: ["black"])]
        let r = OutfitBuilder.outfits(from: basics, catalog: catalog, prefs: noPrefs, gender: .unspecified)
        XCTAssertEqual(r.first?.suggestion?.id, "coat")
        let withJacket = OutfitBuilder.outfits(from: basics + [item(.outerwear, ["black"])], catalog: catalog, prefs: noPrefs, gender: .unspecified)
        XCTAssertEqual(withJacket.first?.suggestion?.id, "hat")
    }

    func testSuggestionRespectsGender() {
        let catalog = [product("womens-coat", .outerwear, fit: .women, colors: ["beige"])]
        XCTAssertNil(OutfitBuilder.outfits(from: basics, catalog: catalog, prefs: noPrefs, gender: .men).first?.suggestion)
        XCTAssertEqual(OutfitBuilder.outfits(from: basics, catalog: catalog, prefs: noPrefs, gender: .women).first?.suggestion?.id, "womens-coat")
    }

    func testLimit() {
        let tops = (0..<5).map { _ in item(.top, ["black"]) }
        let closet = tops + [item(.bottom, ["denim"]), item(.shoes, ["white"])]
        XCTAssertEqual(OutfitBuilder.outfits(from: closet, catalog: [], prefs: noPrefs, gender: .unspecified, limit: 3).count, 3)
    }
}
