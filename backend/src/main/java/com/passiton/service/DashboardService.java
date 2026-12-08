package com.passiton.service;

import com.passiton.dto.AdminDashboardResponse;
import com.passiton.dto.ExchangeResponse;
import com.passiton.dto.FacultyDashboardResponse;
import com.passiton.dto.ReputationResponse;
import com.passiton.dto.StudentDashboardResponse;
import com.passiton.model.*;
import com.passiton.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ResourceItemRepository resourceRepository;
    private final ExchangeProposalRepository exchangeProposalRepository;
    private final NotificationRepository notificationRepository;
    private final WishlistRepository wishlistRepository;
    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final ReputationService reputationService;
    private final AuthService authService;

    public DashboardService(ResourceItemRepository resourceRepository,
                            ExchangeProposalRepository exchangeProposalRepository,
                            NotificationRepository notificationRepository,
                            WishlistRepository wishlistRepository,
                            ReportRepository reportRepository,
                            UserRepository userRepository,
                            ReputationService reputationService,
                            AuthService authService) {
        this.resourceRepository = resourceRepository;
        this.exchangeProposalRepository = exchangeProposalRepository;
        this.notificationRepository = notificationRepository;
        this.wishlistRepository = wishlistRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.reputationService = reputationService;
        this.authService = authService;
    }

    public StudentDashboardResponse getStudentDashboard() {
        User user = authService.getCurrentAuthenticatedUser();

        StudentDashboardResponse res = new StudentDashboardResponse();

        // 1. Total listed resources by this student
        List<ResourceItem> myResources = resourceRepository.findByUploaderIdAndIsDeletedFalseOrderByCreatedAtDesc(user.getId());
        res.setTotalListedResources(myResources.size());

        // 2. Active exchange requests (sent or received in REQUESTED, ACCEPTED, READY_FOR_EXCHANGE, HANDOVER_PENDING)
        List<ExchangeProposal.ExchangeStatus> activeStatuses = Arrays.asList(
                ExchangeProposal.ExchangeStatus.REQUESTED,
                ExchangeProposal.ExchangeStatus.PENDING,
                ExchangeProposal.ExchangeStatus.ACCEPTED,
                ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE,
                ExchangeProposal.ExchangeStatus.HANDOVER_PENDING
        );
        long activeSent = exchangeProposalRepository.countByProposerIdAndStatusIn(user.getId(), activeStatuses);
        long activeReceived = exchangeProposalRepository.countByOwnerIdAndStatusIn(user.getId(), activeStatuses);
        res.setActiveExchangeRequests(activeSent + activeReceived);

        // 3. Resources currently borrowed
        long borrowedCount = exchangeProposalRepository.countByProposerIdAndStatus(user.getId(), ExchangeProposal.ExchangeStatus.BORROWED);
        res.setResourcesCurrentlyBorrowed(borrowedCount);

        // 4. Overdue resources
        List<ExchangeProposal> sentBorrowed = exchangeProposalRepository.findByProposerIdOrderByCreatedAtDesc(user.getId());
        long overdue = sentBorrowed.stream()
                .filter(ep -> ep.getStatus() == ExchangeProposal.ExchangeStatus.BORROWED && Boolean.TRUE.equals(ep.isOverdue()))
                .count();
        res.setOverdueResources(overdue);

        // 5. Completed exchanges
        long completedProposer = exchangeProposalRepository.countByProposerIdAndStatus(user.getId(), ExchangeProposal.ExchangeStatus.COMPLETED);
        long completedOwner = exchangeProposalRepository.countByOwnerIdAndStatus(user.getId(), ExchangeProposal.ExchangeStatus.COMPLETED);
        res.setCompletedExchanges(completedProposer + completedOwner);

        // 6. Wishlist count
        res.setWishlistCount(wishlistRepository.countByUserId(user.getId()));

        // 7. Unread notifications
        res.setUnreadNotifications(notificationRepository.countByRecipientIdAndIsReadFalse(user.getId()));

        // 8. Reputation & Rating
        ReputationResponse rep = reputationService.getUserReputation(user.getId());
        res.setAverageRating(rep.getAverageRating());
        res.setReputationScore(rep.getReputationScore());

        return res;
    }

    public FacultyDashboardResponse getFacultyDashboard() {
        User user = authService.getCurrentAuthenticatedUser();
        if (user.getRole() != Role.ROLE_FACULTY && user.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Access restricted to faculty and administration.");
        }

        FacultyDashboardResponse res = new FacultyDashboardResponse();

        // 1. Resources waiting for verification
        res.setResourcesWaitingVerification(resourceRepository.countByVerificationStatusAndIsDeletedFalse(VerificationStatus.PENDING));

        // 2. Active exchanges across the platform
        List<ExchangeProposal.ExchangeStatus> activeStatuses = Arrays.asList(
                ExchangeProposal.ExchangeStatus.REQUESTED,
                ExchangeProposal.ExchangeStatus.PENDING,
                ExchangeProposal.ExchangeStatus.ACCEPTED,
                ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE,
                ExchangeProposal.ExchangeStatus.HANDOVER_PENDING,
                ExchangeProposal.ExchangeStatus.BORROWED
        );
        res.setActiveExchanges(exchangeProposalRepository.countByStatusIn(activeStatuses));

        // 3. Department resource count
        String dept = user.getDepartment();
        if (dept != null && !dept.trim().isEmpty()) {
            res.setDepartmentResourceCount(resourceRepository.countByDepartmentAndIsDeletedFalse(dept));
        } else {
            res.setDepartmentResourceCount(resourceRepository.countByIsDeletedFalse());
        }

        // 4. Open reports
        res.setOpenReports(reportRepository.countByStatus(ReportStatus.OPEN));

        // 5. Overdue exchanges
        List<ExchangeProposal> borrowedExchanges = exchangeProposalRepository.findByStatusOrderByCreatedAtDesc(ExchangeProposal.ExchangeStatus.BORROWED);
        long overdueCount = borrowedExchanges.stream().filter(ep -> Boolean.TRUE.equals(ep.isOverdue())).count();
        res.setOverdueExchanges(overdueCount);

        // 6. Recent activity (top 10 recent proposals)
        List<ExchangeProposal> recent = exchangeProposalRepository.findTop10ByOrderByCreatedAtDesc();
        res.setRecentActivity(recent.stream().map(ExchangeResponse::fromEntity).collect(Collectors.toList()));

        return res;
    }

    public AdminDashboardResponse getAdminDashboard() {
        User user = authService.getCurrentAuthenticatedUser();
        if (user.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Access restricted to administrators.");
        }

        AdminDashboardResponse res = new AdminDashboardResponse();

        // 1. User metrics
        res.setTotalUsers(userRepository.count());
        res.setTotalStudents(userRepository.countByRole(Role.ROLE_STUDENT));
        res.setTotalFaculty(userRepository.countByRole(Role.ROLE_FACULTY));

        // 2. Resource metrics
        res.setTotalResources(resourceRepository.countByIsDeletedFalse());

        // 3. Exchange metrics
        List<ExchangeProposal.ExchangeStatus> activeStatuses = Arrays.asList(
                ExchangeProposal.ExchangeStatus.REQUESTED,
                ExchangeProposal.ExchangeStatus.PENDING,
                ExchangeProposal.ExchangeStatus.ACCEPTED,
                ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE,
                ExchangeProposal.ExchangeStatus.HANDOVER_PENDING,
                ExchangeProposal.ExchangeStatus.BORROWED
        );
        res.setActiveExchanges(exchangeProposalRepository.countByStatusIn(activeStatuses));
        res.setCompletedExchanges(exchangeProposalRepository.countByStatus(ExchangeProposal.ExchangeStatus.COMPLETED));

        // 4. Open reports
        res.setOpenReports(reportRepository.countByStatus(ReportStatus.OPEN));

        // 5. Resource categories breakdown
        Map<String, Long> categoryMap = new HashMap<>();
        List<Object[]> catCounts = resourceRepository.countResourcesByCategory();
        for (Object[] row : catCounts) {
            if (row != null && row.length == 2 && row[0] != null) {
                categoryMap.put(row[0].toString(), (Long) row[1]);
            }
        }
        res.setResourceCategories(categoryMap);

        // 6. Department statistics
        Map<String, Long> deptMap = new HashMap<>();
        List<Object[]> deptCounts = resourceRepository.countResourcesByDepartment();
        for (Object[] row : deptCounts) {
            if (row != null && row.length == 2 && row[0] != null) {
                deptMap.put(row[0].toString(), (Long) row[1]);
            }
        }
        res.setDepartmentStatistics(deptMap);

        return res;
    }
}
