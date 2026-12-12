// swift-tools-version: 5.9
import PackageDescription

// DO NOT MODIFY THIS FILE - managed by Capacitor CLI commands
let package = Package(
    name: "CapApp-SPM",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapApp-SPM",
            targets: ["CapApp-SPM"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "symlinks/capacitor-ios"),
        .package(name: "WawjsCapacitorMsauth", path: "../../../node_modules/@wawjs/capacitor-msauth"),
        .package(name: "WawjsCapacitorSqlite", path: "../../../node_modules/@wawjs/capacitor-sqlite")
    ],
    targets: [
        .target(
            name: "CapApp-SPM",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios"),
                .product(name: "WawjsCapacitorMsauth", package: "WawjsCapacitorMsauth"),
                .product(name: "WawjsCapacitorSqlite", package: "WawjsCapacitorSqlite")
            ]
        )
    ]
)
