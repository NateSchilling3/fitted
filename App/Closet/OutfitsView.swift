import SwiftUI
import FittedCore

struct OutfitsView: View {
    let profile: Profile
    let items: [OwnedItem]

    private var outfits: [Outfit] {
        OutfitBuilder.outfits(from: items.map(\.closetItem), catalog: AppCatalog.products,
                              prefs: profile.weights, gender: profile.gender)
    }

    private var hasBasics: Bool {
        let categories = Set(items.map(\.closetItem.category))
        return [.top, .bottom, .shoes].allSatisfy(categories.contains)
    }

    var body: some View {
        let outfits = outfits
        List(outfits) { outfit in
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 8) {
                    ForEach(outfit.pieces) { piece in
                        if let item = items.first(where: { $0.id == piece.id }) {
                            ItemThumbnail(item: item, size: 72)
                        }
                    }
                }
                if let suggestion = outfit.suggestion {
                    HStack {
                        Image(systemName: suggestion.category.symbol).foregroundStyle(.secondary)
                        VStack(alignment: .leading) {
                            Text("Complete the look").font(.caption).foregroundStyle(.secondary)
                            Text("\(suggestion.name) · \(suggestion.bestPrice.formatted(.currency(code: "USD")))")
                                .font(.subheadline)
                        }
                        Spacer()
                        SampleBadge()
                    }
                }
            }
            .padding(.vertical, 4)
        }
        .overlay {
            if outfits.isEmpty {
                if hasBasics {
                    ContentUnavailableView("No matching outfits yet", systemImage: "paintpalette",
                                           description: Text("Your colors clash. Add a neutral piece like black, white or denim."))
                } else {
                    ContentUnavailableView("No outfits yet", systemImage: "tshirt",
                                           description: Text("Add a top, bottom and shoes to get outfits."))
                }
            }
        }
        .navigationTitle("Outfits")
    }
}
