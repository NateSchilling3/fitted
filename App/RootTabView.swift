import SwiftUI

struct RootTabView: View {
    let profile: Profile

    var body: some View {
        TabView {
            DiscoverView(profile: profile)
                .tabItem { Label("Discover", systemImage: "rectangle.stack") }
            ClosetView(profile: profile)
                .tabItem { Label("Closet", systemImage: "hanger") }
            SearchView(profile: profile)
                .tabItem { Label("Search", systemImage: "magnifyingglass") }
            ProfileView(profile: profile)
                .tabItem { Label("Profile", systemImage: "person.crop.circle") }
        }
    }
}
