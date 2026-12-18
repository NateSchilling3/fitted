import SwiftUI
import SwiftData
import FittedCore

@main
struct FittedApp: App {
    var body: some Scene {
        WindowGroup { RootView() }
            .modelContainer(for: [Profile.self, OwnedItem.self])
    }
}

/// Loaded once; views show the error instead of crashing if the bundled file is bad.
enum AppCatalog {
    static let result = Result { try BundledCatalog.sample.allProducts() }
    static var products: [Product] { (try? result.get()) ?? [] }
}

struct RootView: View {
    @Environment(\.modelContext) private var context
    @Query private var profiles: [Profile]

    var body: some View {
        if let profile = profiles.first {
            if profile.onboarded {
                RootTabView(profile: profile)
            } else {
                OnboardingView(profile: profile)
            }
        } else {
            ProgressView().onAppear { context.insert(Profile()) }
        }
    }
}
