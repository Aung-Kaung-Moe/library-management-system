package com.aurelia.library.service;

import com.aurelia.library.dto.BorrowRecordDto;
import com.aurelia.library.entity.Book;
import com.aurelia.library.entity.BorrowRecord;
import com.aurelia.library.entity.BorrowStatus;
import com.aurelia.library.entity.User;
import com.aurelia.library.exception.ApiException;
import com.aurelia.library.repository.BookRepository;
import com.aurelia.library.repository.BorrowRecordRepository;
import com.aurelia.library.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BorrowService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long DAY_MILLIS = 86_400_000L;
    private static final int PICKUP_WINDOW_DAYS = 2;
    private static final int LOAN_DAYS = 7;
    private static final int FINE_PER_DAY = 1000;

    private final BorrowRecordRepository borrowRecordRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BorrowService(
            BorrowRecordRepository borrowRecordRepository,
            BookRepository bookRepository,
            UserRepository userRepository
    ) {
        this.borrowRecordRepository = borrowRecordRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BorrowRecordDto borrowBook(Long userId, Long bookId) {
        if (bookId == null || bookId <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid book ID");
        }

        if (!bookRepository.existsById(bookId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Book not found");
        }

        if (borrowRecordRepository.existsByUserIdAndBookIdAndStatusIn(
                userId, bookId, List.of(BorrowStatus.RESERVED, BorrowStatus.BORROWED))) {
            throw new ApiException(HttpStatus.CONFLICT, "You already reserved or borrowed this book");
        }

        int updated = bookRepository.decrementAvailableCopies(bookId);
        if (updated == 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Book is out of stock.");
        }

        User user = userRepository.getReferenceById(userId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found"));

        Instant now = Instant.now();
        BorrowRecord record = new BorrowRecord();
        record.setUser(user);
        record.setBook(book);
        record.setPickupCode(generateUniquePickupCode());
        record.setBorrowDate(now);
        record.setDueDate(now.plus(PICKUP_WINDOW_DAYS, ChronoUnit.DAYS));
        record.setStatus(BorrowStatus.RESERVED);
        record.setExtendedCount(0);
        record.setOverdueDays(0);
        record.setFineAmount(0);

        BorrowRecord saved = borrowRecordRepository.save(record);
        return toDto(saved, now);
    }

    @Transactional
    public BorrowRecordDto cancelReservation(Long userId, Long borrowId) {
        if (borrowId == null || borrowId <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid booking ID");
        }

        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking record not found"));

        if (!record.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Booking record not found");
        }

        if (record.getStatus() != BorrowStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only pending reservations can be cancelled");
        }

        bookRepository.incrementAvailableCopies(record.getBook().getId());
        record.setStatus(BorrowStatus.CANCELLED);
        BorrowRecord saved = borrowRecordRepository.save(record);
        return toDto(saved, Instant.now());
    }

    @Transactional
    public BorrowRecordDto extendBorrow(Long userId, Long borrowId, String memberId) {
        if (borrowId == null || borrowId <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid borrow record ID");
        }

        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found"));

        if (!record.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found");
        }

        if (record.getStatus() == BorrowStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Pick up the book at the library before extending");
        }

        if (record.getStatus() != BorrowStatus.BORROWED) {
            throw new ApiException(HttpStatus.CONFLICT, "Cannot extend a returned or cancelled book");
        }

        if (record.getExtendedCount() >= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "Extension already used");
        }

        if (memberId == null || !record.getUser().getMemberId().equals(memberId.trim())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid member ID");
        }

        record.setDueDate(record.getDueDate().plus(LOAN_DAYS, ChronoUnit.DAYS));
        record.setExtendedCount(record.getExtendedCount() + 1);

        BorrowRecord saved = borrowRecordRepository.save(record);
        return toDto(saved, Instant.now());
    }

    @Transactional
    public BorrowRecordDto returnBook(Long userId, Long borrowId) {
        if (borrowId == null || borrowId <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid borrow record ID");
        }

        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found"));

        if (!record.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found");
        }

        if (record.getStatus() == BorrowStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "This reservation has not been picked up yet. Cancel it instead.");
        }

        if (record.getStatus() != BorrowStatus.BORROWED) {
            throw new ApiException(HttpStatus.CONFLICT, "Book already returned");
        }

        Instant returnDate = Instant.now();
        int days = calculateOverdueDays(record.getDueDate(), returnDate);
        int fineAmount = days * FINE_PER_DAY;

        bookRepository.incrementAvailableCopies(record.getBook().getId());

        record.setStatus(BorrowStatus.RETURNED);
        record.setReturnDate(returnDate);
        record.setOverdueDays(days);
        record.setFineAmount(fineAmount);
        BorrowRecord saved = borrowRecordRepository.save(record);

        Book refreshedBook = bookRepository.findById(saved.getBook().getId()).orElse(saved.getBook());
        saved.setBook(refreshedBook);

        return BorrowRecordDto.from(saved, days, fineAmount);
    }

    @Transactional(readOnly = true)
    public List<BorrowRecordDto> myBorrowedBooks(Long userId) {
        Instant now = Instant.now();
        return borrowRecordRepository.findByUserIdOrderByBorrowDateDesc(userId).stream()
                .map(r -> toDto(r, now))
                .toList();
    }

    private String generateUniquePickupCode() {
        for (int i = 0; i < 10; i++) {
            int num = 100000 + RANDOM.nextInt(900000);
            String candidate = "AUR-" + num;
            if (!borrowRecordRepository.existsByPickupCode(candidate)) {
                return candidate;
            }
        }
        return "AUR-" + System.currentTimeMillis() % 1000000;
    }

    private BorrowRecordDto toDto(BorrowRecord record, Instant now) {
        int odLive = record.getStatus() == BorrowStatus.BORROWED
                ? calculateOverdueDays(record.getDueDate(), now)
                : record.getOverdueDays();
        int fineLive = record.getStatus() == BorrowStatus.BORROWED
                ? odLive * FINE_PER_DAY
                : record.getFineAmount();
        return BorrowRecordDto.from(record, odLive, fineLive);
    }

    private int calculateOverdueDays(Instant dueDate, Instant now) {
        long diffMillis = now.toEpochMilli() - dueDate.toEpochMilli();
        if (diffMillis <= 0) {
            return 0;
        }
        return (int) Math.ceil((double) diffMillis / DAY_MILLIS);
    }
}
