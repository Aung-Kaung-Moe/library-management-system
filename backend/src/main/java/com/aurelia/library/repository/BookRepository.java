package com.aurelia.library.repository;

import com.aurelia.library.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {

    @Query("""
        SELECT b FROM Book b
        WHERE (:genre IS NULL OR :genre = '' OR b.genre = :genre)
          AND (:search IS NULL OR :search = '' OR
               LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(b.author) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(b.description) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY b.createdAt DESC
    """)
    List<Book> searchBooks(@Param("search") String search, @Param("genre") String genre);

    @Query("SELECT DISTINCT b.genre FROM Book b ORDER BY b.genre ASC")
    List<String> findDistinctGenres();

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Book b SET b.availableCopies = b.availableCopies - 1 WHERE b.id = :bookId AND b.availableCopies > 0")
    int decrementAvailableCopies(@Param("bookId") Long bookId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Book b SET b.availableCopies = b.availableCopies + 1 WHERE b.id = :bookId")
    int incrementAvailableCopies(@Param("bookId") Long bookId);

    List<Book> findTop4ByGenreAndIdNotOrderByAvailableCopiesDescCreatedAtDesc(String genre, Long excludeId);

    List<Book> findTop4ByIdNotOrderByAvailableCopiesDescCreatedAtDesc(Long excludeId);
}
