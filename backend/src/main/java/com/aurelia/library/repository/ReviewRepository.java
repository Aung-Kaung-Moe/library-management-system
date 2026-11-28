package com.aurelia.library.repository;

import com.aurelia.library.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("SELECT r FROM Review r JOIN FETCH r.user WHERE r.book.id = :bookId ORDER BY r.updatedAt DESC")
    List<Review> findByBookIdWithUser(@Param("bookId") Long bookId);

    Optional<Review> findByUserIdAndBookId(Long userId, Long bookId);

    @Query("SELECT r.book.id, AVG(r.rating), COUNT(r) FROM Review r GROUP BY r.book.id")
    List<Object[]> getRatingStatsByBook();

    @Query("SELECT AVG(r.rating), COUNT(r) FROM Review r WHERE r.book.id = :bookId")
    List<Object[]> getRatingStatsForBook(@Param("bookId") Long bookId);

    void deleteByBookId(Long bookId);
}
