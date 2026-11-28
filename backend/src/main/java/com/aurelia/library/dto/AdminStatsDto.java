package com.aurelia.library.dto;

public record AdminStatsDto(
        long totalBooks,
        long totalCopies,
        long availableCopies,
        long totalMembers,
        long activeBorrows,
        long overdueBorrows,
        long totalFineUnpaid,
        long totalFineCollected
) {}
