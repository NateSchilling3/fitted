import SwiftUI
import SwiftData
import PhotosUI
import FittedCore

/// Wraps a picked photo so it can drive `.sheet(item:)`.
struct PickedPhoto: Identifiable {
    let id = UUID()
    let image: UIImage
}

struct ClosetView: View {
    let profile: Profile
    @Environment(\.modelContext) private var context
    @Query(sort: \OwnedItem.createdAt, order: .reverse) private var items: [OwnedItem]
    @State private var showCamera = false
    @State private var showLibrary = false
    @State private var libraryPick: PhotosPickerItem?
    @State private var picked: PickedPhoto?
    @State private var cameraShot: UIImage?
    @State private var pendingDelete: OwnedItem?

    var body: some View {
        NavigationStack {
            Group {
                if items.isEmpty {
                    ContentUnavailableView {
                        Label("Your closet is empty", systemImage: "hanger")
                    } description: {
                        Text("Add photos of clothes you own and we'll put outfits together.")
                    } actions: {
                        addMenu.buttonStyle(.borderedProminent)
                    }
                } else {
                    ScrollView {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 104), spacing: 12)], spacing: 12) {
                            ForEach(items) { item in
                                ItemThumbnail(item: item)
                                    .contextMenu {
                                        Button("Delete", systemImage: "trash", role: .destructive) { pendingDelete = item }
                                    }
                            }
                        }
                        .padding()
                    }
                }
            }
            .navigationTitle("Closet")
            .confirmationDialog("Delete this item and its photo?", isPresented: Binding(
                get: { pendingDelete != nil }, set: { if !$0 { pendingDelete = nil } }
            ), titleVisibility: .visible) {
                Button("Delete", role: .destructive) {
                    if let item = pendingDelete { context.delete(item) }
                    pendingDelete = nil
                }
            }
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    NavigationLink("Outfits") { OutfitsView(profile: profile, items: items) }
                }
                ToolbarItem(placement: .topBarTrailing) { addMenu }
            }
            // Present the form only after the camera has fully closed; two presentations at once fail.
            .fullScreenCover(isPresented: $showCamera, onDismiss: {
                if let shot = cameraShot { picked = PickedPhoto(image: shot); cameraShot = nil }
            }) {
                CameraPicker { cameraShot = $0 }.ignoresSafeArea()
            }
            .photosPicker(isPresented: $showLibrary, selection: $libraryPick, matching: .images)
            .onChange(of: libraryPick) {
                guard let pick = libraryPick else { return }
                Task {
                    if let data = try? await pick.loadTransferable(type: Data.self), let image = UIImage(data: data) {
                        picked = PickedPhoto(image: image)
                    }
                    libraryPick = nil
                }
            }
            .sheet(item: $picked) { AddItemView(photo: $0.image) }
        }
    }

    private var addMenu: some View {
        Menu {
            if UIImagePickerController.isSourceTypeAvailable(.camera) {
                Button("Take Photo", systemImage: "camera") { showCamera = true }
            }
            Button("Choose from Library", systemImage: "photo.on.rectangle") { showLibrary = true }
        } label: {
            Label("Add clothes", systemImage: "plus")
        }
    }
}

struct ItemThumbnail: View {
    let item: OwnedItem
    var size: CGFloat? = nil

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Color(.secondarySystemBackground))
            if let data = item.imageData, let image = UIImage(data: data) {
                Image(uiImage: image).resizable().scaledToFit().padding(8)
            } else {
                Image(systemName: item.closetItem.category.symbol).font(.largeTitle).foregroundStyle(.secondary)
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .frame(width: size, height: size)
        .accessibilityElement()
        .accessibilityLabel("\(item.colors.joined(separator: " ")) \(item.closetItem.category.title)")
    }
}
