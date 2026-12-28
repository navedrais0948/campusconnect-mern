import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} — CampusConnect`
      : 'CampusConnect — College Events & Community Hub';
  }, [title]);
}
