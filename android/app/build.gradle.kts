plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "uz.ziyrak.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "uz.ziyrak.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 3
        versionName = "2.1"
    }

    // Ilovaning o'zi (HTML/JS/rasmlar) repo ildizidagi web/ papkasidan olinadi.
    sourceSets["main"].assets.srcDirs("../../web")

    buildTypes {
        release { isMinifyEnabled = false }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}
