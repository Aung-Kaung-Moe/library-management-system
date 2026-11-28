package com.aurelia.library.dto;

import com.aurelia.library.entity.Review;

import java.time.Instant;

public record ReviewDto(
        Long id,
        Long userId,
        String userName,
        String memberId,
        int rating,
        String comment,
        Instant createdAt,
        Instant updatedAt
) {
    public static ReviewDto from(Review r) {
        return new ReviewDto(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getName(),
                r.getUser().getMemberId(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
