import SwiftUI
import FittedCore

struct ProductCard: View {
    let product: Product

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .topLeading) {
                LinearGradient(colors: product.colors.isEmpty ? [.gray] : product.colors.map { Color(clothing: $0) },
                               startPoint: .topLeading, endPoint: .bottomTrailing)
                    .overlay(Color.black.opacity(0.06))
                Image(systemName: product.category.symbol)
                    .font(.system(size: 96))
                    .foregroundStyle(.white.shadow(.drop(radius: 6)))
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .accessibilityHidden(true)
                SampleBadge().padding(12)
            }
            VStack(alignment: .leading, spacing: 6) {
                Text(product.name).font(.title2.bold())
                Text(product.bestPrice, format: .currency(code: "USD"))
                    .font(.headline)
                    .foregroundStyle(.secondary)
                Text(product.styles.map(\.capitalized).joined(separator: " · "))
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color(.secondarySystemGroupedBackground))
        }
        .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
        .shadow(color: .black.opacity(0.12), radius: 12, y: 6)
        .accessibilityElement(children: .combine)
    }
}

struct SampleBadge: View {
    var body: some View {
        Text("Sample")
            .font(.caption.weight(.semibold))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(.ultraThinMaterial, in: Capsule())
    }
}
