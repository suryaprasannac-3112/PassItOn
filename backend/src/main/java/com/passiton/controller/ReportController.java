package com.passiton.controller;

import com.passiton.dto.CopyrightReportDto;
import com.passiton.dto.ReportCreateRequest;
import com.passiton.dto.ReportResolveRequest;
import com.passiton.dto.ReportResponse;
import com.passiton.model.CopyrightReport;
import com.passiton.model.ReportStatus;
import com.passiton.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports", description = "Endpoints for reporting inappropriate resources, suspicious users, and policy infringements")
@SecurityRequirement(name = "Bearer Authentication")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Submit a user or resource report", description = "Creates a new report against a resource or user with anti-spam protection.")
    public ResponseEntity<?> submitReport(@RequestBody Map<String, Object> payload) {
        // Support both general reports and legacy copyright reports transparently
        if (payload.containsKey("infringementType") || payload.containsKey("declaredUnderHonor")) {
            CopyrightReportDto dto = new CopyrightReportDto();
            if (payload.get("resourceItemId") != null) {
                dto.setResourceItemId(Long.valueOf(payload.get("resourceItemId").toString()));
            }
            dto.setReporterName((String) payload.get("reporterName"));
            dto.setReporterEmail((String) payload.get("reporterEmail"));
            if (payload.get("infringementType") != null) {
                dto.setInfringementType(CopyrightReport.InfringementType.valueOf(payload.get("infringementType").toString()));
            }
            dto.setDetails((String) payload.get("details"));
            dto.setDeclaredUnderHonor(Boolean.TRUE.equals(payload.get("declaredUnderHonor")));
            CopyrightReport report = reportService.submitCopyrightReport(dto);
            return ResponseEntity.ok(report);
        }

        ReportCreateRequest req = new ReportCreateRequest();
        if (payload.get("reportedResourceId") != null) {
            req.setReportedResourceId(Long.valueOf(payload.get("reportedResourceId").toString()));
        }
        if (payload.get("reportedUserId") != null) {
            req.setReportedUserId(Long.valueOf(payload.get("reportedUserId").toString()));
        }
        if (payload.get("reason") != null) {
            req.setReason(com.passiton.model.ReportReason.valueOf(payload.get("reason").toString()));
        }
        req.setDescription((String) payload.get("description"));

        ReportResponse created = reportService.createReport(req);
        return ResponseEntity.ok(created);
    }

    @PostMapping("/general")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Submit general report", description = "Direct typed endpoint for general resource or user reporting.")
    public ResponseEntity<ReportResponse> submitGeneralReport(@Valid @RequestBody ReportCreateRequest req) {
        return ResponseEntity.ok(reportService.createReport(req));
    }

    @PostMapping("/copyright")
    @Operation(summary = "Submit copyright takedown report", description = "Public or authenticated endpoint for DMCA/Honor code copyright claims.")
    public ResponseEntity<CopyrightReport> submitCopyrightReport(@Valid @RequestBody CopyrightReportDto dto) {
        return ResponseEntity.ok(reportService.submitCopyrightReport(dto));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "List reports", description = "Faculty and Admin endpoint to review campus reports, with optional status filter.")
    public ResponseEntity<List<ReportResponse>> getReports(@RequestParam(required = false) ReportStatus status) {
        return ResponseEntity.ok(reportService.getReports(status));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get report details", description = "Returns details for a single report. Authorized for faculty, admin, or reporter.")
    public ResponseEntity<ReportResponse> getReportById(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.getReportById(id));
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Resolve report", description = "Faculty or Admin endpoint to resolve or dismiss a report.")
    public ResponseEntity<ReportResponse> resolveReport(
            @PathVariable Long id,
            @Valid @RequestBody ReportResolveRequest req
    ) {
        return ResponseEntity.ok(reportService.resolveReport(id, req));
    }

    @PutMapping("/{id}/takedown")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Legacy copyright takedown processing", description = "Process takedown for legacy copyright reports.")
    public ResponseEntity<CopyrightReport> processTakedown(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean approve = body.getOrDefault("approve", false);
        return ResponseEntity.ok(reportService.processTakedown(id, approve));
    }
}
