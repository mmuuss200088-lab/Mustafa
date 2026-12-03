export interface Reciter {
  id: string;
  nameAr: string;
  nameEn: string;
}

export const RECITERS: Reciter[] = [
  { id: 'ar.alafasy', nameAr: 'مشاري راشد العفاسي', nameEn: 'Mishary Rashid Alafasy' },
  { id: 'ar.abdulbasitmurattal', nameAr: 'عبد الباسط عبد الصمد', nameEn: 'Abdul Basit Abdus Samad' },
  { id: 'ar.husary', nameAr: 'محمود خليل الحصري', nameEn: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.mahermuaiqly', nameAr: 'ماهر المعيقلي', nameEn: 'Maher Al Muaiqly' },
  { id: 'ar.saoodshuraym', nameAr: 'سعود الشريم', nameEn: 'Saud Al-Shuraim' },
];

// Global ayah number (1–6236) served per-reciter on the islamic.network CDN.
export const ayahAudioUrl = (reciterId: string, globalAyahNumber: number) =>
  `https://cdn.islamic.network/quran/audio/128/${reciterId}/${globalAyahNumber}.mp3`;

export const SURAH_AUDIO_BASE = 'https://everyayah.com/data';

export { RECITERS as default };
