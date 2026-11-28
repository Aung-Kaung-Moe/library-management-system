package com.aurelia.library.service;

import com.aurelia.library.dto.BookDto;
import com.aurelia.library.entity.Book;
import com.aurelia.library.exception.ApiException;
import com.aurelia.library.repository.BookRepository;
import com.aurelia.library.repository.BorrowRecordRepository;
import com.aurelia.library.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final ReviewRepository reviewRepository;
    private final BorrowRecordRepository borrowRecordRepository;

    public BookService(
            BookRepository bookRepository,
            ReviewRepository reviewRepository,
            BorrowRecordRepository borrowRecordRepository
    ) {
        this.bookRepository = bookRepository;
        this.reviewRepository = reviewRepository;
        this.borrowRecordRepository = borrowRecordRepository;
    }

    public BookDto.ListResponse getBooks(String search, String genre, String sort) {
        String cleanSearch = search != null ? search.trim() : "";
        String cleanGenre = genre != null ? genre.trim() : "";
        String cleanSort = sort != null ? sort.trim().toLowerCase() : "newest";

        Map<Long, double[]> ratingMap = buildRatingMap();
        Map<Long, Long> borrowMap = buildBorrowCountMap();

        List<BookDto> books = new ArrayList<>(
                bookRepository.searchBooks(cleanSearch, cleanGenre).stream()
                        .map(b -> toDto(b, ratingMap, borrowMap))
                        .toList()
        );

        switch (cleanSort) {
            case "highest_rated" -> books.sort(
                    Comparator.comparingDouble(BookDto::averageRating).reversed()
                            .thenComparing(Comparator.comparingLong(BookDto::reviewCount).reversed())
            );
            case "most_borrowed" -> books.sort(
                    Comparator.comparingLong(BookDto::borrowCount).reversed()
                            .thenComparing(Comparator.comparingDouble(BookDto::averageRating).reversed())
            );
            case "title" -> books.sort(Comparator.comparing(BookDto::title, String.CASE_INSENSITIVE_ORDER));
            default -> {
                // newest (already ordered by createdAt DESC)
            }
        }

        List<String> genres = bookRepository.findDistinctGenres();
        return new BookDto.ListResponse(books, genres);
    }

    public BookDto getBookById(Long id) {
        if (id == null || id <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid book ID");
        }
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found"));

        double avg = 0.0;
        long count = 0L;
        List<Object[]> stats = reviewRepository.getRatingStatsForBook(id);
        if (!stats.isEmpty() && stats.get(0)[0] != null) {
            avg = ((Number) stats.get(0)[0]).doubleValue();
            count = ((Number) stats.get(0)[1]).longValue();
        }
        long borrows = borrowRecordRepository.countByBookId(id);
        return BookDto.from(book, avg, count, borrows);
    }

    public List<BookDto> getSimilarBooks(Long id) {
        Book target = bookRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found"));

        Map<Long, double[]> ratingMap = buildRatingMap();
        Map<Long, Long> borrowMap = buildBorrowCountMap();

        LinkedHashMap<Long, Book> selected = new LinkedHashMap<>();
        for (Book b : bookRepository.findTop4ByGenreAndIdNotOrderByAvailableCopiesDescCreatedAtDesc(target.getGenre(), id)) {
            selected.put(b.getId(), b);
        }
        if (selected.size() < 4) {
            for (Book b : bookRepository.findTop4ByIdNotOrderByAvailableCopiesDescCreatedAtDesc(id)) {
                if (selected.size() >= 4) break;
                selected.putIfAbsent(b.getId(), b);
            }
        }

        return selected.values().stream()
                .map(b -> toDto(b, ratingMap, borrowMap))
                .toList();
    }

    private BookDto toDto(Book b, Map<Long, double[]> ratingMap, Map<Long, Long> borrowMap) {
        double[] stats = ratingMap.getOrDefault(b.getId(), new double[]{0.0, 0.0});
        long borrows = borrowMap.getOrDefault(b.getId(), 0L);
        return BookDto.from(b, stats[0], (long) stats[1], borrows);
    }

    private Map<Long, double[]> buildRatingMap() {
        Map<Long, double[]> map = new HashMap<>();
        for (Object[] row : reviewRepository.getRatingStatsByBook()) {
            Long bookId = ((Number) row[0]).longValue();
            double avg = row[1] != null ? ((Number) row[1]).doubleValue() : 0.0;
            double count = row[2] != null ? ((Number) row[2]).doubleValue() : 0.0;
            map.put(bookId, new double[]{avg, count});
        }
        return map;
    }

    private Map<Long, Long> buildBorrowCountMap() {
        Map<Long, Long> map = new HashMap<>();
        for (Object[] row : borrowRecordRepository.getBorrowCountsByBook()) {
            Long bookId = ((Number) row[0]).longValue();
            Long count = row[1] != null ? ((Number) row[1]).longValue() : 0L;
            map.put(bookId, count);
        }
        return map;
    }
}
