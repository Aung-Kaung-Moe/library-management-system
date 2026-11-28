package com.aurelia.library.dto;

import com.aurelia.library.entity.Book;

import java.time.Instant;
import java.util.List;

public record BookDto(
        Long id,
        String title,
        String author,
        String genre,
        String description,
        String coverImage,
        int totalCopies,
        int availableCopies,
        double averageRating,
        long reviewCount,
        long borrowCount,
        Instant createdAt,
        Instant updatedAt
) {
    public static BookDto from(Book b) {
        return from(b, 0.0, 0L, 0L);
    }

    public static BookDto from(Book b, double averageRating, long reviewCount, long borrowCount) {
        double rounded = Math.round(averageRating * 10.0) / 10.0;
        return new BookDto(
                b.getId(),
                b.getTitle(),
                b.getAuthor(),
                b.getGenre(),
                b.getDescription(),
                b.getCoverImage(),
                b.getTotalCopies(),
                b.getAvailableCopies(),
                rounded,
                reviewCount,
                borrowCount,
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }

    public record ListResponse(List<BookDto> books, List<String> genres) {}
}
