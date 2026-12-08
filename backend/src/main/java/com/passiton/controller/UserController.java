package com.passiton.controller;

import com.passiton.dto.ProfileUpdateRequest;
import com.passiton.dto.UserResponse;
import com.passiton.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Profile", description = "Endpoints for managing student profile information")
@SecurityRequirement(name = "Bearer Authentication")
public class UserController {

    private final AuthService authService;

    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get current student profile", description = "Retrieves profile details for the currently authenticated student.")
    public ResponseEntity<UserResponse> getProfile() {
        return ResponseEntity.ok(UserResponse.fromEntity(authService.getCurrentAuthenticatedUser()));
    }

    @PutMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Update student profile", description = "Allows students to edit their name, department, college, semester, and subjects.")
    public ResponseEntity<UserResponse> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(authService.updateProfile(request));
    }

    @PostMapping("/deletion-request")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Request account deletion", description = "Allows any user (student or faculty) to submit a formal account deletion request to the administrator.")
    public ResponseEntity<UserResponse> requestAccountDeletion(@RequestBody(required = false) java.util.Map<String, String> body) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(authService.requestAccountDeletion(reason));
    }

    @DeleteMapping("/deletion-request")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Cancel account deletion request", description = "Withdraws a pending account deletion request.")
    public ResponseEntity<UserResponse> cancelAccountDeletionRequest() {
        return ResponseEntity.ok(authService.cancelAccountDeletionRequest());
    }

    @GetMapping("/deletion-request")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get account deletion request status", description = "Retrieves the user's latest deletion request status.")
    public ResponseEntity<com.passiton.dto.AccountDeletionRequestDto> getAccountDeletionRequestStatus() {
        com.passiton.dto.AccountDeletionRequestDto dto = authService.getAccountDeletionRequestStatus();
        return ResponseEntity.ok(dto);
    }
}