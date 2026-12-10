# Ölçüt

**Her net bir ölçüt.**

**Canlı site:** [kadiryasarr.github.io/olcut](https://kadiryasarr.github.io/olcut/)

Ölçüt; TYT–AYT (ve YDT) hazırlığında planlama, konu takibi, deneme analizi ve yapay zekâ destekli koçluk sunan, tarayıcıda çalışan bir YKS çalışma sistemidir.

Kurulum, hesap veya internet bağlantısı gerekmez. Tüm veriler yalnızca kullandığın tarayıcının `localStorage` alanında saklanır.

## Özellikler

- **Kişisel plan:** Alanına, haftalık çalışma sürene ve konu ustalığına göre otomatik günlük/haftalık plan.
- **Konu haritası:** 22 ders, müfredat konuları ve 1–5 yıldız ustalık takibi.
- **Deneme analizi:** TYT/AYT/YDT denemelerinde ders bazında doğru–yanlış–boş girişi, net grafiği ve tahmini puan.
- **Soru günlüğü:** Konu bazında soru kayıtları, doğruluk oranları ve zayıf konu önceliklendirmesi.
- **Yapay zekâ koçu:** Verilerini bilen yerel koç; istersen Gemini, OpenAI uyumlu servis veya Ollama bağla.
- **Pomodoro:** 25/5/50 dakikalık odak seansları; biten seanslar otomatik olarak çalışma kaydına eklenir.
- **Motivasyon ve oyunlaştırma:** XP, seviye, günlük seri ve rozetler.
- **Karanlık/açık tema**, mobil uyumlu arayüz.
- **Yedekleme:** Verileri JSON olarak dışa/içe aktarma.

## Çalıştırma

### Windows'ta tek tık

`baslat.bat` dosyasına çift tıkla. Python 3 kuruluysa uygulama `http://localhost:8756` adresinde açılır.

### Elle

Proje klasöründe:

```bash
python -m http.server 8756
```

Ardından tarayıcıda `http://localhost:8756` adresini aç.

> Neden sunucu? Uygulama tamamen statiktir; ancak bazı tarayıcılar `file://` üzerinden açılan sayfalarda `localStorage` ve modül davranışlarını kısıtlayabilir. Basit bir yerel sunucu en sorunsuz yöntemdir.

## Yapay zekâ koçu

Uygulama varsayılan olarak **ücretsiz yerel koç** ile çalışır. Yerel koç; plan, net analizi, zayıf konu tespiti, hedef puan farkı, çalışma yöntemleri, sınav yapısı ve motivasyon konularında verilerine dayalı Türkçe yanıtlar üretir; API anahtarı veya internet gerektirmez.

İstersen **Ayarlar → Yapay zekâ** bölümünden gerçek bir dil modeli bağlayabilirsin:

| Sağlayıcı | Gerekli | Not |
|---|---|---|
| Google Gemini | API anahtarı | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) üzerinden ücretsiz anahtar alınabilir. Varsayılan model: `gemini-2.5-flash` |
| OpenAI / uyumlu | API anahtarı | OpenAI, OpenRouter veya yerel uyumlu servisler. Base URL ve modeli değiştir. |
| Ollama | Ollama kurulumu | Bilgisayarında çalışan yerel model. Varsayılan: `http://localhost:11434/v1`, model `llama3.1` |

API anahtarı yalnızca tarayıcında saklanır; istekler doğrudan seçtiğin sağlayıcıya gider. Anahtarını paylaşmadığın bir cihazda kullan.

## Puanlama hakkında

- TYT ve AYT/YDT puanları, ders ağırlıkları ve net formülüne göre **yaklaşık** hesaplanır.
- Yerleştirme tahmini: `0,4 × TYT + 0,6 × AYT/YDT + OBP katkısı`.
- OBP katkısı: diploma notu × 5 × 0,12 (en fazla 60 puan).
- Gerçek ÖSYM puanları, sınavın zorluk düzeyine ve standart sapmaya göre değişir. Uygulamadaki değerler resmî sonuç yerine geçmez.
- Sınav yapısı 2026 YKS kılavuzu esas alınarak hazırlanmıştır. ÖSYM her yıl küçük değişiklikler yapabilir; resmî kılavuzu takip et.

## Klavye ve kullanım notları

- `Esc`: açık modalı kapatır.
- Koç sohbetinde `Enter` gönderir, `Shift + Enter` yeni satır açar.
- Konular ekranında arama yapabilir, yalnızca zayıf konuları filtreleyebilirsin.
- Plan ekranında haftalar arasında gezinip istediğin güne görev ekleyebilirsin.

## Dosya yapısı

```
index.html
baslat.bat
assets/
  css/styles.css
  js/data.js      # dersler, konular, puan ağırlıkları, rozetler
  js/core.js      # durum, puanlama, plan motoru, XP/seri/rozet
  js/coach.js     # yerel koç + Gemini/OpenAI/Ollama istemcisi
  js/ui.js        # ikonlar, grafikler, modal/toast
  js/views.js     # ekranlar
  js/app.js       # yönlendirme, formlar, pomodoro, olaylar
```

## Veri ve gizlilik

- Hesap yok, reklam yok, analitik yok.
- Veriler tarayıcıdan dışarı çıkmaz; yalnızca gerçek yapay zekâ bağlarsan koç bağlamı seçtiğin sağlayıcıya gönderilir.
- Tarayıcı verilerini temizlemek uygulama verilerini de siler. Cihaz değiştirmeden önce **Ayarlar → Yedek al** ile JSON dosyası indir.
