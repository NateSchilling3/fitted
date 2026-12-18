import SwiftUI
import FittedCore

struct DiscoverView: View {
    @Bindable var profile: Profile
    @State private var tier: PriceTier?
    @State private var drag: CGSize = .zero

    init(profile: Profile) {
        self.profile = profile
        _tier = State(initialValue: profile.tier)
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                TierPicker(tier: $tier).padding(.horizontal)
                content
            }
            .navigationTitle("Discover")
            .sensoryFeedback(.selection, trigger: profile.seenIDs.count)
            .onChange(of: profile.tier) { tier = profile.tier }
            .background(Color(.systemGroupedBackground))
        }
    }

    @ViewBuilder private var content: some View {
        switch AppCatalog.result {
        case .failure(let error):
            ContentUnavailableView("Couldn't load clothes", systemImage: "exclamationmark.triangle",
                                   description: Text(error.localizedDescription))
        case .success(let all):
            let deck = profile.weights.ranked(all, excluding: Set(profile.seenIDs), tier: tier, gender: profile.gender)
            if let top = deck.first {
                ProductCard(product: top)
                    .offset(x: drag.width, y: drag.height * 0.2)
                    .rotationEffect(.degrees(drag.width / 20))
                    .gesture(
                        DragGesture()
                            .onChanged { drag = $0.translation }
                            .onEnded { value in
                                if abs(value.translation.width) > 120 {
                                    swipe(top, liked: value.translation.width > 0)
                                } else {
                                    withAnimation(.spring) { drag = .zero }
                                }
                            }
                    )
                    .id(top.id)
                    .padding(.horizontal)
                    .accessibilityHint("Swipe right to like, left to pass")
                HStack(spacing: 40) {
                    roundButton("xmark", label: "Pass", tint: .red) { swipe(top, liked: false) }
                    roundButton("heart.fill", label: "Like", tint: .green) { swipe(top, liked: true) }
                }
                .padding(.bottom)
            } else {
                ContentUnavailableView {
                    Label("You've seen everything", systemImage: "checkmark.circle")
                } description: {
                    Text("Try another price range, or start over.")
                } actions: {
                    Button("Start over") { profile.seenIDs = [] }
                        .buttonStyle(.borderedProminent)
                }
            }
        }
    }

    private func roundButton(_ symbol: String, label: String, tint: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.title.bold())
                .frame(width: 64, height: 64)
                .background(Color(.secondarySystemGroupedBackground), in: Circle())
                .shadow(color: .black.opacity(0.1), radius: 6, y: 3)
        }
        .tint(tint)
        .accessibilityLabel(label)
    }

    private func swipe(_ product: Product, liked: Bool) {
        var weights = profile.weights
        weights.record(product, liked: liked)
        profile.weights = weights
        profile.seenIDs.append(product.id)
        drag = .zero
    }
}
