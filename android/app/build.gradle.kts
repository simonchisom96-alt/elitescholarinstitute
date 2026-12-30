plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val esiKeystorePath = System.getenv("ESI_KEYSTORE_PATH")
val esiKeystorePassword = System.getenv("ESI_KEYSTORE_PASSWORD")
val esiKeyAlias = System.getenv("ESI_KEY_ALIAS")
val esiKeyPassword = System.getenv("ESI_KEY_PASSWORD")
val esiSigningReady = !esiKeystorePath.isNullOrBlank() &&
    !esiKeystorePassword.isNullOrBlank() &&
    !esiKeyAlias.isNullOrBlank() &&
    !esiKeyPassword.isNullOrBlank()

android {
    namespace = "com.elitescholarinstitute.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.elitescholarinstitute.app"
        minSdk = 23
        targetSdk = 35
        versionCode = 362436
        versionName = "4.36" // no-key debug-signed fallback enabled
    }

    signingConfigs {
        if (esiSigningReady) {
            create("esiPermanent") {
                storeFile = file(esiKeystorePath!!)
                storePassword = esiKeystorePassword!!
                keyAlias = esiKeyAlias!!
                keyPassword = esiKeyPassword!!
            }
        }
    }

    buildTypes {
        debug {
            if (esiSigningReady) {
                signingConfig = signingConfigs.getByName("esiPermanent")
            }
        }
        release {
            // ESI keyless builds use Android's debug certificate; permanent installs retain their certificate.
            // APK release pipeline publishes after package and signature validation.
            // Preserve the permanent certificate when available. Otherwise build
            // a debug-signed APK so the release artifact still installs without secrets.
            signingConfig = if (esiSigningReady) {
                signingConfigs.getByName("esiPermanent")
            } else {
                signingConfigs.getByName("debug")
            }
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity:1.10.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
