package com.aurelia.library.dto;

import com.aurelia.library.entity.BorrowRecord;
import com.aurelia.library.entity.BorrowStatus;

import java.time.Instant;

public record AdminBorrowDto(
        Long id,
        String pickupCode,
        Long userId,
        String userName,
        String userEmail,
        String memberId,
        Long bookId,
        String bookTitle,
        String bookAuthor,
        Instant borrowDate,
        Instant pickupDate,
        Instant dueDate,
        Instant returnDate,
        BorrowStatus status,
        int extendedCount,
        int overdueDaysLive,
        int fineAmountLive,
        boolean finePaid
) {
    public static AdminBorrowDto from(BorrowRecord r, int overdueDaysLive, int fineAmountLive) {
        return new AdminBorrowDto(
                r.getId(),
                r.getPickupCode(),
                r.getUser().getId(),
                r.getUser().getName(),
                r.getUser().getEmail(),
                r.getUser().getMemberId(),
                r.getBook().getId(),
                r.getBook().getTitle(),
                r.getBook().getAuthor(),
                r.getBorrowDate(),
                r.getPickupDate(),
                r.getDueDate(),
                r.getReturnDate(),
                r.getStatus(),
                r.getExtendedCount(),
                overdueDaysLive,
                fineAmountLive,
                r.isFinePaid()
        );
    }
}
