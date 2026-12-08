package com.passiton.controller;

import com.passiton.dto.AdminDashboardResponse;
import com.passiton.dto.FacultyDashboardResponse;
import com.passiton.dto.StudentDashboardResponse;
import com.passiton.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboards", description = "Role-segregated analytical dashboards for students, faculty, and administrators")
@SecurityRequirement(name = "Bearer Authentication")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/student")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Student Dashboard", description = "Returns active exchange requests, current borrows, overdue items, wishlist count, and reputation for the authenticated student.")
    public ResponseEntity<StudentDashboardResponse> getStudentDashboard() {
        return ResponseEntity.ok(dashboardService.getStudentDashboard());
    }

    @GetMapping("/faculty")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Faculty Dashboard", description = "Returns department resources, listings awaiting faculty verification, open reports, and overdue exchanges. Restricted to Faculty & Admin.")
    public ResponseEntity<FacultyDashboardResponse> getFacultyDashboard() {
        return ResponseEntity.ok(dashboardService.getFacultyDashboard());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin Dashboard", description = "Returns comprehensive system metrics including user counts, resource categories, department statistics, and exchange volumes. Restricted to Admins.")
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }
}
