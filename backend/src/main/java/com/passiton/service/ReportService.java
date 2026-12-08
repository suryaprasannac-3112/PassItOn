package com.passiton.service;

import com.passiton.dto.CopyrightReportDto;
import com.passiton.dto.ReportCreateRequest;
import com.passiton.dto.ReportResolveRequest;
import com.passiton.dto.ReportResponse;
import com.passiton.model.*;
import com.passiton.repository.CopyrightReportRepository;
import com.passiton.repository.ReportRepository;
import com.passiton.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final CopyrightReportRepository copyrightReportRepository;
    private final ReportRepository reportRepository;
    private final ResourceService resourceService;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ReportService(CopyrightReportRepository copyrightReportRepository,
                         ReportRepository reportRepository,
                         ResourceService resourceService,
                         UserRepository userRepository,
                         AuthService authService,
                         NotificationService notificationService,
                         AuditLogService auditLogService) {
        this.copyrightReportRepository = copyrightReportRepository;
        this.reportRepository = reportRepository;
        this.resourceService = resourceService;
        this.userRepository = userRepository;
        this.authService = authService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    // --- Legacy Copyright Reporting Methods ---
    @Transactional
    public CopyrightReport submitCopyrightReport(CopyrightReportDto dto) {
        ResourceItem item = resourceService.getResourceEntityById(dto.getResourceItemId());

        CopyrightReport report = new CopyrightReport();
        report.setResourceItem(item);
        report.setReporterName(dto.getReporterName().trim());
        report.setReporterEmail(dto.getReporterEmail().trim());
        report.setInfringementType(dto.getInfringementType());
        report.setDetails(dto.getDetails().trim());
        report.setDeclaredUnderHonor(dto.getDeclaredUnderHonor());
        report.setStatus(CopyrightReport.ReportStatus.PENDING_REVIEW);

        return copyrightReportRepository.save(report);
    }

    public List<CopyrightReport> getAllCopyrightReports() {
        return copyrightReportRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public CopyrightReport processTakedown(Long reportId, boolean approveTakedown) {
        CopyrightReport report = copyrightReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException("Report not found: " + reportId));

        if (approveTakedown) {
            report.setStatus(CopyrightReport.ReportStatus.TAKEDOWN_APPROVED);
            resourceService.updateResourceAvailability(report.getResourceItem().getId(), AvailabilityStatus.RESERVED);
        } else {
            report.setStatus(CopyrightReport.ReportStatus.DISMISSED);
        }

        return copyrightReportRepository.save(report);
    }

    // --- General Resource/User Reporting System ---

    @Transactional
    public ReportResponse createReport(ReportCreateRequest req) {
        User reporter = authService.getCurrentAuthenticatedUser();

        if (req.getReportedResourceId() == null && req.getReportedUserId() == null) {
            throw new IllegalArgumentException("Either reportedResourceId or reportedUserId must be provided.");
        }

        ResourceItem reportedResource = null;
        if (req.getReportedResourceId() != null) {
            reportedResource = resourceService.getResourceEntityById(req.getReportedResourceId());

            // Prevent repeated report spam for the same resource while a report is open or under review
            boolean existsActive = reportRepository.existsByReporterIdAndReportedResourceIdAndStatusIn(
                    reporter.getId(),
                    reportedResource.getId(),
                    Arrays.asList(ReportStatus.OPEN, ReportStatus.UNDER_REVIEW)
            );
            if (existsActive) {
                throw new IllegalStateException("You already have an active report submitted for this resource. Our moderation team is investigating.");
            }
        }

        User reportedUser = null;
        if (req.getReportedUserId() != null) {
            reportedUser = userRepository.findById(req.getReportedUserId())
                    .orElseThrow(() -> new IllegalArgumentException("Reported user not found: " + req.getReportedUserId()));

            if (reportedUser.getId().equals(reporter.getId())) {
                throw new IllegalArgumentException("You cannot report yourself.");
            }

            boolean existsActive = reportRepository.existsByReporterIdAndReportedUserIdAndStatusIn(
                    reporter.getId(),
                    reportedUser.getId(),
                    Arrays.asList(ReportStatus.OPEN, ReportStatus.UNDER_REVIEW)
            );
            if (existsActive) {
                throw new IllegalStateException("You already have an active report submitted for this user.");
            }
        }

        Report report = new Report();
        report.setReporter(reporter);
        report.setReportedResource(reportedResource);
        report.setReportedUser(reportedUser);
        report.setReason(req.getReason());
        report.setDescription(req.getDescription().trim());
        report.setStatus(ReportStatus.OPEN);

        Report saved = reportRepository.save(report);

        auditLogService.recordAction(reporter, "REPORT_CREATED", "REPORT", saved.getId(),
                "Reason: " + req.getReason() + ", Resource: " + req.getReportedResourceId() + ", User: " + req.getReportedUserId());

        notificationService.sendNotification(
                reporter,
                "Report Received",
                "Your report #" + saved.getId() + " has been received and queued for faculty review.",
                NotificationType.REPORT_STATUS_CHANGED,
                saved.getId(),
                "REPORT"
        );

        return ReportResponse.fromEntity(saved);
    }

    public List<ReportResponse> getReports(ReportStatus status) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user.getRole() != Role.ROLE_FACULTY && user.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Only faculty and administration can review reports.");
        }

        List<Report> reports;
        if (status != null) {
            reports = reportRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            reports = reportRepository.findAllByOrderByCreatedAtDesc();
        }
        return reports.stream().map(ReportResponse::fromEntity).collect(Collectors.toList());
    }

    public ReportResponse getReportById(Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Report not found with ID: " + id));

        boolean isStaff = user.getRole() == Role.ROLE_FACULTY || user.getRole() == Role.ROLE_ADMIN;
        boolean isReporter = report.getReporter().getId().equals(user.getId());

        if (!isStaff && !isReporter) {
            throw new AccessDeniedException("You are not authorized to view this report.");
        }

        return ReportResponse.fromEntity(report);
    }

    @Transactional
    public ReportResponse resolveReport(Long id, ReportResolveRequest req) {
        User resolver = authService.getCurrentAuthenticatedUser();
        if (resolver.getRole() != Role.ROLE_FACULTY && resolver.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Only faculty or admin can resolve reports.");
        }

        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Report not found with ID: " + id));

        report.setStatus(req.getStatus());
        report.setResolvedBy(resolver);
        report.setResolvedAt(LocalDateTime.now());

        if (req.getStatus() == ReportStatus.RESOLVED && report.getReportedResource() != null) {
            // Quarantine or mark resource unavailable if resolved
            resourceService.updateResourceAvailability(report.getReportedResource().getId(), AvailabilityStatus.UNAVAILABLE);
        }

        Report saved = reportRepository.save(report);

        auditLogService.recordAction(resolver, "REPORT_RESOLVED", "REPORT", saved.getId(),
                "Status: " + req.getStatus() + ", Notes: " + req.getResolutionNotes());

        notificationService.sendNotification(
                report.getReporter(),
                "Report Update",
                "Your report #" + saved.getId() + " has been marked as " + req.getStatus() + ".",
                NotificationType.REPORT_STATUS_CHANGED,
                saved.getId(),
                "REPORT"
        );

        return ReportResponse.fromEntity(saved);
    }

    public long getOpenReportsCount() {
        return reportRepository.countByStatus(ReportStatus.OPEN);
    }
}
