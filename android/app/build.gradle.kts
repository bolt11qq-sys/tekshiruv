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
        versionCode = 5
        versionName = "2.3"
    }

    // Ilovaning o'zi (HTML/JS/rasmlar) repo ildizidagi web/ papkasidan olinadi.
    sourceSets["main"].assets.srcDirs("../../web")

    // Doimiy imzo: kalit GitHub Secrets'dan keladi. U bo'lmasa, odatdagi debug kaliti ishlatiladi.
    val keyFile = System.getenv("ZIYRAK_KALIT_FAYL")
    if (!keyFile.isNullOrEmpty()) {
        signingConfigs.create("doimiy") {
            storeFile = file(keyFile)
            storeType = "PKCS12"
            storePassword = System.getenv("ZIYRAK_PAROL")
            keyAlias = "ziyrak"
            keyPassword = System.getenv("ZIYRAK_PAROL")
        }
    }

    buildTypes {
        debug { signingConfigs.findByName("doimiy")?.let { signingConfig = it } }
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
