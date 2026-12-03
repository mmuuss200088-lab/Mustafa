# Project memory

## Product intent & audience

- Arabic-first Quran reader mobile app (Expo React Native) for Muslim users reading the Mushaf digitally.
- Core flows: read any of the 604 Quran pages (alquran.cloud API), bookmark ayahs by tapping, resume reading exactly where left off.
- Bottom tab navigation: القارئ (Reader), المحفوظات (Bookmarks), الإعدادات (Settings).

## Brand personality & voice

- Reverent, calm, clean; fully Arabic UI (RTL), Arabic-Indic numerals for page numbers.

## Visual design & UX direction

- Green header theme; Uthmani script rendered in Amiri font, RTL layout.
- Light/dark mode with toggle (reader header + Settings screen).
- Font size adjustable 18–42 via +/- controls; Settings includes live Basmala size preview.
- Reader: prev/next page arrows, header shows Surah name, Juz, page number; header shows "المصحف الشريف" when a page spans multiple Surahs.
- Surah-name divider heading rendered when a page spans multiple Surahs.
- Tapping an ayah highlights it, saves bookmark instantly, bookmark icon marks saved ayahs.
- Bookmarks screen: list with Surah name, ayah number, text preview, page number; tap jumps reader to that page (via URL params).

## Decisions, constraints & rationale

- Data source: alquran.cloud API, endpoint pattern `…/page/{n}/quran-uthmani` for pages 1–604; response works on web and mobile (CORS not an issue).
- API response shape: flat ayah list, each ayah embeds its own `surah` object — no `data.surahs` array. A Mushaf page may span multiple Surahs, so ayahs are grouped by surah client-side.
- Stray invisible characters at the start of some ayah texts are stripped before rendering.
- Persistence: AsyncStorage for bookmarks, last-read page, theme, font size.
- Jump-to-page implemented via reader URL params instead of deeper state wiring.
- Direct imports used in reader (replaced dynamic imports) for clarity/type-safety.

## Open questions & assumptions

- Offline caching of pages not yet implemented/confirmed.
- Exact bookmark data shape (multiple bookmarks per page? deletion flow?) not yet specified.
- No search, audio, or tafsir features requested so far.
- Amiri font loading strategy on Android/iOS assumed working; not user-verified.
- Accessibility/responsive behavior not yet specified.