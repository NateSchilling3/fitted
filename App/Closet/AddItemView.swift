import SwiftUI
import FittedCore

struct AddItemView: View {
    let photo: UIImage
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var lifted: UIImage?
    @State private var category: FittedCore.Category = .top
    @State private var colors: Set<String> = []
    @State private var styles: Set<String> = []

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    ZStack {
                        if let lifted {
                            Image(uiImage: lifted).resizable().scaledToFit()
                        } else {
                            ProgressView("Removing background…")
                        }
                    }
                    .frame(maxWidth: .infinity, minHeight: 220, maxHeight: 280)
                }
                Section("Type") {
                    Picker("Type", selection: $category) {
                        ForEach(FittedCore.Category.allCases, id: \.self) { Text($0.title).tag($0) }
                    }
                }
                Section {
                    ChipGrid(options: Vocabulary.colorVocabulary, selected: $colors, showsSwatch: true)
                } header: {
                    Text("Colors")
                } footer: {
                    Text("Pick at least one.")
                }
                Section("Style") {
                    ChipGrid(options: Vocabulary.styleVocabulary, selected: $styles)
                }
            }
            .navigationTitle("Add Clothes")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save", action: save).disabled(colors.isEmpty || lifted == nil)
                }
            }
            .task { lifted = await SubjectLifter.lift(photo) }
        }
    }

    private func save() {
        context.insert(OwnedItem(category: category, colors: colors.sorted(), styles: styles.sorted(),
                                 imageData: lifted?.pngData()))
        dismiss()
    }
}
