package com.passiton.controller;

import com.passiton.dto.JwtResponse;
import com.passiton.dto.LoginRequest;
import com.passiton.dto.RegisterRequest;
import com.passiton.dto.UserResponse;
import com.passiton.model.User;
import com.passiton.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        JwtResponse response = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        UserResponse response = authService.registerUser(registerRequest);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser() {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(UserResponse.fromEntity(user));
    }

    @PatchMapping("/marketing-consent")
    public ResponseEntity<UserResponse> updateMarketingConsent(@RequestBody Map<String, Boolean> body) {
        Boolean consent = body.getOrDefault("consent", false);
        UserResponse updated = authService.updateMarketingConsent(consent);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody com.passiton.dto.ChangePasswordRequest request) {
        authService.changePassword(request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully. Your account credentials have been securely updated."));
    }
}
