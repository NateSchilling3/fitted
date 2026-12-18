// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "FittedCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "FittedCore", targets: ["FittedCore"])],
    targets: [
        .target(name: "FittedCore", resources: [.process("Resources")]),
        .testTarget(name: "FittedCoreTests", dependencies: ["FittedCore"]),
    ]
)
