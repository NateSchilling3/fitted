import SwiftUI
import FittedCore

struct ProfileView: View {
    @Bindable var profile: Profile
    @State private var confirmReset = false
    @State private var confirmRetake = false

    var body: some View {
        NavigationStack {
            Form {
                Section("About you") {
                    Picker("I shop for", selection: $profile.gender) {
                        ForEach(Gender.allCases, id: \.self) { Text($0.label).tag($0) }
                    }
                }
                SizesSection(profile: profile)
                MeasurementsSection(profile: profile)
                Section("Location & budget") {
                    TextField("ZIP code", text: $profile.zip)
                        .keyboardType(.numberPad)
                        .textContentType(.postalCode)
                    Picker("Price range", selection: $profile.tier) {
                        ForEach(PriceTier.allCases, id: \.self) { Text($0.rawValue.capitalized).tag($0) }
                    }
                }
                Section {
                    Button("Retake style quiz") { confirmRetake = true }
                    Button("Reset swipe history", role: .destructive) { confirmReset = true }
                } footer: {
                    Text("Your info stays on this iPhone.")
                }
            }
            .scrollDismissesKeyboard(.interactively)
            .keyboardDoneButton()
            .navigationTitle("Profile")
            .onChange(of: profile.zip) {
                let digits = String(profile.zip.filter(\.isNumber).prefix(5))
                if digits != profile.zip { profile.zip = digits }
            }
            .confirmationDialog("Retake the style quiz?", isPresented: $confirmRetake, titleVisibility: .visible) {
                Button("Retake quiz") { profile.onboarded = false }
            } message: {
                Text("Your answers will replace what Discover has learned from your swipes.")
            }
            .confirmationDialog("Show every item in Discover again?", isPresented: $confirmReset, titleVisibility: .visible) {
                Button("Reset", role: .destructive) { profile.seenIDs = [] }
            }
        }
    }
}
