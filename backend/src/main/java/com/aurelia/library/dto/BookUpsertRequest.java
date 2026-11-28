package com.aurelia.library.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record BookUpsertRequest(
        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Author is required")
        String author,

        @NotBlank(message = "Genre is required")
        String genre,

        @NotBlank(message = "Description is required")
        String description,

        @NotBlank(message = "Cover image URL is required")
        String coverImage,

        @Min(value = 1, message = "Total copies must be at least 1")
        int totalCopies,

        @Min(value = 0, message = "Available copies cannot be negative")
        int availableCopies
) {}
