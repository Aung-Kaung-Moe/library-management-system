package com.aurelia.library.controller;

import com.aurelia.library.dto.*;
import com.aurelia.library.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ApiResponse<AdminStatsDto> getStats() {
        return ApiResponse.ok(adminService.getStats());
    }

    @PostMapping("/books")
    public ResponseEntity<ApiResponse<BookDto>> createBook(@Valid @RequestBody BookUpsertRequest req) {
        BookDto created = adminService.createBook(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Book created successfully.", created));
    }

    @PutMapping("/books/{id}")
    public ApiResponse<BookDto> updateBook(
            @PathVariable Long id,
            @Valid @RequestBody BookUpsertRequest req
    ) {
        return ApiResponse.ok("Book updated successfully.", adminService.updateBook(id, req));
    }

    @DeleteMapping("/books/{id}")
    public ApiResponse<Void> deleteBook(@PathVariable Long id) {
        adminService.deleteBook(id);
        return ApiResponse.okMessage("Book deleted successfully.");
    }

    @GetMapping("/borrows")
    public ApiResponse<List<AdminBorrowDto>> getAllBorrows() {
        return ApiResponse.ok(adminService.getAllBorrows());
    }

    @PostMapping("/borrows/{id}/mark-paid")
    public ApiResponse<AdminBorrowDto> markFinePaid(@PathVariable Long id) {
        return ApiResponse.ok("Fine marked as paid.", adminService.markFinePaid(id));
    }

    @GetMapping("/pickup/{code}")
    public ApiResponse<AdminBorrowDto> lookupPickupCode(@PathVariable String code) {
        return ApiResponse.ok(adminService.lookupByPickupCode(code));
    }

    @PostMapping("/borrows/{id}/confirm-pickup")
    public ApiResponse<AdminBorrowDto> confirmPickup(@PathVariable Long id) {
        return ApiResponse.ok("Book checked out to member.", adminService.confirmPickup(id));
    }

    @PostMapping("/borrows/{id}/confirm-return")
    public ApiResponse<AdminBorrowDto> confirmReturn(@PathVariable Long id) {
        return ApiResponse.ok("Book checked back in.", adminService.confirmReturn(id));
    }

    @GetMapping("/members")
    public ApiResponse<List<AdminMemberDto>> getAllMembers() {
        return ApiResponse.ok(adminService.getAllMembers());
    }

    @GetMapping("/members/{id}")
    public ApiResponse<AdminMemberDto.Detail> getMemberDetail(@PathVariable Long id) {
        return ApiResponse.ok(adminService.getMemberDetail(id));
    }
}
