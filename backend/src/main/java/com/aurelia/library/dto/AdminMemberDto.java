package com.aurelia.library.dto;

import com.aurelia.library.entity.User;
import com.aurelia.library.entity.UserRole;

import java.time.Instant;
import java.util.List;

public record AdminMemberDto(
        Long id,
        String name,
        String email,
        String phone,
        String memberId,
        UserRole role,
        Instant createdAt,
        long activeBorrowCount,
        long totalBorrowCount,
        long unpaidFineTotal,
        long paidFineTotal
) {
    public static AdminMemberDto from(
            User u,
            long activeBorrowCount,
            long totalBorrowCount,
            long unpaidFineTotal,
            long paidFineTotal
    ) {
        return new AdminMemberDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                u.getMemberId(),
                u.getRole(),
                u.getCreatedAt(),
                activeBorrowCount,
                totalBorrowCount,
                unpaidFineTotal,
                paidFineTotal
        );
    }

    public record Detail(
            AdminMemberDto member,
            List<AdminBorrowDto> borrows
    ) {}
}
