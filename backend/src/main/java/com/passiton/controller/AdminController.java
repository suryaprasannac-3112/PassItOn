package com.passiton.controller;

import com.passiton.dto.AdminUserResponse;
import com.passiton.dto.PlatformAnalyticsResponse;
import com.passiton.dto.ResourceResponse;
import com.passiton.dto.SuspiciousActivityDto;
import com.passiton.model.Role;
import com.passiton.model.VerificationStatus;
import com.passiton.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Platform Governance", description = "Administration endpoints for user management, upload monitoring, suspicious activity detection, and analytics")
@SecurityRequirement(name = "Bearer Authentication")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    @Operation(summary = "Get all campus students and faculties", description = "Admin endpoint to list and search all students, faculties, and administrators with activity metrics.")
    public ResponseEntity<List<AdminUserResponse>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean campusVerified,
            @RequestParam(required = false) String department
    ) {
        return ResponseEntity.ok(adminService.getUsers(search, role, campusVerified, department));
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "Get user details", description = "Admin endpoint to inspect individual student or faculty account details.")
    public ResponseEntity<AdminUserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getUserById(id));
    }

    @PatchMapping("/users/{id}/verification")
    @Operation(summary = "Toggle user campus verification", description = "Admin endpoint to authorize or revoke campus institutional verification for a student or faculty.")
    public ResponseEntity<AdminUserResponse> updateUserVerification(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        Boolean verified = body.getOrDefault("campusVerified", false);
        return ResponseEntity.ok(adminService.updateUserVerification(id, verified));
    }

    @PatchMapping("/users/{id}/role")
    @Operation(summary = "Update user role", description = "Admin endpoint to update user role between Student, Faculty, and Admin.")
    public ResponseEntity<AdminUserResponse> updateUserRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String roleStr = body.get("role");
        if (roleStr == null) {
            throw new IllegalArgumentException("Role field is required.");
        }
        Role role = Role.valueOf(roleStr);
        return ResponseEntity.ok(adminService.updateUserRole(id, role));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete unauthorized student or user", description = "Admin endpoint to completely remove an unauthorized student or user along with associated data.")
    public ResponseEntity<Map<String, String>> deleteUnauthorizedStudent(@PathVariable Long id) {
        adminService.deleteUnauthorizedStudent(id);
        return ResponseEntity.ok(Map.of("message", "User and associated data deleted successfully."));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Platform usage analytics", description = "Admin endpoint to retrieve usage statistics, resource trends, and activity metrics.")
    public ResponseEntity<PlatformAnalyticsResponse> getPlatformAnalytics() {
        return ResponseEntity.ok(adminService.getPlatformAnalytics());
    }

    @GetMapping("/uploads")
    @Operation(summary = "Monitor campus uploads", description = "Admin endpoint to inspect newly uploaded resources, verification status, and attached files.")
    public ResponseEntity<List<ResourceResponse>> getUploads(
            @RequestParam(required = false) VerificationStatus status,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(adminService.getUploadsMonitoring(status, department, search));
    }

    @GetMapping("/suspicious-activity")
    @Operation(summary = "Detect suspicious platform activity", description = "Admin security engine that identifies unverified uploaders, spam uploads, low-trust activity, and open reports.")
    public ResponseEntity<List<SuspiciousActivityDto>> getSuspiciousActivities() {
        return ResponseEntity.ok(adminService.getSuspiciousActivities());
    }

    @PostMapping("/suspicious-activity/resolve")
    @Operation(summary = "Record action on suspicious activity", description = "Admin endpoint to resolve or acknowledge a detected security alert.")
    public ResponseEntity<Map<String, String>> resolveSuspiciousActivity(@RequestBody Map<String, String> body) {
        String activityId = body.getOrDefault("activityId", "");
        String action = body.getOrDefault("action", "DISMISS");
        String notes = body.get("notes");
        adminService.resolveSuspiciousActivity(activityId, action, notes);
        return ResponseEntity.ok(Map.of("message", "Suspicious activity action logged successfully."));
    }

    @GetMapping("/deletion-requests")
    @Operation(summary = "Get account deletion requests", description = "Admin endpoint to list all account deletion requests submitted by campus students and faculty.")
    public ResponseEntity<List<com.passiton.dto.AccountDeletionRequestDto>> getDeletionRequests(
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminService.getDeletionRequests(status));
    }

    @PostMapping("/deletion-requests/{id}/approve")
    @Operation(summary = "Approve account deletion request", description = "Admin approves account deletion, permanently deleting the student/faculty user and all associated records.")
    public ResponseEntity<Map<String, String>> approveDeletionRequest(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String notes = body != null ? body.get("adminNotes") : null;
        adminService.approveDeletionRequest(id, notes);
        return ResponseEntity.ok(Map.of("message", "Account deletion request approved. The user account has been permanently removed."));
    }

    @PostMapping("/deletion-requests/{id}/reject")
    @Operation(summary = "Reject account deletion request", description = "Admin rejects or dismisses an account deletion request.")
    public ResponseEntity<Map<String, String>> rejectDeletionRequest(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String notes = body != null ? body.get("adminNotes") : null;
        adminService.rejectDeletionRequest(id, notes);
        return ResponseEntity.ok(Map.of("message", "Account deletion request has been rejected."));
    }
}
