package com.aurelia.library.dto;

import com.aurelia.library.entity.BorrowRecord;
import com.aurelia.library.entity.BorrowStatus;

import java.time.Instant;

public record BorrowRecordDto(
        Long id,
        Long userId,
        Long bookId,
        String pickupCode,
        Instant borrowDate,
        Instant pickupDate,
        Instant dueDate,
        Instant returnDate,
        BorrowStatus status,
        int extendedCount,
        int overdueDays,
        int fineAmount,
        boolean finePaid,
        int overdueDaysLive,
        int fineAmountLive,
        BookDto book
) {
    public static BorrowRecordDto from(BorrowRecord r, int overdueDaysLive, int fineAmountLive) {
        return new BorrowRecordDto(
                r.getId(),
                r.getUser().getId(),
                r.getBook().getId(),
                r.getPickupCode(),
                r.getBorrowDate(),
                r.getPickupDate(),
                r.getDueDate(),
                r.getReturnDate(),
                r.getStatus(),
                r.getExtendedCount(),
                r.getOverdueDays(),
                r.getFineAmount(),
                r.isFinePaid(),
                overdueDaysLive,
                fineAmountLive,
                BookDto.from(r.getBook())
        );
    }
}
