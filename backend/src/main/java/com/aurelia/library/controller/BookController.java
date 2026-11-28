package com.aurelia.library.controller;

import com.aurelia.library.dto.ApiResponse;
import com.aurelia.library.dto.BookDto;
import com.aurelia.library.dto.ReviewDto;
import com.aurelia.library.dto.ReviewRequest;
import com.aurelia.library.security.UserPrincipal;
import com.aurelia.library.service.BookService;
import com.aurelia.library.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;
    private final ReviewService reviewService;

    public BookController(BookService bookService, ReviewService reviewService) {
        this.bookService = bookService;
        this.reviewService = reviewService;
    }

    @GetMapping
    public ApiResponse<BookDto.ListResponse> getBooks(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String sort
    ) {
        return ApiResponse.ok(bookService.getBooks(search, genre, sort));
    }

    @GetMapping("/{id}")
    public ApiResponse<BookDto> getBookById(@PathVariable Long id) {
        return ApiResponse.ok(bookService.getBookById(id));
    }

    @GetMapping("/{id}/similar")
    public ApiResponse<List<BookDto>> getSimilarBooks(@PathVariable Long id) {
        return ApiResponse.ok(bookService.getSimilarBooks(id));
    }

    @GetMapping("/{id}/reviews")
    public ApiResponse<List<ReviewDto>> getReviews(@PathVariable Long id) {
        return ApiResponse.ok(reviewService.getReviewsForBook(id));
    }

    @PostMapping("/{id}/reviews")
    public ResponseEntity<ApiResponse<ReviewDto>> upsertReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ReviewRequest req
    ) {
        ReviewDto dto = reviewService.upsertReview(principal.id(), id, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Review saved successfully.", dto));
    }

    @DeleteMapping("/{id}/reviews/{reviewId}")
    public ApiResponse<Void> deleteReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @PathVariable Long reviewId
    ) {
        reviewService.deleteReview(principal, id, reviewId);
        return ApiResponse.okMessage("Review deleted.");
    }
}
