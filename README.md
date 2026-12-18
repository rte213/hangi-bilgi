# HANGİ BİLGİ 0.2.0 — Hesap, canlı oylama ve APK derleme altyapısı

## Bu sürümde eklenenler
- E-posta/şifre ile Firebase kayıt ve giriş arayüzü.
- Firebase Firestore üzerinden Son Vagon A/B oy sayacı.
- Capacitor Android proje tanımı.
- GitHub Actions ile debug APK derleme iş akışı.

## 1) Firebase bağlantısı (hesap + canlı oylama)
1. Firebase Console'da yeni proje oluştur.
2. Projeye bir Web App ekle ve web yapılandırma değerlerini al.
3. Authentication > Sign-in method bölümünde Email/Password yöntemini etkinleştir.
4. Firestore Database oluştur.
5. `firebase-config.example.js` dosyasını `firebase-config.js` olarak kopyala ve kendi Firebase değerlerini gir.
6. `index.html` içinde, Firebase modülünden önce bu dosyayı çağıran satırı ekle:
   `<script src="./firebase-config.js"></script>`
7. Firestore için aşağıdaki temel kuralları kullan (yayın öncesi güvenlik incelemesi şarttır):

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /polls/{pollId} {
      allow read: if true;
      allow create, update: if request.auth != null
        && request.resource.data.keys().hasOnly(['A','B'])
        && request.resource.data.A is int
        && request.resource.data.B is int;
    }
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Önemli: Bu prototipte oylama istemciden sayaç artırır. Kötüye kullanım/çoklu oy engeli, güvenilir kullanıcı başına tek oy, sunucu tarafı doğrulama ve oran sınırlama henüz eklenmedi. Gerçek herkese açık yayından önce Cloud Functions veya güvenli backend'e taşınmalı.

## 2) APK oluşturma
Bu proje henüz imzalı/yüklenebilir bir APK dosyası içermiyor. GitHub Actions iş akışı APK'yı GitHub sunucusunda derlemek için hazırlandı:
1. Projeyi GitHub deposuna yükle.
2. GitHub deposunda Actions sekmesini aç.
3. `Build Hangi Bilgi APK` iş akışını çalıştır.
4. İşlem tamamlanınca workflow run sayfasındaki Artifacts bölümünden `hangi-bilgi-debug-apk` dosyasını indir.
5. ZIP'i aç; `app-debug.apk` Android telefona kurulabilir test APK'sıdır.

## 3) Telefonda test
- `index.html` yerel önizlemesi arayüzü gösterir.
- Firebase kimlik doğrulaması ve Firestore için web dosyalarının HTTPS üzerinden sunulması önerilir.
- Gerçek Firebase proje bilgileri eklenmeden hesap ve çevrimiçi oylama çalışmaz.

## Durum
- Hesap ekranı ve Firebase bağlantı kodu: hazır, proje yapılandırması bekliyor.
- Canlı oy sayacı: hazır, Firestore bağlantısı ve güvenlik kuralları bekliyor.
- APK derleme iş akışı: hazır; GitHub'a yüklenip çalıştırılmalı.
- Bu sohbet ortamında imzalı APK derlenmiş değildir.
