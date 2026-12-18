import SwiftUI
import FittedCore

struct SearchView: View {
    let profile: Profile
    @State private var query = ""
    @State private var tier: PriceTier?

    var body: some View {
        let results = CatalogSearch.search(query, in: AppCatalog.products, tier: tier, gender: profile.gender)
        NavigationStack {
            List {
                Section { TierPicker(tier: $tier) }
                ForEach(results) { result in
                    ResultRow(result: result, zip: profile.zip)
                }
            }
            .overlay {
                if case .failure(let error) = AppCatalog.result {
                    ContentUnavailableView("Couldn't load clothes", systemImage: "exclamationmark.triangle",
                                           description: Text(error.localizedDescription))
                } else if query.trimmingCharacters(in: .whitespaces).isEmpty {
                    ContentUnavailableView("Find a piece", systemImage: "magnifyingglass",
                                           description: Text("Try “black boots” or “denim jacket”."))
                } else if results.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
            }
            .searchable(text: $query, prompt: "Clothes, colors, styles")
            .navigationTitle("Search")
        }
    }
}

struct ResultRow: View {
    let result: SearchResult
    let zip: String

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: result.product.category.symbol)
                .font(.title2)
                .foregroundStyle(.white.shadow(.drop(radius: 2)))
                .frame(width: 52, height: 52)
                .background(Color(clothing: result.product.colors.first ?? ""), in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(.separator)))
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 4) {
                Text(result.product.name).font(.headline)
                Text(result.offer.store).font(.subheadline).foregroundStyle(.secondary)
                if let days = result.offer.shippingDays {
                    Label("Ships in \(days) days", systemImage: "shippingbox").font(.caption)
                }
                if result.offer.inStockNearby == true {
                    Label(zip.isEmpty ? "In stock nearby" : "In stock near \(zip)", systemImage: "mappin.and.ellipse")
                        .font(.caption)
                        .foregroundStyle(.green)
                }
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 6) {
                Text(result.offer.price, format: .currency(code: "USD")).font(.headline)
                SampleBadge()
            }
        }
        .padding(.vertical, 4)
        .accessibilityElement(children: .combine)
    }
}
