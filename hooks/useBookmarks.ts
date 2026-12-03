import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bookmark, BOOKMARKS_KEY } from '@/lib/quran';

const BOOKMARK_LIMIT = 50;

interface BookmarksContextValue {
  bookmarks: Bookmark[];
  toggleBookmark: (b: Bookmark) => Promise<void>;
  isBookmarked: (b: Bookmark) => boolean;
  removeBookmark: (b: Bookmark) => Promise<void>;
}

export const BookmarksContext = createContext<BookmarksContextValue>({
  bookmarks: [],
  toggleBookmark: async () => {},
  isBookmarked: () => false,
  removeBookmark: async () => {},
});

export function useBookmarksState(): BookmarksContextValue {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(BOOKMARKS_KEY)
      .then((v) => {
        if (v) setBookmarks(JSON.parse(v));
      })
      .catch(() => {});
  }, []);

  const persist = (list: Bookmark[]) => {
    setBookmarks(list);
    AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list)).catch(() => {});
  };

  const isBookmarked = (b: Bookmark) =>
    bookmarks.some(
      (x) =>
        x.page === b.page && x.ayahNumberInSurah === b.ayahNumberInSurah
    );

  const removeBookmark = async (b: Bookmark) => {
    persist(
      bookmarks.filter(
        (x) =>
          !(
            x.page === b.page &&
            x.ayahNumberInSurah === b.ayahNumberInSurah &&
            x.text === b.text
          )
      )
    );
  };

  const toggleBookmark = async (b: Bookmark) => {
    const exists = bookmarks.some(
      (x) =>
        x.page === b.page &&
        x.ayahNumberInSurah === b.ayahNumberInSurah &&
        x.text === b.text
    );
    if (exists) {
      removeBookmark(b);
    } else {
      const list = [b, ...bookmarks].slice(0, BOOKMARK_LIMIT);
      persist(list);
    }
  };

  return { bookmarks, toggleBookmark, isBookmarked, removeBookmark };
}

export function useBookmarks(): BookmarksContextValue {
  return useContext(BookmarksContext);
}
