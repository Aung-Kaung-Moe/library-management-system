package com.aurelia.library.controller;

import com.aurelia.library.dto.ApiResponse;
import com.aurelia.library.dto.BorrowRecordDto;
import com.aurelia.library.dto.ExtendRequest;
import com.aurelia.library.security.UserPrincipal;
import com.aurelia.library.service.BorrowService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping("/borrow/{bookId}")
    public ResponseEntity<ApiResponse<BorrowRecordDto>> borrowBook(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long bookId
    ) {
        BorrowRecordDto data = borrowService.borrowBook(principal.id(), bookId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Book borrowed successfully.", data));
    }

    @GetMapping({"/my-borrowed-books", "/borrow/me"})
    public ApiResponse<List<BorrowRecordDto>> myBorrowedBooks(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ApiResponse.ok(borrowService.myBorrowedBooks(principal.id()));
    }

    @PostMapping({"/borrow-records/{id}/extend", "/borrow/{id}/extend"})
    public ApiResponse<BorrowRecordDto> extendBorrow(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ExtendRequest req
    ) {
        BorrowRecordDto data = borrowService.extendBorrow(principal.id(), id, req.memberId());
        return ApiResponse.ok("Borrow extended by 7 days.", data);
    }

    @PostMapping({"/borrow-records/{id}/return", "/borrow/{id}/return"})
    public ApiResponse<BorrowRecordDto> returnBook(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        BorrowRecordDto data = borrowService.returnBook(principal.id(), id);
        return ApiResponse.ok("Book returned successfully.", data);
    }

    @PostMapping({"/borrow-records/{id}/cancel", "/borrow/{id}/cancel"})
    public ApiResponse<BorrowRecordDto> cancelReservation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        BorrowRecordDto data = borrowService.cancelReservation(principal.id(), id);
        return ApiResponse.ok("Reservation cancelled.", data);
    }
}
