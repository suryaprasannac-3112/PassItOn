package com.passiton.service;

import com.passiton.dto.AdminUserResponse;
import com.passiton.dto.PlatformAnalyticsResponse;
import com.passiton.dto.ResourceResponse;
import com.passiton.dto.SuspiciousActivityDto;
import com.passiton.model.*;
import com.passiton.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ResourceItemRepository resourceRepository;
    private final ResourceImageRepository resourceImageRepository;
    private final ExchangeProposalRepository exchangeProposalRepository;
    private final ExchangeAuditLogRepository exchangeAuditLogRepository;
    private final BorrowRequestRepository borrowRequestRepository;
    private final ReportRepository reportRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationRepository notificationRepository;
    private final WishlistRepository wishlistRepository;
    private final com.passiton.repository.FavoriteItemRepository favoriteItemRepository;
    private final ReviewRepository reviewRepository;
    private final DiscussionCommentRepository discussionCommentRepository;
    private final AuthService authService;
    private final AuditLogService auditLogService;
    private final com.passiton.repository.AccountDeletionRequestRepository accountDeletionRequestRepository;

    public AdminService(UserRepository userRepository,
                        ResourceItemRepository resourceRepository,
                        ResourceImageRepository resourceImageRepository,
                        ExchangeProposalRepository exchangeProposalRepository,
                        ExchangeAuditLogRepository exchangeAuditLogRepository,
                        BorrowRequestRepository borrowRequestRepository,
                        ReportRepository reportRepository,
                        AuditLogRepository auditLogRepository,
                        NotificationRepository notificationRepository,
                        WishlistRepository wishlistRepository,
                        com.passiton.repository.FavoriteItemRepository favoriteItemRepository,
                        ReviewRepository reviewRepository,
                        DiscussionCommentRepository discussionCommentRepository,
                        AuthService authService,
                        AuditLogService auditLogService,
                        com.passiton.repository.AccountDeletionRequestRepository accountDeletionRequestRepository) {
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.resourceImageRepository = resourceImageRepository;
        this.exchangeProposalRepository = exchangeProposalRepository;
        this.exchangeAuditLogRepository = exchangeAuditLogRepository;
        this.borrowRequestRepository = borrowRequestRepository;
        this.reportRepository = reportRepository;
        this.auditLogRepository = auditLogRepository;
        this.notificationRepository = notificationRepository;
        this.wishlistRepository = wishlistRepository;
        this.favoriteItemRepository = favoriteItemRepository;
        this.reviewRepository = reviewRepository;
        this.discussionCommentRepository = discussionCommentRepository;
        this.authService = authService;
        this.auditLogService = auditLogService;
        this.accountDeletionRequestRepository = accountDeletionRequestRepository;
    }

    private void ensureAdmin() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        if (currentUser.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Access restricted strictly to platform administrators.");
        }
    }

    public List<AdminUserResponse> getUsers(String search, Role role, Boolean campusVerified, String department) {
        ensureAdmin();

        List<User> users = userRepository.findAllByOrderByCreatedAtDesc();

        return users.stream()
                .filter(u -> {
                    if (search != null && !search.trim().isEmpty()) {
                        String s = search.trim().toLowerCase();
                        boolean matchName = u.getName() != null && u.getName().toLowerCase().contains(s);
                        boolean matchEmail = u.getEmail() != null && u.getEmail().toLowerCase().contains(s);
                        boolean matchDept = u.getDepartment() != null && u.getDepartment().toLowerCase().contains(s);
                        if (!matchName && !matchEmail && !matchDept) return false;
                    }
                    if (role != null && u.getRole() != role) return false;
                    if (campusVerified != null && !campusVerified.equals(u.getCampusVerified())) return false;
                    if (department != null && !department.trim().isEmpty() && !department.equalsIgnoreCase(u.getDepartment())) return false;
                    return true;
                })
                .map(u -> {
                    AdminUserResponse resp = AdminUserResponse.fromEntity(u);

                    long uploads = resourceRepository.findByUploaderIdOrderByCreatedAtDesc(u.getId()).size();
                    long exchangesSent = exchangeProposalRepository.findByProposerIdOrderByCreatedAtDesc(u.getId()).size();
                    long exchangesRecv = exchangeProposalRepository.findByOwnerIdOrderByCreatedAtDesc(u.getId()).size();
                    long reportsAgainst = reportRepository.countByReportedUserId(u.getId());

                    resp.setUploadCount(uploads);
                    resp.setExchangeCount(exchangesSent + exchangesRecv);
                    resp.setReportCount(reportsAgainst);

                    // Suspicious activity heuristic detection
                    boolean suspicious = false;
                    StringBuilder reasons = new StringBuilder();

                    if (!Boolean.TRUE.equals(u.getCampusVerified()) && uploads > 0) {
                        suspicious = true;
                        reasons.append("Unverified student with active listings. ");
                    }
                    if (u.getTrustScore() != null && u.getTrustScore() < 70) {
                        suspicious = true;
                        reasons.append("Low trust score (").append(u.getTrustScore()).append("/100). ");
                    }
                    if (reportsAgainst > 0) {
                        suspicious = true;
                        reasons.append("Target of ").append(reportsAgainst).append(" filed report(s). ");
                    }
                    String email = u.getEmail() != null ? u.getEmail().toLowerCase() : "";
                    if (!email.contains("edu") && !email.contains("ac.in") && !email.contains("campus") && !Boolean.TRUE.equals(u.getCampusVerified())) {
                        suspicious = true;
                        reasons.append("Non-institutional email domain. ");
                    }

                    resp.setSuspicious(suspicious);
                    resp.setSuspiciousReason(reasons.toString().trim());

                    return resp;
                })
                .collect(Collectors.toList());
    }

    public AdminUserResponse getUserById(Long id) {
        ensureAdmin();
        User u = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + id));

        AdminUserResponse resp = AdminUserResponse.fromEntity(u);
        resp.setUploadCount(resourceRepository.findByUploaderIdOrderByCreatedAtDesc(u.getId()).size());
        resp.setExchangeCount(exchangeProposalRepository.findByProposerIdOrderByCreatedAtDesc(u.getId()).size() +
                exchangeProposalRepository.findByOwnerIdOrderByCreatedAtDesc(u.getId()).size());
        resp.setReportCount(reportRepository.countByReportedUserId(u.getId()));
        return resp;
    }

    @Transactional
    public AdminUserResponse updateUserVerification(Long userId, Boolean verified) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        target.setCampusVerified(Boolean.TRUE.equals(verified));
        User saved = userRepository.save(target);

        auditLogService.recordAction(admin, "ADMIN_USER_VERIFIED_TOGGLED", "USER", saved.getId(),
                "Target: " + saved.getEmail() + ", Campus Verified: " + saved.getCampusVerified());

        return getUserById(userId);
    }

    @Transactional
    public AdminUserResponse updateUserRole(Long userId, Role newRole) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        if (target.getId().equals(admin.getId()) && newRole != Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Administrator cannot demote their own account.");
        }

        Role oldRole = target.getRole();
        target.setRole(newRole);
        User saved = userRepository.save(target);

        auditLogService.recordAction(admin, "ADMIN_USER_ROLE_UPDATED", "USER", saved.getId(),
                "Target: " + saved.getEmail() + ", Old Role: " + oldRole + ", New Role: " + newRole);

        return getUserById(userId);
    }

    @Transactional
    public void deleteUnauthorizedStudent(Long userId) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();

        if (admin.getId().equals(userId)) {
            throw new IllegalArgumentException("You cannot delete your own administrator account.");
        }

        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        String targetName = target.getName();
        String targetEmail = target.getEmail();
        Role targetRole = target.getRole();
        Boolean wasVerified = target.getCampusVerified();

        // 1. Decouple audit logs where target is actor
        List<AuditLog> userLogs = auditLogRepository.findByActorId(userId);
        for (AuditLog log : userLogs) {
            log.setActor(null);
        }
        auditLogRepository.saveAll(userLogs);

        // 2. Delete user notifications & wishlists & favorites & reviews & comments
        notificationRepository.deleteByRecipientId(userId);
        wishlistRepository.deleteByUserId(userId);
        favoriteItemRepository.deleteByUserId(userId);
        reviewRepository.deleteByUserId(userId);
        discussionCommentRepository.deleteByAuthorId(userId);

        // 3. Delete borrow requests
        List<BorrowRequest> b1 = borrowRequestRepository.findByBorrowerId(userId);
        List<BorrowRequest> b2 = borrowRequestRepository.findByLenderId(userId);
        borrowRequestRepository.deleteAll(b1);
        borrowRequestRepository.deleteAll(b2);

        // 4. Delete exchange proposals
        List<ExchangeProposal> ep1 = exchangeProposalRepository.findByProposerIdOrderByCreatedAtDesc(userId);
        for (ExchangeProposal ep : ep1) {
            exchangeAuditLogRepository.deleteByExchangeProposalId(ep.getId());
            exchangeProposalRepository.delete(ep);
        }
        List<ExchangeProposal> ep2 = exchangeProposalRepository.findByOwnerIdOrderByCreatedAtDesc(userId);
        for (ExchangeProposal ep : ep2) {
            exchangeAuditLogRepository.deleteByExchangeProposalId(ep.getId());
            exchangeProposalRepository.delete(ep);
        }

        // 5. Clean reports
        List<Report> r1 = reportRepository.findByReporterId(userId);
        reportRepository.deleteAll(r1);
        List<Report> r2 = reportRepository.findByReportedUserId(userId);
        for (Report r : r2) {
            r.setReportedUser(null);
            reportRepository.save(r);
        }

        // 6. Delete resources uploaded by this unauthorized student
        List<ResourceItem> uploads = resourceRepository.findByUploaderIdOrderByCreatedAtDesc(userId);
        for (ResourceItem item : uploads) {
            // Delete wishlist & favorites referencing this item
            wishlistRepository.deleteAll(wishlistRepository.findByResourceId(item.getId()));
            favoriteItemRepository.deleteAll(favoriteItemRepository.findByResourceId(item.getId()));
            // Delete images
            resourceImageRepository.deleteAll(item.getImages());
            // Delete resource
            resourceRepository.delete(item);
        }

        // 7. Delete user
        userRepository.delete(target);

        // 8. Record audit log
        auditLogService.recordAction(admin, "ADMIN_DELETED_UNAUTHORIZED_STUDENT", "USER", userId,
                "Deleted student/user: " + targetName + " (" + targetEmail + "), Role: " + targetRole +
                        ", Was Campus Verified: " + wasVerified);
    }

    public PlatformAnalyticsResponse getPlatformAnalytics() {
        ensureAdmin();

        PlatformAnalyticsResponse res = new PlatformAnalyticsResponse();

        res.setTotalUsers(userRepository.count());
        res.setTotalStudents(userRepository.countByRole(Role.ROLE_STUDENT));
        res.setTotalFaculty(userRepository.countByRole(Role.ROLE_FACULTY));
        res.setTotalAdmins(userRepository.countByRole(Role.ROLE_ADMIN));

        res.setVerifiedUsers(userRepository.countByIsCampusVerified(true));
        res.setUnverifiedUsers(userRepository.countByIsCampusVerified(false));

        res.setTotalResources(resourceRepository.countByIsDeletedFalse());
        res.setApprovedResources(resourceRepository.countByVerificationStatusAndIsDeletedFalse(VerificationStatus.APPROVED));
        res.setPendingResources(resourceRepository.countByVerificationStatusAndIsDeletedFalse(VerificationStatus.PENDING));
        res.setRejectedResources(resourceRepository.countByVerificationStatusAndIsDeletedFalse(VerificationStatus.REJECTED));

        long totalDownloads = resourceRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .mapToLong(r -> r.getDownloadCount() != null ? r.getDownloadCount() : 0)
                .sum();
        res.setTotalDownloads(totalDownloads);

        List<ExchangeProposal.ExchangeStatus> activeStatuses = Arrays.asList(
                ExchangeProposal.ExchangeStatus.REQUESTED,
                ExchangeProposal.ExchangeStatus.PENDING,
                ExchangeProposal.ExchangeStatus.ACCEPTED,
                ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE,
                ExchangeProposal.ExchangeStatus.HANDOVER_PENDING,
                ExchangeProposal.ExchangeStatus.BORROWED
        );
        res.setTotalExchanges(exchangeProposalRepository.count());
        res.setActiveExchanges(exchangeProposalRepository.countByStatusIn(activeStatuses));
        res.setCompletedExchanges(exchangeProposalRepository.countByStatus(ExchangeProposal.ExchangeStatus.COMPLETED));

        List<ExchangeProposal> borrowedExchanges = exchangeProposalRepository.findByStatusOrderByCreatedAtDesc(ExchangeProposal.ExchangeStatus.BORROWED);
        res.setOverdueExchanges(borrowedExchanges.stream().filter(ep -> Boolean.TRUE.equals(ep.isOverdue())).count());

        res.setOpenReports(reportRepository.countByStatus(ReportStatus.OPEN));
        res.setResolvedReports(reportRepository.countByStatus(ReportStatus.RESOLVED));

        double avgScore = userRepository.findAll().stream()
                .mapToInt(u -> u.getTrustScore() != null ? u.getTrustScore() : 100)
                .average()
                .orElse(100.0);
        res.setAverageCampusTrustScore(Math.round(avgScore * 10.0) / 10.0);

        // Category distribution
        Map<String, Long> categoryMap = new HashMap<>();
        List<Object[]> catCounts = resourceRepository.countResourcesByCategory();
        for (Object[] row : catCounts) {
            if (row != null && row.length == 2 && row[0] != null) {
                categoryMap.put(row[0].toString(), (Long) row[1]);
            }
        }
        res.setCategoryDistribution(categoryMap);

        // Department distribution
        Map<String, Long> deptMap = new HashMap<>();
        List<Object[]> deptCounts = resourceRepository.countResourcesByDepartment();
        for (Object[] row : deptCounts) {
            if (row != null && row.length == 2 && row[0] != null) {
                deptMap.put(row[0].toString(), (Long) row[1]);
            }
        }
        res.setDepartmentDistribution(deptMap);

        // Recent audit logs
        List<AuditLog> recentLogs = auditLogRepository.findTop50ByOrderByTimestampDesc();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        List<PlatformAnalyticsResponse.AuditLogDto> auditDtos = recentLogs.stream().limit(15).map(al -> {
            String actorName = al.getActor() != null ? al.getActor().getName() : "System / Deleted User";
            String actorEmail = al.getActor() != null ? al.getActor().getEmail() : "N/A";
            String ts = al.getTimestamp() != null ? al.getTimestamp().format(dtf) : "";
            return new PlatformAnalyticsResponse.AuditLogDto(
                    al.getId(), actorName, actorEmail, al.getAction(), al.getEntityType(), al.getEntityId(), al.getMetadata(), ts
            );
        }).collect(Collectors.toList());
        res.setRecentAuditLogs(auditDtos);

        return res;
    }

    public List<ResourceResponse> getUploadsMonitoring(VerificationStatus status, String department, String search) {
        ensureAdmin();

        List<ResourceItem> items = resourceRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .filter(r -> {
                    if (status != null && r.getVerificationStatus() != status) return false;
                    if (department != null && !department.trim().isEmpty() && !department.equalsIgnoreCase(r.getDepartment())) return false;
                    if (search != null && !search.trim().isEmpty()) {
                        String s = search.trim().toLowerCase();
                        boolean tMatch = r.getTitle() != null && r.getTitle().toLowerCase().contains(s);
                        boolean cMatch = r.getCourseCode() != null && r.getCourseCode().toLowerCase().contains(s);
                        boolean uMatch = r.getUploader() != null && r.getUploader().getName() != null && r.getUploader().getName().toLowerCase().contains(s);
                        if (!tMatch && !cMatch && !uMatch) return false;
                    }
                    return true;
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());

        return items.stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public List<SuspiciousActivityDto> getSuspiciousActivities() {
        ensureAdmin();

        List<SuspiciousActivityDto> alerts = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime twentyFourHoursAgo = now.minusHours(24);

        // 1. Detect unverified users uploading resources or requesting loans
        List<User> unverifiedUsers = userRepository.findAll().stream()
                .filter(u -> !Boolean.TRUE.equals(u.getCampusVerified()))
                .collect(Collectors.toList());

        for (User u : unverifiedUsers) {
            List<ResourceItem> items = resourceRepository.findByUploaderIdOrderByCreatedAtDesc(u.getId());
            if (!items.isEmpty()) {
                alerts.add(new SuspiciousActivityDto(
                        "SUSP-UNVERIFIED-UPLOADER-" + u.getId(),
                        "UNVERIFIED_UPLOADER",
                        "HIGH",
                        "Unauthorized / Unverified Student Uploads",
                        "Student \"" + u.getName() + "\" (" + u.getEmail() + ") has " + items.size() +
                                " active resource upload(s) without verified campus identity credentials.",
                        "USER",
                        u.getId(),
                        u.getName(),
                        items.get(0).getCreatedAt(),
                        "Verify identity credentials or delete unauthorized student account."
                ));
            }
        }

        // 2. High-Frequency Rapid Uploads (Spam / Bot detection)
        Map<Long, List<ResourceItem>> userUploads = resourceRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .filter(r -> r.getCreatedAt().isAfter(twentyFourHoursAgo))
                .collect(Collectors.groupingBy(r -> r.getUploader().getId()));

        for (Map.Entry<Long, List<ResourceItem>> entry : userUploads.entrySet()) {
            if (entry.getValue().size() >= 3) {
                User u = entry.getValue().get(0).getUploader();
                alerts.add(new SuspiciousActivityDto(
                        "SUSP-RAPID-UPLOADS-" + u.getId(),
                        "RAPID_UPLOADS",
                        "MEDIUM",
                        "High-Frequency Upload Activity Spike",
                        "User \"" + u.getName() + "\" (" + u.getEmail() + ") uploaded " + entry.getValue().size() +
                                " academic resources within the last 24 hours.",
                        "USER",
                        u.getId(),
                        u.getName(),
                        entry.getValue().get(0).getCreatedAt(),
                        "Inspect uploaded files for duplicate spam or copyright policy violations."
                ));
            }
        }

        // 3. Low Trust Score User Activity
        List<User> lowTrustUsers = userRepository.findAll().stream()
                .filter(u -> u.getTrustScore() != null && u.getTrustScore() < 70)
                .collect(Collectors.toList());

        for (User u : lowTrustUsers) {
            alerts.add(new SuspiciousActivityDto(
                    "SUSP-LOW-TRUST-" + u.getId(),
                    "LOW_TRUST_ACTIVITY",
                    "MEDIUM",
                    "Low Campus Trust Score Account",
                    "Student \"" + u.getName() + "\" has a degraded trust score of " + u.getTrustScore() +
                            "/100 due to past overdue returns or condition penalties.",
                    "USER",
                    u.getId(),
                    u.getName(),
                    u.getCreatedAt(),
                    "Review student exchange history or contact student affairs advisor."
            ));
        }

        // 4. Open Copyright & Content Reports
        List<Report> openReports = reportRepository.findByStatusOrderByCreatedAtDesc(ReportStatus.OPEN);
        for (Report r : openReports) {
            String title = r.getReportedResource() != null ? r.getReportedResource().getTitle() : "Reported User " + (r.getReportedUser() != null ? r.getReportedUser().getName() : "");
            alerts.add(new SuspiciousActivityDto(
                    "SUSP-REPORT-" + r.getId(),
                    "OPEN_REPORT",
                    "HIGH",
                    "Flagged Academic Violation / Report #" + r.getId(),
                    "Reason: " + r.getReason() + " — \"" + r.getDescription() + "\"",
                    r.getReportedResource() != null ? "RESOURCE" : "USER",
                    r.getReportedResource() != null ? r.getReportedResource().getId() : (r.getReportedUser() != null ? r.getReportedUser().getId() : r.getId()),
                    title,
                    r.getCreatedAt(),
                    "Resolve grievance or initiate immediate resource quarantine."
            ));
        }

        // 5. Overdue Physical Equipment Exchanges
        List<ExchangeProposal> borrowedExchanges = exchangeProposalRepository.findByStatusOrderByCreatedAtDesc(ExchangeProposal.ExchangeStatus.BORROWED);
        for (ExchangeProposal ep : borrowedExchanges) {
            if (Boolean.TRUE.equals(ep.isOverdue())) {
                alerts.add(new SuspiciousActivityDto(
                        "SUSP-OVERDUE-EXCHANGE-" + ep.getId(),
                        "OVERDUE_EXCHANGE",
                        "HIGH",
                        "Overdue Physical Equipment: " + ep.getTargetItem().getTitle(),
                        "Borrower " + ep.getProposer().getName() + " has not returned equipment loaned from " +
                                ep.getOwner().getName() + ". Return due date was: " + ep.getDueDate(),
                        "EXCHANGE",
                        ep.getId(),
                        ep.getTargetItem().getTitle(),
                        ep.getDueDate() != null ? ep.getDueDate() : ep.getCreatedAt(),
                        "Dispatch overdue reminder notification or apply trust score deduction."
                ));
            }
        }

        // 6. Abnormally Large File Uploads (> 15 MB)
        List<ResourceItem> largeFiles = resourceRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .filter(r -> r.getFileSize() != null && r.getFileSize() > 15 * 1024 * 1024)
                .collect(Collectors.toList());

        for (ResourceItem item : largeFiles) {
            alerts.add(new SuspiciousActivityDto(
                    "SUSP-LARGE-FILE-" + item.getId(),
                    "ANOMALOUS_FILE",
                    "LOW",
                    "Large Attachment Size: " + item.getFileName(),
                    "Resource \"" + item.getTitle() + "\" contains a large file attachment of " +
                            String.format("%.1f MB", item.getFileSize() / (1024.0 * 1024.0)),
                    "RESOURCE",
                    item.getId(),
                    item.getTitle(),
                    item.getCreatedAt(),
                    "Verify file contents to ensure compliant storage utilization."
            ));
        }

        return alerts;
    }

    @Transactional
    public void resolveSuspiciousActivity(String activityId, String action, String notes) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();

        auditLogService.recordAction(admin, "SUSPICIOUS_ACTIVITY_ACTION", "SECURITY", null,
                "Activity ID: " + activityId + ", Action: " + action + ", Notes: " + (notes != null ? notes : "None"));
    }

    public List<com.passiton.dto.AccountDeletionRequestDto> getDeletionRequests(String status) {
        ensureAdmin();
        List<com.passiton.model.AccountDeletionRequest> list;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            list = accountDeletionRequestRepository.findByStatusOrderByCreatedAtDesc(status.trim().toUpperCase());
        } else {
            list = accountDeletionRequestRepository.findAllByOrderByCreatedAtDesc();
        }
        return list.stream().map(com.passiton.dto.AccountDeletionRequestDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public void approveDeletionRequest(Long requestId, String adminNotes) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();

        com.passiton.model.AccountDeletionRequest req = accountDeletionRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Account deletion request not found with ID: " + requestId));

        if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
            throw new IllegalStateException("Deletion request is already " + req.getStatus());
        }

        Long targetUserId = req.getUserId();

        // Perform clean user account deletion if user still exists
        if (userRepository.existsById(targetUserId)) {
            deleteUnauthorizedStudent(targetUserId);
        }

        req.setStatus("APPROVED");
        req.setAdminNotes(adminNotes != null ? adminNotes.trim() : "Approved and account deleted by admin.");
        req.setResolvedAt(LocalDateTime.now());
        accountDeletionRequestRepository.save(req);

        auditLogService.recordAction(admin, "ADMIN_APPROVED_ACCOUNT_DELETION", "USER", targetUserId,
                "Approved deletion request #" + requestId + " for user " + req.getUserEmail() + " (" + req.getUserRole() + ")");
    }

    @Transactional
    public void rejectDeletionRequest(Long requestId, String adminNotes) {
        ensureAdmin();
        User admin = authService.getCurrentAuthenticatedUser();

        com.passiton.model.AccountDeletionRequest req = accountDeletionRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Account deletion request not found with ID: " + requestId));

        if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
            throw new IllegalStateException("Deletion request is already " + req.getStatus());
        }

        req.setStatus("REJECTED");
        req.setAdminNotes(adminNotes != null ? adminNotes.trim() : "Rejected by admin.");
        req.setResolvedAt(LocalDateTime.now());
        accountDeletionRequestRepository.save(req);

        // Reset user's deletion requested status
        userRepository.findById(req.getUserId()).ifPresent(u -> {
            u.setDeletionRequested(false);
            u.setDeletionReason(null);
            u.setDeletionRequestedAt(null);
            userRepository.save(u);
        });

        auditLogService.recordAction(admin, "ADMIN_REJECTED_ACCOUNT_DELETION", "USER", req.getUserId(),
                "Rejected deletion request #" + requestId + " for user " + req.getUserEmail() + ". Reason: " + adminNotes);
    }
}
