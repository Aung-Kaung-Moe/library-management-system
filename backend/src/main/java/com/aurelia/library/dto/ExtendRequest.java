package com.aurelia.library.dto;

import jakarta.validation.constraints.NotBlank;

public record ExtendRequest(
        @NotBlank(message = "Member ID is required")
        String memberId
) {}
