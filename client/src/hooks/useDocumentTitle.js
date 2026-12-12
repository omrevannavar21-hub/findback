import { useLayoutEffect } from 'react';

export function useDocumentTitle(title) {
  useLayoutEffect(() => {
    if (title) {
      document.title = `${title} | FindBack`;
    } else {
      document.title = 'FindBack';
    }
  }, [title]);
}
