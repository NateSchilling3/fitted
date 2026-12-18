import Foundation
import SwiftData
import FittedCore

// Every stored property has a default so CloudKit sync can be switched on later.
@Model
final class Profile {
    var onboarded = false
    var genderRaw = Gender.unspecified.rawValue
    var topSize = ""
    var bottomSize = ""
    var shoeSize = ""
    var chestIn: Double?
    var waistIn: Double?
    var hipsIn: Double?
    var inseamIn: Double?
    var zip = ""
    var tierRaw = PriceTier.medium.rawValue
    /// Which size chart a non-binary / prefer-not-to-say user picked (men or women).
    var sizeChartRaw = Gender.women.rawValue
    var weightsJSON = Data()
    var seenIDs: [String] = []

    init() {}

    var gender: Gender {
        get { Gender(rawValue: genderRaw) ?? .unspecified }
        set { genderRaw = newValue.rawValue }
    }

    var sizeChart: Gender {
        get { Gender(rawValue: sizeChartRaw) ?? .women }
        set { sizeChartRaw = newValue.rawValue }
    }

    var tier: PriceTier {
        get { PriceTier(rawValue: tierRaw) ?? .medium }
        set { tierRaw = newValue.rawValue }
    }

    var weights: TagWeights {
        get { (try? JSONDecoder().decode(TagWeights.self, from: weightsJSON)) ?? TagWeights() }
        set { weightsJSON = (try? JSONEncoder().encode(newValue)) ?? Data() }
    }
}

@Model
final class OwnedItem {
    var id = UUID()
    var categoryRaw = FittedCore.Category.top.rawValue
    var colors: [String] = []
    var styles: [String] = []
    var createdAt = Date()
    @Attribute(.externalStorage) var imageData: Data?

    init(category: FittedCore.Category, colors: [String], styles: [String], imageData: Data?) {
        self.categoryRaw = category.rawValue
        self.colors = colors
        self.styles = styles
        self.imageData = imageData
    }

    var closetItem: ClosetItem {
        ClosetItem(id: id, category: FittedCore.Category(rawValue: categoryRaw) ?? .top, colors: colors, styles: styles)
    }
}
