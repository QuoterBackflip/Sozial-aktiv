plugins { id("com.android.application") }

// Jeder Bau auf GitHub bekommt automatisch eine höhere Nummer, damit Updates drüber installieren.
val build = (System.getenv("GITHUB_RUN_NUMBER") ?: "0").toInt()

android {
    namespace = "com.quoterbackflip.sozialaktiv"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.quoterbackflip.sozialaktiv"
        minSdk = 26
        targetSdk = 36
        versionCode = 1000 + build
        versionName = "1.%02d.%02d".format(build / 100, build % 100)
    }
    sourceSets { getByName("main") { java.srcDirs("src/main/java", "src/play/java") } }
    signingConfigs {
        // Nur zum Ausprobieren, solange der geheime Schlüssel nicht hinterlegt ist
        getByName("debug") { storeFile = file("test.keystore"); storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android" }
        create("release") {
            System.getenv("RELEASE_KEYSTORE")?.let { storeFile = file(it) }
            storePassword = System.getenv("RELEASE_PASSWORD"); keyAlias = "sozialaktiv"; keyPassword = System.getenv("RELEASE_PASSWORD")
        }
    }
    buildTypes { getByName("release") {
        isMinifyEnabled = false
        signingConfig = signingConfigs.getByName(if (System.getenv("RELEASE_KEYSTORE") != null) "release" else "debug")
    } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}

// Die Angebote liegen im Ordner daten und kommen beim Bauen mit in die App
val datenMitnehmen by tasks.registering(Copy::class) { from(rootDir.resolve("daten")) { include("angebote.json", "grenzen.json", "plz.json") }; into(projectDir.resolve("src/main/assets/daten")) }
tasks.named("preBuild") { dependsOn(datenMitnehmen) }

dependencies {
    // Freiwillige Unterstützung über Google Play
    implementation("com.android.billingclient:billing:9.2.1")
    // Kommt sonst über die Google-Bibliotheken als veraltete Version mit, Google Play warnt davor
    implementation("androidx.fragment:fragment:1.8.9")
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
}
