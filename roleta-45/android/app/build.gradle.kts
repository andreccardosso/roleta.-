plugins {
    id("com.android.application")
}

android {
    namespace = "com.andreccardosso.roleta45"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.andreccardosso.roleta45"
        minSdk = 26
        targetSdk = 34
        versionCode = 2
        versionName = "1.1.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // Fonte única da interface: roleta-45/web (não há cópia dos arquivos).
    sourceSets["main"].assets.srcDirs("../../web")
}
