package com.aurelia.library.repository;

import com.aurelia.library.entity.BorrowRecord;
import com.aurelia.library.entity.BorrowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {

    List<BorrowRecord> findByUserIdOrderByBorrowDateDesc(Long userId);

    boolean existsByUserIdAndBookIdAndStatus(Long userId, Long bookId, BorrowStatus status);

    boolean existsByUserIdAndBookIdAndStatusIn(Long userId, Long bookId, List<BorrowStatus> statuses);

    @Query("SELECT br FROM BorrowRecord br JOIN FETCH br.user JOIN FETCH br.book WHERE br.id = :id")
    Optional<BorrowRecord> findByIdWithUserAndBook(@Param("id") Long id);

    @Query("SELECT br FROM BorrowRecord br JOIN FETCH br.user JOIN FETCH br.book WHERE UPPER(br.pickupCode) = UPPER(:pickupCode)")
    Optional<BorrowRecord> findByPickupCodeWithUserAndBook(@Param("pickupCode") String pickupCode);

    boolean existsByPickupCode(String pickupCode);

    boolean existsByBookIdAndStatusIn(Long bookId, List<BorrowStatus> statuses);

    @Query("SELECT br FROM BorrowRecord br JOIN FETCH br.user JOIN FETCH br.book ORDER BY br.borrowDate DESC")
    List<BorrowRecord> findAllWithUserAndBookOrderByBorrowDateDesc();

    boolean existsByBookIdAndStatus(Long bookId, BorrowStatus status);

    @Query("SELECT br.book.id, COUNT(br) FROM BorrowRecord br GROUP BY br.book.id")
    List<Object[]> getBorrowCountsByBook();

    long countByBookId(Long bookId);

    void deleteByBookId(Long bookId);
}
