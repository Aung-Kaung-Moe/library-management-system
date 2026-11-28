package com.aurelia.library.service;

import com.aurelia.library.dto.AuthResponse;
import com.aurelia.library.dto.LoginRequest;
import com.aurelia.library.dto.RegisterRequest;
import com.aurelia.library.dto.UserDto;
import com.aurelia.library.entity.User;
import com.aurelia.library.entity.UserRole;
import com.aurelia.library.exception.ApiException;
import com.aurelia.library.repository.UserRepository;
import com.aurelia.library.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Year;

@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Passwords do not match");
        }

        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already in use");
        }

        String memberId = generateUniqueMemberId();

        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setMemberId(memberId);
        user.setRole(UserRole.USER);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId());
        return new AuthResponse(token, UserDto.from(saved));
    }

    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String token = jwtService.generateToken(user.getId());
        return new AuthResponse(token, UserDto.from(user));
    }

    public UserDto.Profile me(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return UserDto.Profile.from(user);
    }

    private String generateUniqueMemberId() {
        int year = Year.now().getValue();
        for (int i = 0; i < 10; i++) {
            int num = 10000 + RANDOM.nextInt(90000);
            String candidate = "LIB-" + year + "-" + num;
            if (!userRepository.existsByMemberId(candidate)) {
                return candidate;
            }
        }
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to generate unique member ID");
    }
}
