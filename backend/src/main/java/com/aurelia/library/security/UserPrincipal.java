package com.aurelia.library.security;

import com.aurelia.library.entity.UserRole;

public record UserPrincipal(Long id, String memberId, String email, UserRole role) {}
