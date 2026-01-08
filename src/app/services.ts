import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, catchError, switchMap } from 'rxjs/operators';
import { of, forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Services {
  // Multiple queries to get more diverse books
  private apiUrls = [
    'https://www.googleapis.com/books/v1/volumes?q=subject:fiction&maxResults=40&orderBy=newest',
    'https://www.googleapis.com/books/v1/volumes?q=subject:science&maxResults=40&orderBy=newest',
    'https://www.googleapis.com/books/v1/volumes?q=subject:history&maxResults=40&orderBy=newest',
    'https://www.googleapis.com/books/v1/volumes?q=subject:biography&maxResults=40&orderBy=newest',
    'https://www.googleapis.com/books/v1/volumes?q=subject:mystery&maxResults=40&orderBy=newest'
  ];

  constructor(private http: HttpClient) {}

  getBooks() {
    // Fetch from multiple queries to get more books
    const requests = this.apiUrls.map(url => 
      this.http.get<any>(url).pipe(
        catchError(() => of({ items: [] }))
      )
    );

    return forkJoin(requests).pipe(
      map((responses: any[]) => {
        // Combine all results and remove duplicates
        const allItems: any[] = [];
        const seenIds = new Set<string>();
        
        responses.forEach(res => {
          if (res.items) {
            res.items.forEach((item: any) => {
              if (item.id && !seenIds.has(item.id)) {
                seenIds.add(item.id);
                allItems.push(item);
              }
            });
          }
        });

        // Shuffle and take up to 50 books
        const shuffled = allItems.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 50).map((item: any, index: number) => {
          const book = item.volumeInfo;
          const price = Math.floor(Math.random() * 30) + 10;
          
          return {
            id: item.id || `book-${index}`,
            title: book.title || 'Untitled',
            description: book.description 
              ? (book.description.length > 200 
                  ? book.description.substring(0, 200) + '...' 
                  : book.description)
              : 'Discover this captivating book that will take you on an unforgettable journey through its pages.',
            fullDescription: book.description || 'No description available.',
            image: book.imageLinks?.large 
              ? book.imageLinks.large.replace('http://', 'https://')
              : book.imageLinks?.thumbnail 
              ? book.imageLinks.thumbnail.replace('http://', 'https://').replace('zoom=1', 'zoom=2')
              : book.imageLinks?.smallThumbnail
              ? book.imageLinks.smallThumbnail.replace('http://', 'https://')
              : 'https://via.placeholder.com/300x400?text=No+Cover',
            price: price,
            author: book.authors?.[0] || 'Unknown Author',
            authors: book.authors || [],
            publisher: book.publisher || 'Not specified',
            publishedDate: book.publishedDate || 'Not available',
            pageCount: book.pageCount || 'N/A',
            categories: book.categories || [],
            averageRating: book.averageRating || null,
            ratingsCount: book.ratingsCount || 0,
            maturityRating: book.maturityRating || 'NOT_MATURE',
            printType: book.printType || 'BOOK',
            mainCategory: book.mainCategory || null
          };
        });
      }),
      catchError(() => {
        // Enhanced fallback to OpenLibrary with more details
        const fallbackUrl = 'https://openlibrary.org/search.json?q=*&limit=50&fields=key,title,author_name,first_publish_year,cover_i,subject,isbn,number_of_pages_median,publisher,language,first_sentence';
        return this.http.get<any>(fallbackUrl).pipe(
          map(res => {
            const books = res.docs || [];
            return books.slice(0, 50).map((book: any, index: number) => {
              const description = book.first_sentence?.[0] 
                ? (Array.isArray(book.first_sentence) 
                    ? book.first_sentence[0] 
                    : book.first_sentence)
                : null;
              
              return {
                id: book.key || `ol-${index}`,
                title: book.title || 'Untitled',
                description: description
                  ? (description.length > 200 
                      ? description.substring(0, 200) + '...' 
                      : description)
                  : 'Discover this captivating book that will take you on an unforgettable journey through its pages.',
                fullDescription: description || 'No description available.',
                image: book.cover_i
                  ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
                  : 'https://via.placeholder.com/300x400?text=No+Cover',
                price: Math.floor(Math.random() * 30) + 10,
                author: book.author_name?.[0] || 'Unknown Author',
                authors: book.author_name || [],
                publisher: book.publisher?.[0] || 'Not specified',
                publishedDate: book.first_publish_year?.toString() || 'Not available',
                pageCount: book.number_of_pages_median || 'N/A',
                categories: book.subject || [],
                averageRating: null,
                ratingsCount: 0,
                isbn: book.isbn?.[0] || 'N/A',
                language: book.language?.[0] || 'Not specified'
              };
            });
          })
        );
      })
    );
  }

  getBookById(bookId: string) {
    // Try Google Books first
    if (!bookId.startsWith('ol-') && !bookId.startsWith('/')) {
      const apiUrl = `https://www.googleapis.com/books/v1/volumes/${bookId}`;
      return this.http.get<any>(apiUrl).pipe(
        map(item => {
          const book = item.volumeInfo;
          const price = Math.floor(Math.random() * 30) + 10;
          
          return {
            id: item.id,
            title: book.title || 'Untitled',
            subtitle: book.subtitle || null,
            description: book.description || 'No description available.',
            fullDescription: book.description || 'No description available.',
            image: book.imageLinks?.large 
              ? book.imageLinks.large.replace('http://', 'https://')
              : book.imageLinks?.extraLarge
              ? book.imageLinks.extraLarge.replace('http://', 'https://')
              : book.imageLinks?.thumbnail 
              ? book.imageLinks.thumbnail.replace('http://', 'https://').replace('zoom=1', 'zoom=3')
              : book.imageLinks?.smallThumbnail
              ? book.imageLinks.smallThumbnail.replace('http://', 'https://')
              : 'https://via.placeholder.com/500x700?text=No+Cover',
            price: price,
            author: book.authors?.[0] || 'Unknown Author',
            authors: book.authors || [],
            publisher: book.publisher || 'Not specified',
            publishedDate: book.publishedDate || 'Not available',
            pageCount: book.pageCount || 'N/A',
            categories: book.categories || [],
            language: book.language || 'Not specified',
            isbn: book.industryIdentifiers?.[0]?.identifier || 'N/A',
            isbn13: book.industryIdentifiers?.find((id: any) => id.type === 'ISBN_13')?.identifier || null,
            isbn10: book.industryIdentifiers?.find((id: any) => id.type === 'ISBN_10')?.identifier || null,
            averageRating: book.averageRating || null,
            ratingsCount: book.ratingsCount || 0,
            previewLink: book.previewLink || null,
            infoLink: book.infoLink || null,
            canonicalVolumeLink: book.canonicalVolumeLink || null,
            maturityRating: book.maturityRating || 'NOT_MATURE',
            printType: book.printType || 'BOOK',
            mainCategory: book.mainCategory || null,
            dimensions: book.dimensions || null,
            readingModes: book.readingModes || null
          };
        }),
        catchError(() => {
          // Fallback to OpenLibrary if Google Books fails
          return this.getOpenLibraryBook(bookId);
        })
      );
    } else {
      // OpenLibrary book ID
      return this.getOpenLibraryBook(bookId);
    }
  }

  private getOpenLibraryBook(bookId: string) {
    // Clean the book ID
    const cleanId = bookId.replace('ol-', '').replace(/^\/works\//, '').replace(/^\/books\//, '');
    const workId = cleanId.startsWith('OL') ? cleanId : `OL${cleanId}`;
    const apiUrl = `https://openlibrary.org/works/${workId}.json`;
    
    return this.http.get<any>(apiUrl).pipe(
      switchMap(work => {
        // Get edition details
        const editionKey = work.first_publish_date ? work.key : (work.covers?.[0] ? work.key : null);
        if (editionKey && work.covers && work.covers.length > 0) {
          const coverId = work.covers[0];
          return this.http.get<any>(`https://openlibrary.org${editionKey}/editions.json`).pipe(
            map(editions => {
              const edition = editions.entries?.[0] || {};
              return this.mapOpenLibraryBook(work, edition, coverId);
            }),
            catchError(() => of(this.mapOpenLibraryBook(work, {}, work.covers?.[0])))
          );
        }
        return of(this.mapOpenLibraryBook(work, {}, work.covers?.[0]));
      }),
      catchError(() => of(null))
    );
  }

  private mapOpenLibraryBook(work: any, edition: any, coverId?: number) {
    const price = Math.floor(Math.random() * 30) + 10;
    const description = work.description 
      ? (typeof work.description === 'string' 
          ? work.description 
          : work.description.value || '')
      : edition.description || 'No description available.';

    return {
      id: work.key || edition.key || 'unknown',
      title: work.title || edition.title || 'Untitled',
      subtitle: edition.subtitle || null,
      description: description.length > 200 ? description.substring(0, 200) + '...' : description,
      fullDescription: description,
      image: coverId 
        ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
        : 'https://via.placeholder.com/500x700?text=No+Cover',
      price: price,
      author: work.authors?.[0]?.author?.key 
        ? `Author ${work.authors[0].author.key.split('/').pop()}`
        : edition.authors?.[0]?.name || 'Unknown Author',
      authors: work.authors?.map((a: any) => a.author?.name || 'Unknown') || [],
      publisher: edition.publishers?.[0] || edition.publisher || 'Not specified',
      publishedDate: edition.publish_date || work.first_publish_date?.toString() || 'Not available',
      pageCount: edition.number_of_pages || work.number_of_pages || 'N/A',
      categories: work.subjects?.map((s: any) => typeof s === 'string' ? s : s.name) || edition.subjects || [],
      language: edition.languages?.[0]?.key?.replace('/languages/', '') || 'Not specified',
      isbn: edition.isbn_13?.[0] || edition.isbn_10?.[0] || 'N/A',
      isbn13: edition.isbn_13?.[0] || null,
      isbn10: edition.isbn_10?.[0] || null,
      averageRating: null,
      ratingsCount: 0,
      previewLink: null,
      infoLink: `https://openlibrary.org${work.key || edition.key}`,
      canonicalVolumeLink: null,
      maturityRating: 'NOT_MATURE',
      printType: 'BOOK',
      mainCategory: work.subjects?.[0] || null
    };
  }
}
