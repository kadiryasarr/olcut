/* Ölçüt — domain data (YKS 2026/2027 structure) */
(function () {
  'use strict';

  const SUBJECTS = [
    {
      id: 'tyt-turkce', name: 'TYT Türkçe', short: 'TÜR', group: 'tyt', q: 40, color: '#8B7CF6',
      topics: [
        'Sözcükte Anlam',
        'Cümlede Anlam',
        'Paragraf: Anlatım ve Yorum',
        'Paragraf: Yapı ve Akış',
        'Ses Bilgisi',
        'Yazım Kuralları',
        'Noktalama İşaretleri',
        'Sözcük Türleri',
        'İsim Tamlamaları',
        'Fiiller ve Fiilimsiler',
        'Cümlenin Ögeleri',
        'Fiil Çatısı',
        'Cümle Türleri',
        'Anlatım Bozuklukları',
        'Sözel Mantık'
      ]
    },
    {
      id: 'tyt-mat', name: 'TYT Temel Matematik', short: 'MAT', group: 'tyt', q: 40, color: '#6D8BFF',
      topics: [
        'Temel Kavramlar',
        'Sayı Basamakları',
        'Bölme ve Bölünebilme',
        'EBOB – EKOK',
        'Rasyonel Sayılar',
        'Ondalık Sayılar',
        'Basit Eşitsizlikler',
        'Mutlak Değer',
        'Üslü Sayılar',
        'Köklü Sayılar',
        'Çarpanlara Ayırma',
        'Oran – Orantı',
        'Problemler',
        'Kümeler',
        'Fonksiyonlar',
        'Permütasyon – Kombinasyon',
        'Olasılık',
        'Veri ve İstatistik',
        'Geometri: Açılar',
        'Üçgenler',
        'Dörtgenler ve Çokgenler',
        'Çember ve Daire',
        'Katı Cisimler',
        'Analitik Geometri'
      ]
    },
    {
      id: 'tyt-tarih', name: 'TYT Tarih', short: 'TAR', group: 'tyt', q: 5, color: '#F4B860',
      topics: [
        'Tarih ve Zaman',
        'İlk ve Orta Çağ’da Dünya',
        'İslam Medeniyetinin Doğuşu',
        'Türklerin İslamiyet’i Kabulü',
        'Türkiye Tarihi',
        'Osmanlı: Kuruluş ve Yükseliş',
        'Osmanlı: Gerileme ve Dağılma',
        'Millî Mücadele ve Atatürk İlkeleri'
      ]
    },
    {
      id: 'tyt-cografya', name: 'TYT Coğrafya', short: 'COĞ', group: 'tyt', q: 5, color: '#34D9A0',
      topics: [
        'Doğa ve İnsan',
        'Harita Bilgisi',
        'Dünya’nın Şekli ve Hareketleri',
        'İklim ve Hava Olayları',
        'Yer Şekilleri',
        'Nüfus ve Yerleşme',
        'Ekonomik Faaliyetler',
        'Türkiye’nin Coğrafi Bölgeleri'
      ]
    },
    {
      id: 'tyt-felsefe', name: 'TYT Felsefe', short: 'FEL', group: 'tyt', q: 5, color: '#FF7EA8',
      topics: [
        'Felsefeye Giriş',
        'Bilgi Felsefesi',
        'Varlık Felsefesi',
        'Ahlak Felsefesi',
        'Siyaset Felsefesi',
        'Din Felsefesi',
        'Sanat Felsefesi'
      ]
    },
    {
      id: 'tyt-din', name: 'TYT Din Kültürü', short: 'DKAB', group: 'tyt', q: 5, color: '#5BC8FF',
      topics: [
        'Bilgi ve İnanç',
        'İslam ve İbadet',
        'Ahlak ve Değerler',
        'Hz. Muhammed’in Hayatı',
        'Vahiy ve Akıl',
        'Din, Kültür ve Medeniyet'
      ]
    },
    {
      id: 'tyt-fizik', name: 'TYT Fizik', short: 'FİZ', group: 'tyt', q: 7, color: '#FF9A62',
      topics: [
        'Fizik Bilimine Giriş',
        'Madde ve Özellikleri',
        'Sıvıların Kaldırma Kuvveti',
        'Basınç',
        'Isı ve Sıcaklık',
        'Hareket ve Kuvvet',
        'Enerji',
        'Elektrik',
        'Optik',
        'Dalgalar'
      ]
    },
    {
      id: 'tyt-kimya', name: 'TYT Kimya', short: 'KİM', group: 'tyt', q: 7, color: '#3FD6B0',
      topics: [
        'Kimya Bilimi',
        'Atom ve Periyodik Sistem',
        'Kimyasal Türler Arası Etkileşim',
        'Maddenin Halleri',
        'Kimyasal Tepkimeler',
        'Asitler, Bazlar ve Tuzlar',
        'Karışımlar',
        'Kimya Her Yerde',
        'Kimyasal Hesaplamalar',
        'Organik Kimyaya Giriş'
      ]
    },
    {
      id: 'tyt-biyoloji', name: 'TYT Biyoloji', short: 'BİY', group: 'tyt', q: 6, color: '#A3E635',
      topics: [
        'Canlıların Ortak Özellikleri',
        'Canlıların Sınıflandırılması',
        'Hücre',
        'Hücre Bölünmeleri',
        'Kalıtım',
        'DNA ve Protein Sentezi',
        'Canlılarda Enerji Dönüşümleri',
        'Bitki Biyolojisi',
        'Ekosistem ve Çevre',
        'İnsan Fizyolojisi'
      ]
    },
    {
      id: 'ayt-mat', name: 'AYT Matematik', short: 'MAT2', group: 'ayt', q: 40, color: '#6D8BFF',
      topics: [
        'Fonksiyonlar',
        'Polinomlar',
        'İkinci Dereceden Denklemler',
        'Karmaşık Sayılar',
        'Eşitsizlikler',
        'Logaritma',
        'Diziler',
        'Trigonometri',
        'Toplam – Çarpım Sembolleri',
        'Binom Açılımı',
        'Permütasyon – Kombinasyon',
        'Olasılık',
        'Limit',
        'Süreklilik',
        'Türev',
        'Türev Uygulamaları',
        'İntegral',
        'İntegral Uygulamaları',
        'Analitik Geometri',
        'Çember ve Daire',
        'Katı Cisimler',
        'Uzay Geometri'
      ]
    },
    {
      id: 'ayt-fizik', name: 'AYT Fizik', short: 'FİZ2', group: 'ayt', q: 14, color: '#FF9A62',
      topics: [
        'Vektörler',
        'Kuvvet ve Denge',
        'Moment ve Denge',
        'Newton’un Hareket Yasaları',
        'İş, Güç ve Enerji',
        'İtme ve Momentum',
        'Düzgün Çembersel Hareket',
        'Basit Harmonik Hareket',
        'Çekim Yasası ve Kepler',
        'Elektrostatik',
        'Elektrik Alan ve Potansiyel',
        'Manyetizma ve İndüksiyon',
        'Alternatif Akım',
        'Dalgalar ve Doppler',
        'Işık ve Optik',
        'Atom ve Modern Fizik'
      ]
    },
    {
      id: 'ayt-kimya', name: 'AYT Kimya', short: 'KİM2', group: 'ayt', q: 13, color: '#3FD6B0',
      topics: [
        'Modern Atom Teorisi',
        'Periyodik Özellikler',
        'Gazlar',
        'Sıvı Çözeltiler ve Çözünürlük',
        'Kimyasal Tepkimelerde Enerji',
        'Kimyasal Tepkimelerde Hız',
        'Kimyasal Denge',
        'Asit – Baz Dengesi',
        'Çözünürlük Çarpımı',
        'Elektrokimya',
        'Organik Kimya: Hidrokarbonlar',
        'Organik Kimya: Fonksiyonel Gruplar',
        'Kimyasal Hesaplamalar'
      ]
    },
    {
      id: 'ayt-biyoloji', name: 'AYT Biyoloji', short: 'BİY2', group: 'ayt', q: 13, color: '#A3E635',
      topics: [
        'Sinir Sistemi',
        'Endokrin Sistem',
        'Duyu Organları',
        'Destek ve Hareket Sistemi',
        'Sindirim Sistemi',
        'Dolaşım Sistemi',
        'Solunum Sistemi',
        'Üriner Sistem',
        'Üreme Sistemi ve Gelişim',
        'Bitkisel Fizyoloji',
        'Fotosentez ve Kemosentez',
        'Hücresel Solunum',
        'Genetik ve Kalıtım',
        'Ekosistem Ekolojisi',
        'Komünite ve Popülasyon'
      ]
    },
    {
      id: 'ayt-edebiyat', name: 'AYT Edebiyat', short: 'EDE', group: 'ayt', q: 24, color: '#C084FC',
      topics: [
        'Türk Edebiyatının Dönemleri',
        'İslamiyet Öncesi Türk Edebiyatı',
        'Halk Edebiyatı',
        'Divan Edebiyatı',
        'Türkçe Şiir Bilgisi',
        'Edebi Sanatlar',
        'Tanzimat Edebiyatı',
        'Servet-i Fünûn',
        'Fecr-i Âtî',
        'Millî Edebiyat',
        'Cumhuriyet Dönemi Şiir',
        'Cumhuriyet Dönemi Roman',
        'Cumhuriyet Dönemi Hikâye',
        'Cumhuriyet Dönemi Tiyatro',
        'Dünya Edebiyatı',
        'Edebi Akımlar',
        'Metin Türleri',
        'Eser – Yazar Eşleştirmeleri'
      ]
    },
    {
      id: 'ayt-tarih1', name: 'AYT Tarih-1', short: 'T1', group: 'ayt', q: 10, color: '#F4B860',
      topics: [
        'Osmanlı: Büyüme ve Güçlenme',
        'Osmanlı’da Değişim ve Diplomasi',
        'Osmanlı Dağılma Dönemi',
        'Türk İnkılabı',
        'Atatürk İlkeleri',
        '20. Yüzyıl Başlarında Dünya',
        'II. Dünya Savaşı',
        'Soğuk Savaş ve Sonrası'
      ]
    },
    {
      id: 'ayt-cografya1', name: 'AYT Coğrafya-1', short: 'C1', group: 'ayt', q: 6, color: '#34D9A0',
      topics: [
        'Ekosistem',
        'Nüfus Politikaları',
        'Göç ve Ekonomi',
        'Türkiye’de Tarım ve Hayvancılık',
        'Sanayi ve Ticaret',
        'Turizm ve Ulaşım'
      ]
    },
    {
      id: 'ayt-tarih2', name: 'AYT Tarih-2', short: 'T2', group: 'ayt', q: 11, color: '#E8A34A',
      topics: [
        'İlk Türk – İslam Devletleri',
        'Türkiye Tarihi',
        'Osmanlı: Kuruluş ve Yükseliş',
        'Osmanlı Kültür ve Medeniyeti',
        'Osmanlı: Gerileme',
        'Kurtuluş Savaşı',
        'Cumhuriyet Dönemi',
        'Çağdaş Türk ve Dünya Tarihi'
      ]
    },
    {
      id: 'ayt-cografya2', name: 'AYT Coğrafya-2', short: 'C2', group: 'ayt', q: 11, color: '#2FC79A',
      topics: [
        'Doğal Sistemler',
        'İklim Tipleri ve Türkiye’nin İklimi',
        'Yer Şekilleri ve Oluşumları',
        'Nüfus ve Yerleşme',
        'Bölgeler ve Ülkeler',
        'Uluslararası Ekonomik Kuruluşlar'
      ]
    },
    {
      id: 'ayt-felsefe', name: 'AYT Felsefe Grubu', short: 'FG', group: 'ayt', q: 12, color: '#FF7EA8',
      topics: [
        'Felsefenin Konusu',
        'Bilgi Felsefesi',
        'Varlık Felsefesi',
        'Ahlak Felsefesi',
        'Siyaset Felsefesi',
        'Din Felsefesi',
        'Sanat Felsefesi',
        'Psikolojiye Giriş',
        'Psikolojide Öğrenme ve Bellek',
        'Sosyolojiye Giriş',
        'Sosyal Kurumlar',
        'Mantık'
      ]
    },
    {
      id: 'ayt-din', name: 'AYT Din Kültürü', short: 'DK2', group: 'ayt', q: 6, color: '#5BC8FF',
      topics: [
        'İslam Düşüncesinde Yorumlar',
        'Din ve İbadet',
        'Ahlak ve Toplum',
        'Hz. Muhammed ve Gençlik',
        'Vahiy ve Akıl',
        'Din ve Hayat'
      ]
    },
    {
      id: 'ydt', name: 'YDT Yabancı Dil', short: 'YDT', group: 'ydt', q: 80, color: '#FFD166',
      topics: [
        'Grammar: Tenses',
        'Grammar: Modals & Conditionals',
        'Grammar: Passive & Reported Speech',
        'Vocabulary',
        'Phrasal Verbs & Collocations',
        'Cloze Test',
        'Sentence Completion',
        'Reading Comprehension',
        'Translation',
        'Paragraph Questions'
      ]
    }
  ];

  const FIELDS = {
    sayisal: {
      id: 'sayisal', name: 'Sayısal', short: 'SAY',
      desc: 'Tıp, mühendislik ve temel bilimler',
      tests: ['ayt-mat', 'ayt-fizik', 'ayt-kimya', 'ayt-biyoloji'],
      targetDefault: 450
    },
    ea: {
      id: 'ea', name: 'Eşit Ağırlık', short: 'EA',
      desc: 'Hukuk, işletme, psikoloji ve sosyal bilimler',
      tests: ['ayt-mat', 'ayt-edebiyat', 'ayt-tarih1', 'ayt-cografya1'],
      targetDefault: 430
    },
    sozel: {
      id: 'sozel', name: 'Sözel', short: 'SÖZ',
      desc: 'Öğretmenlik, edebiyat ve beşeri bilimler',
      tests: ['ayt-edebiyat', 'ayt-tarih1', 'ayt-cografya1', 'ayt-tarih2', 'ayt-cografya2', 'ayt-felsefe', 'ayt-din'],
      targetDefault: 400
    },
    dil: {
      id: 'dil', name: 'Dil', short: 'DİL',
      desc: 'İngilizce öğretmenliği, tercümanlık ve dil bölümleri',
      tests: ['ydt'],
      targetDefault: 420
    }
  };

  /* TYT test ağırlıkları: Türkçe %33, Sosyal %17, Temel Mat. %33, Fen %17 */
  /* AYT ağırlıkları puan türüne göre toplam %60 içindedir. */
  const SCORE = {
    tyt: [
      { name: 'Türkçe', ids: ['tyt-turkce'], weight: 0.33 },
      { name: 'Sosyal Bilimler', ids: ['tyt-tarih', 'tyt-cografya', 'tyt-felsefe', 'tyt-din'], weight: 0.17 },
      { name: 'Temel Matematik', ids: ['tyt-mat'], weight: 0.33 },
      { name: 'Fen Bilimleri', ids: ['tyt-fizik', 'tyt-kimya', 'tyt-biyoloji'], weight: 0.17 }
    ],
    ayt: {
      sayisal: [
        { ids: ['ayt-mat'], weight: 0.30 },
        { ids: ['ayt-fizik'], weight: 0.10 },
        { ids: ['ayt-kimya'], weight: 0.10 },
        { ids: ['ayt-biyoloji'], weight: 0.10 }
      ],
      ea: [
        { ids: ['ayt-mat'], weight: 0.30 },
        { ids: ['ayt-edebiyat'], weight: 0.18 },
        { ids: ['ayt-tarih1'], weight: 0.07 },
        { ids: ['ayt-cografya1'], weight: 0.05 }
      ],
      sozel: [
        { ids: ['ayt-edebiyat'], weight: 0.18 },
        { ids: ['ayt-tarih1'], weight: 0.07 },
        { ids: ['ayt-cografya1'], weight: 0.05 },
        { ids: ['ayt-tarih2'], weight: 0.08 },
        { ids: ['ayt-cografya2'], weight: 0.08 },
        { ids: ['ayt-felsefe'], weight: 0.09 },
        { ids: ['ayt-din'], weight: 0.05 }
      ],
      dil: [
        { ids: ['ydt'], weight: 0.60 }
      ]
    }
  };

  const QUOTES = [
    'Küçük, tutarlı adımlar; büyük, sessiz sonuçlar üretir.',
    'Bugünün 40 dakikası, yarının 4 saatinden daha değerli olabilir.',
    'Motivasyon kapıyı çalar, disiplin içeri girer.',
    'Netler doğru soruyu değil, doğru alışkanlığı takip eder.',
    'Hız değil tekrar; tekrar değil, anlayarak tekrar kazandırır.',
    'Deneme bir aynadır: sonucu değil, eksiklerini gösterir.',
    'Zorlanmak, öğrenmenin sessiz onayıdır.',
    'Bir konuyu anlatabiliyorsan, gerçekten öğrenmişsindir.',
    'Bugün kaç net yaptığın değil, yarın neyi düzelttiğin önemli.',
    'Sınav bir gün, hazırlık ise karakter inşasıdır.'
  ];

  const BADGES = [
    { id: 'first-task', name: 'İlk Adım', desc: 'İlk plan görevini tamamla', icon: 'flag' },
    { id: 'streak-3', name: '3 Gün Seri', desc: '3 gün üst üste çalış', icon: 'flame' },
    { id: 'streak-7', name: '7 Gün Seri', desc: '7 gün üst üste çalış', icon: 'flame' },
    { id: 'streak-30', name: '30 Gün Seri', desc: '30 gün üst üste çalış', icon: 'crown' },
    { id: 'q-100', name: 'Soru Avcısı', desc: 'Toplam 100 soru çöz', icon: 'target' },
    { id: 'q-1000', name: 'Net Ustası', desc: 'Toplam 1000 soru çöz', icon: 'target' },
    { id: 'test-1', name: 'Ayna', desc: 'İlk denemeni kaydet', icon: 'chart' },
    { id: 'test-10', name: 'Deneme Maratonu', desc: '10 deneme kaydet', icon: 'chart' },
    { id: 'time-10', name: '10 Saat', desc: 'Toplam 10 saat çalış', icon: 'clock' },
    { id: 'time-50', name: '50 Saat', desc: 'Toplam 50 saat çalış', icon: 'clock' },
    { id: 'task-20', name: 'Düzenli', desc: '20 plan görevi tamamla', icon: 'check' },
    { id: 'goal-close', name: 'Hedefe Kilitli', desc: 'Hedef puana 30 puan kal', icon: 'compass' }
  ];

  const API_PRESETS = {
    gemini: {
      label: 'Google Gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      model: 'gemini-2.5-flash',
      needsKey: true,
      hint: 'Ücretsiz anahtar: aistudio.google.com/apikey'
    },
    openai: {
      label: 'OpenAI / uyumlu',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      needsKey: true,
      hint: 'OpenRouter gibi uyumlu servislerde base URL ve modeli değiştir.'
    },
    ollama: {
      label: 'Ollama (yerel)',
      baseUrl: 'http://localhost:11434/v1',
      model: 'llama3.1',
      needsKey: false,
      hint: 'Bilgisayarında Ollama çalışıyorsa tamamen ücretsiz ve özel.'
    }
  };

  window.NP_DATA = { SUBJECTS, FIELDS, SCORE, QUOTES, BADGES, API_PRESETS };
})();
