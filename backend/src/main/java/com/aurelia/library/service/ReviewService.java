package com.aurelia.library.service;

import com.aurelia.library.dto.ReviewDto;
import com.aurelia.library.dto.ReviewRequest;
import com.aurelia.library.entity.Book;
import com.aurelia.library.entity.Review;
import com.aurelia.library.entity.User;
import com.aurelia.library.entity.UserRole;
import com.aurelia.library.exception.ApiException;
import com.aurelia.library.repository.BookRepository;
import com.aurelia.library.repository.ReviewRepository;
import com.aurelia.library.repository.UserRepository;
import com.aurelia.library.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            BookRepository bookRepository,
            UserRepository userRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getReviewsForBook(Long bookId) {
        if (!bookRepository.existsById(bookId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Book not found");
        }
        return reviewRepository.findByBookIdWithUser(bookId).stream()
                .map(ReviewDto::from)
                .toList();
    }

    @Transactional
    public ReviewDto upsertReview(Long userId, Long bookId, ReviewRequest req) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        Review review = reviewRepository.findByUserIdAndBookId(userId, bookId)
                .orElseGet(() -> {
                    Review r = new Review();
                    r.setUser(user);
                    r.setBook(book);
                    return r;
                });

        review.setRating(req.rating());
        review.setComment(req.comment().trim());
        Review saved = reviewRepository.save(review);
        return ReviewDto.from(saved);
    }

    @Transactional
    public void deleteReview(UserPrincipal principal, Long bookId, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Review not found"));

        if (!review.getBook().getId().equals(bookId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Review not found");
        }

        boolean isOwner = review.getUser().getId().equals(principal.id());
        boolean isAdmin = principal.role() == UserRole.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete your own review");
        }

        reviewRepository.delete(review);
    }
}
