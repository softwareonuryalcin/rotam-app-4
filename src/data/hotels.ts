// UYDURMA ÖRNEK VERİ: gerçek işletmeler değildir. Arayüzde de "örnek" olarak etiketlenir.
export interface Hotel {
  name: string
  district: string
  text: string
}

export const hotels: Record<number, Hotel[]> = {
  6: [
    { name: 'Otel Üç Tiftik', district: 'Altındağ', text: 'Kaleye yürüme mesafesinde, küçük ve sessiz.' },
    { name: 'Bozkır Feneri Konağı', district: 'Beypazarı', text: 'Cumbalı konakta kahvaltı dahil odalar.' },
    { name: 'Yedi Gar Oteli', district: 'Çankaya', text: 'Merkezde, erken yola çıkanlar için pratik.' },
  ],
  34: [
    { name: 'Martı Saati Oteli', district: 'Beyoğlu', text: 'Çatı katında kahvaltı, dar sokağa bakan odalar.' },
    { name: 'Otel Lodos Yirmi Üç', district: 'Fatih', text: 'Tarihi yarımadayı yürüyerek gezmek için.' },
    { name: 'İkinci Vapur Konukevi', district: 'Üsküdar', text: 'İskeleye yakın, sade ve aydınlık.' },
  ],
  35: [
    { name: 'Otel İmbat Çekmecesi', district: 'Konak', text: 'Kemeraltı’na yakın, yüksek tavanlı odalar.' },
    { name: 'Sakız Gölgesi Evi', district: 'Çeşme', text: 'Avlulu taş ev, az sayıda oda.' },
    { name: 'Yelkovan Kuşu Pansiyon', district: 'Foça', text: 'Limana inen sokakta aile pansiyonu.' },
  ],
}
