package com.aurelia.library.dto;

import com.aurelia.library.entity.User;
import com.aurelia.library.entity.UserRole;

import java.time.Instant;

public record UserDto(Long id, String name, String email, String memberId, UserRole role) {
    public static UserDto from(User user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(), user.getMemberId(), user.getRole());
    }

    public record Profile(Long id, String name, String email, String memberId, UserRole role, Instant createdAt) {
        public static Profile from(User user) {
            return new Profile(user.getId(), user.getName(), user.getEmail(), user.getMemberId(), user.getRole(), user.getCreatedAt());
        }
    }
}
