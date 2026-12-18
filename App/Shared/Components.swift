import SwiftUI
import FittedCore

extension FittedCore.Category {
    var title: String {
        switch self {
        case .top: "Tops"
        case .bottom: "Bottoms"
        case .outerwear: "Outerwear"
        case .shoes: "Shoes"
        case .accessory: "Accessories"
        }
    }

    var symbol: String {
        switch self {
        case .top: "tshirt.fill"
        case .bottom: "figure.walk"
        case .outerwear: "hanger"
        case .shoes: "shoeprints.fill"
        case .accessory: "bag.fill"
        }
    }
}

extension Color {
    init(clothing name: String) {
        switch name {
        case "black": self = .black
        case "white": self = .white
        case "gray": self = .gray
        case "navy": self = Color(red: 0.12, green: 0.16, blue: 0.36)
        case "beige": self = Color(red: 0.9, green: 0.84, blue: 0.72)
        case "brown": self = .brown
        case "denim": self = Color(red: 0.31, green: 0.45, blue: 0.64)
        case "red": self = .red
        case "green": self = .green
        case "blue": self = .blue
        case "pink": self = .pink
        case "yellow": self = .yellow
        case "purple": self = .purple
        case "orange": self = .orange
        default: self = .secondary
        }
    }
}

/// Wrapping grid of toggle chips.
struct ChipGrid: View {
    let options: [String]
    @Binding var selected: Set<String>
    var showsSwatch = false
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        // Wider chips at accessibility text sizes so labels don't truncate.
        let minimum: CGFloat = typeSize.isAccessibilitySize ? 220 : 96
        LazyVGrid(columns: [GridItem(.adaptive(minimum: minimum), spacing: 8)], spacing: 8) {
            ForEach(options, id: \.self) { option in
                let on = selected.contains(option)
                Button {
                    if on { selected.remove(option) } else { selected.insert(option) }
                } label: {
                    HStack(spacing: 6) {
                        if showsSwatch {
                            Circle().fill(Color(clothing: option))
                                .overlay(Circle().stroke(.secondary.opacity(0.4)))
                                .frame(width: 14, height: 14)
                        }
                        Text(option.capitalized)
                    }
                    .font(.subheadline.weight(.medium))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 10)
                    .foregroundStyle(on ? Color.white : Color.primary)
                    .background(on ? Color.accentColor : Color(.secondarySystemFill), in: Capsule())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .padding(.vertical, 4)
    }
}

extension View {
    /// Number pads have no Return key; this adds a Done button above the keyboard.
    func keyboardDoneButton() -> some View {
        toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button("Done") {
                    UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
                }
            }
        }
    }
}

struct TierPicker: View {
    @Binding var tier: PriceTier?

    var body: some View {
        Picker("Price", selection: $tier) {
            Text("All").tag(PriceTier?.none)
            ForEach(PriceTier.allCases, id: \.self) { Text($0.rawValue.capitalized).tag(PriceTier?.some($0)) }
        }
        .pickerStyle(.segmented)
    }
}

enum SizeCharts {
    static func tops(_ g: Gender) -> [String] {
        g == .women ? ["XS", "S", "M", "L", "XL"] : ["XS", "S", "M", "L", "XL", "XXL"]
    }

    static func bottoms(_ g: Gender) -> [String] {
        g == .women
            ? stride(from: 0, through: 16, by: 2).map(String.init)
            : stride(from: 28, through: 40, by: 2).flatMap { waist in [30, 32, 34].map { "\(waist)x\($0)" } }
    }

    static func shoes(_ g: Gender) -> [String] {
        let (low, high) = g == .women ? (5.0, 12.0) : (7.0, 14.0)
        return stride(from: low, through: high, by: 0.5).map { $0.formatted() }
    }
}

struct SizesSection: View {
    @Bindable var profile: Profile

    private var choosesChart: Bool { profile.gender == .nonbinary || profile.gender == .unspecified }
    private var chart: Gender { choosesChart ? profile.sizeChart : profile.gender }

    var body: some View {
        Section("Sizes (US)") {
            if choosesChart {
                Picker("Size chart", selection: $profile.sizeChart) {
                    Text("Women's").tag(Gender.women)
                    Text("Men's").tag(Gender.men)
                }
                .pickerStyle(.segmented)
            }
            sizePicker("Tops", $profile.topSize, SizeCharts.tops(chart))
            sizePicker("Bottoms", $profile.bottomSize, SizeCharts.bottoms(chart))
            sizePicker("Shoes", $profile.shoeSize, SizeCharts.shoes(chart))
        }
        .onChange(of: chart) { clearSizesNotIn(chart) }
    }

    /// A size from the other chart (e.g. "32x30" after switching to Women's) would show as blank; clear it instead.
    private func clearSizesNotIn(_ g: Gender) {
        if !SizeCharts.tops(g).contains(profile.topSize) { profile.topSize = "" }
        if !SizeCharts.bottoms(g).contains(profile.bottomSize) { profile.bottomSize = "" }
        if !SizeCharts.shoes(g).contains(profile.shoeSize) { profile.shoeSize = "" }
    }

    private func sizePicker(_ title: String, _ value: Binding<String>, _ options: [String]) -> some View {
        Picker(title, selection: value) {
            Text("Not set").tag("")
            ForEach(options, id: \.self) { Text($0).tag($0) }
        }
    }
}

struct MeasurementsSection: View {
    @Bindable var profile: Profile

    private var chestLabel: String {
        switch profile.gender {
        case .men: "Chest"
        case .women: "Bust"
        case .nonbinary, .unspecified: "Chest / bust"
        }
    }

    var body: some View {
        Section {
            field(chestLabel, $profile.chestIn)
            field("Waist", $profile.waistIn)
            field("Hips", $profile.hipsIn)
            field("Inseam", $profile.inseamIn)
        } header: {
            Text("Measurements (inches)")
        } footer: {
            Text("Optional. Leave blank anything you don't know.")
        }
    }

    private func field(_ label: String, _ value: Binding<Double?>) -> some View {
        LabeledContent(label) {
            TextField("—", value: value, format: .number)
                .keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing)
        }
    }
}
