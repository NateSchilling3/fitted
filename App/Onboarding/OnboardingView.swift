import SwiftUI
import FittedCore

struct OnboardingView: View {
    @Bindable var profile: Profile
    @State private var styles: [FittedCore.Category: Set<String>] = [:]
    @State private var liked: Set<String> = []
    @State private var disliked: Set<String> = []

    // Pages: gender, one per category, colors, sizes, measurements, location + budget.
    private let categories = FittedCore.Category.allCases
    private var colorsStep: Int { categories.count + 1 }
    private var sizesStep: Int { colorsStep + 1 }
    private var measurementsStep: Int { colorsStep + 2 }
    private var lastStep: Int { colorsStep + 3 }

    // Each page is pushed onto the stack so the system Back button and edge-swipe work.
    @State private var path: [Int] = []

    var body: some View {
        NavigationStack(path: $path) {
            screen(0)
                .navigationDestination(for: Int.self) { screen($0) }
        }
        .onChange(of: liked) { disliked.subtract(liked) }
        .onChange(of: disliked) { liked.subtract(disliked) }
        .onChange(of: profile.zip) {
            let digits = String(profile.zip.filter(\.isNumber).prefix(5))
            if digits != profile.zip { profile.zip = digits }
        }
    }

    private func screen(_ step: Int) -> some View {
        Form { page(step) }
            .scrollDismissesKeyboard(.interactively)
            .keyboardDoneButton()
            .navigationTitle(title(step))
            .toolbar {
                if step == measurementsStep {
                    ToolbarItem(placement: .topBarTrailing) { Button("Skip") { path.append(step + 1) } }
                }
            }
            .safeAreaInset(edge: .top) {
                ProgressView(value: Double(step + 1), total: Double(lastStep + 1))
                    .padding(.horizontal)
                    .accessibilityLabel("Step \(step + 1) of \(lastStep + 1)")
            }
            .safeAreaInset(edge: .bottom) {
                Button { next(from: step) } label: {
                    Text(step == lastStep ? "Finish" : "Next").frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
                .padding()
                .background(.bar)
            }
    }

    private func title(_ step: Int) -> String {
        switch step {
        case 0: "Welcome"
        case 1...categories.count: categories[step - 1].title
        case colorsStep: "Colors"
        case sizesStep: "Sizes"
        case measurementsStep: "Measurements"
        default: "Almost done"
        }
    }

    @ViewBuilder private func page(_ step: Int) -> some View {
        switch step {
        case 0:
            Section {
                Picker("I shop for", selection: $profile.gender) {
                    ForEach(Gender.allCases, id: \.self) { Text($0.label).tag($0) }
                }
                .pickerStyle(.inline)
                .labelsHidden()
            } header: {
                Text("Which clothes should we show you?")
            } footer: {
                Text("This picks the clothes and size charts you see. You can change it any time in Profile.")
            }
        case 1...categories.count:
            let category = categories[step - 1]
            Section {
                ChipGrid(options: Vocabulary.styleVocabulary, selected: Binding(
                    get: { styles[category] ?? [] },
                    set: { styles[category] = $0 }
                ))
            } header: {
                Text("Which \(category.title.lowercased()) styles do you like?")
            } footer: {
                Text("Pick as many as you want, or none.")
            }
        case colorsStep:
            Section("Colors you love") {
                ChipGrid(options: Vocabulary.colorVocabulary, selected: $liked, showsSwatch: true)
            }
            Section("Colors you avoid") {
                ChipGrid(options: Vocabulary.colorVocabulary, selected: $disliked, showsSwatch: true)
            }
        case sizesStep:
            SizesSection(profile: profile)
        case measurementsStep:
            MeasurementsSection(profile: profile)
        default:
            Section {
                TextField("ZIP code", text: $profile.zip)
                    .keyboardType(.numberPad)
                    .textContentType(.postalCode)
            } header: {
                Text("Where are you?")
            } footer: {
                Text("Used to show what's in stock near you.")
            }
            Section("Budget") {
                Picker("Price range", selection: $profile.tier) {
                    ForEach(PriceTier.allCases, id: \.self) { Text($0.rawValue.capitalized).tag($0) }
                }
                .pickerStyle(.inline)
                .labelsHidden()
            }
        }
    }

    private func next(from step: Int) {
        guard step == lastStep else { path.append(step + 1); return }
        profile.weights = TagWeights.fromQuiz(QuizAnswers(
            likedStyles: styles.mapValues(Array.init),
            likedColors: Array(liked),
            dislikedColors: Array(disliked)
        ))
        profile.onboarded = true
    }
}
