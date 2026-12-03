import surahIndex from './surah-index.json';
import juzIndexRaw from './juz-index.json';

export interface SurahIndexEntry {
  n: number;
  name: string;
  en: string;
  type: string;
  count: number;
  firstPage: number;
}

export interface JuzIndexEntry {
  n: number;
  firstPage: number;
  firstSurah: number;
  firstAyah: number;
}

export const SURAHS: SurahIndexEntry[] = surahIndex;
export const JUZS: JuzIndexEntry[] = juzIndexRaw;

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  surahName: string;
  surahNumber: number;
  juz: number;
}

export interface SurahSection {
  surahNumber: number;
  surahName: string;
  revelationType: string;
  ayahCount: number;
  ayahs: Ayah[];
}

export interface PageData {
  number: number;
  sections: SurahSection[];
  juz: number;
}

export interface Bookmark {
  page: number;
  ayahNumberInSurah: number;
  surahName: string;
  text: string;
  savedAt: number;
}

const BASE_URL = 'https://api.alquran.cloud/v1';
const QURAN_EDITION = 'quran-uthmani';

const revelationToArabic = (t: string) =>
  t === 'Meccan' ? 'مكية' : t === 'Medinan' ? 'مدنية' : t;

export async function fetchPage(page: number): Promise<PageData> {
  const res = await fetch(`${BASE_URL}/page/${page}/${QURAN_EDITION}`);
  if (!res.ok) {
    throw new Error('تعذر تحميل الصفحة. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
  }
  const json = await res.json();
  if (json.code !== 200 || !json.data || !Array.isArray(json.data.ayahs)) {
    throw new Error('تعذر تحميل الصفحة. حاول مرة أخرى.');
  }

  const sections: SurahSection[] = [];
  let juz = 1;

  for (const a of json.data.ayahs) {
    juz = a.juz ?? juz;
    const text = (a.text ?? '').replace(/\uFEFF/g, '').trim();
    if (!text) continue;

    const surahNumber: number = a.surah?.number ?? 0;
    const surahName: string = a.surah?.name ?? '';

    let section = sections.find((s) => s.surahNumber === surahNumber);
    if (!section) {
      const meta = SURAHS.find((s) => s.n === surahNumber);
      section = {
        surahNumber,
        surahName,
        revelationType: revelationToArabic(meta?.type ?? ''),
        ayahCount: meta?.count ?? 0,
        ayahs: [],
      };
      sections.push(section);
    }
    section.ayahs.push({
      number: a.number,
      numberInSurah: a.numberInSurah,
      text,
      surahName,
      surahNumber,
      juz: a.juz ?? 1,
    });
  }

  if (sections.length === 0) {
    throw new Error('لا توجد بيانات لهذه الصفحة.');
  }

  return { number: json.data.number ?? page, sections, juz };
}

export async function fetchSurahList(): Promise<SurahIndexEntry[]> {
  return SURAHS;
}

const BOOKMARKS_KEY = 'quran-reader:bookmarks';
const LAST_PAGE_KEY = 'quran-reader:last-page';
const THEME_KEY = 'quran-reader:dark';
const FONT_KEY = 'quran-reader:font-size';

export { BOOKMARKS_KEY, LAST_PAGE_KEY, THEME_KEY, FONT_KEY };
