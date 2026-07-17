// The shared domain model. Both the React and Angular apps use this exact shape,
// served by the same mock API — so every difference you see between the two
// codebases is a framework difference, never a data difference.
export interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  genre: string;
  rating: number; // 1..5
  favorite: boolean;
}

export type BookDraft = Omit<Book, 'id'>;

export interface BookStats {
  total: number;
  favorites: number;
  averageRating: number;
  byGenre: Record<string, number>;
}

export function computeStats(books: Book[]): BookStats {
  const byGenre: Record<string, number> = {};
  for (const b of books) byGenre[b.genre] = (byGenre[b.genre] ?? 0) + 1;
  return {
    total: books.length,
    favorites: books.filter((b) => b.favorite).length,
    averageRating: books.length
      ? Math.round((books.reduce((s, b) => s + b.rating, 0) / books.length) * 10) / 10
      : 0,
    byGenre,
  };
}
