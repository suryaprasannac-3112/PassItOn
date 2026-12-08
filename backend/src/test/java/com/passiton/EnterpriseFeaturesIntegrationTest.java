package com.passiton;

import com.passiton.dto.*;
import com.passiton.model.*;
import com.passiton.repository.*;
import com.passiton.security.UserDetailsImpl;
import com.passiton.service.*;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SpringBootTest
@ActiveProfiles("dev")
@Transactional
public class EnterpriseFeaturesIntegrationTest {

    @Autowired
    private ResourceService resourceService;

    @Autowired
    private ExchangeService exchangeService;

    @Autowired
    private WishlistService wishlistService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ReportService reportService;

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private ReputationService reputationService;

    @Autowired
    private ResourceItemRepository resourceItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminService adminService;

    private User student;
    private User faculty;
    private User admin;
    private ResourceItem sampleBook;

    @BeforeEach
    void setUp() {
        student = userRepository.findByEmail("student@campus.edu")
                .orElseThrow(() -> new IllegalStateException("Student test user not found"));
        faculty = userRepository.findByEmail("faculty@campus.edu")
                .orElseThrow(() -> new IllegalStateException("Faculty test user not found"));

        admin = userRepository.findByEmail("admin@campus.edu").orElseGet(() -> {
            User u = new User();
            u.setName("Campus Admin");
            u.setEmail("admin@campus.edu");
            u.setPassword("encoded_pass");
            u.setDepartment("Administration");
            u.setRole(Role.ROLE_ADMIN);
            u.setTrustScore(100);
            return userRepository.save(u);
        });

        sampleBook = new ResourceItem();
        sampleBook.setTitle("Operating Systems Concepts (Silberschatz)");
        sampleBook.setDescription("Standard Dinosaur OS textbook 10th edition.");
        sampleBook.setCourseCode("CS301");
        sampleBook.setDepartment("CSE");
        sampleBook.setCategory(ResourceCategory.TEXTBOOK);
        sampleBook.setListingType(ListingType.PHYSICAL_EXCHANGE);
        sampleBook.setConditionStatus(ItemCondition.LIKE_NEW);
        sampleBook.setAvailability(AvailabilityStatus.AVAILABLE);
        sampleBook.setVerificationStatus(VerificationStatus.APPROVED);
        sampleBook.setVisibility(ResourceVisibility.CAMPUS);
        sampleBook.setUploader(faculty);
        sampleBook = resourceItemRepository.save(sampleBook);
    }

    private void authenticateAs(User user) {
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities())
        );
    }

    // 1. RESOURCE SEARCH & FILTERING (Pageable, Specification)
    @Test
    void testResourceSearchAndPageableFiltering() {
        authenticateAs(student);

        // Search by title keyword with Pageable
        Page<ResourceResponse> results = resourceService.searchResources(
                "Operating", ResourceCategory.TEXTBOOK, "CSE", ItemCondition.LIKE_NEW,
                AvailabilityStatus.AVAILABLE, true, ListingType.PHYSICAL_EXCHANGE,
                PageRequest.of(0, 10)
        );

        Assertions.assertNotNull(results);
        Assertions.assertTrue(results.getTotalElements() >= 1);
        Assertions.assertTrue(results.getContent().stream()
                .anyMatch(r -> r.getTitle().contains("Operating Systems Concepts")));
    }

    // 2. WISHLIST: Add, Duplicate Prevention, Removal, and Availability Notification
    @Test
    void testWishlistLifecycleAndAvailabilityAlert() {
        authenticateAs(student);

        // Add to wishlist
        WishlistResponse added = wishlistService.addToWishlist(sampleBook.getId());
        Assertions.assertNotNull(added);
        Assertions.assertEquals(sampleBook.getId(), added.getResource().getId());

        // Duplicate addition should be idempotent
        WishlistResponse dup = wishlistService.addToWishlist(sampleBook.getId());
        Assertions.assertEquals(added.getId(), dup.getId());

        // Verify retrieval
        List<WishlistResponse> wishlist = wishlistService.getMyWishlist();
        Assertions.assertTrue(wishlist.stream().anyMatch(w -> w.getResource().getId().equals(sampleBook.getId())));

        // Notify wishlist subscribers when resource becomes available
        wishlistService.notifyWishlistSubscribers(sampleBook.getId());
        long unreadCount = notificationService.getUnreadCount();
        Assertions.assertTrue(unreadCount >= 1);

        // Remove from wishlist
        wishlistService.removeFromWishlist(sampleBook.getId());
        List<WishlistResponse> afterDelete = wishlistService.getMyWishlist();
        Assertions.assertFalse(afterDelete.stream().anyMatch(w -> w.getResource().getId().equals(sampleBook.getId())));
    }

    // 3. NOTIFICATION SYSTEM: Fetch, Read, Read-All, Unread-Count
    @Test
    void testNotificationServiceWorkflow() {
        authenticateAs(student);

        Notification notif = notificationService.sendNotification(
                student,
                "Campus Event",
                "Library exchange meetups happening today at 4pm.",
                NotificationType.GENERAL,
                null,
                null
        );
        Assertions.assertNotNull(notif);

        long unread = notificationService.getUnreadCount();
        Assertions.assertTrue(unread >= 1);

        NotificationResponse updated = notificationService.markAsRead(notif.getId());
        Assertions.assertTrue(updated.isRead());

        notificationService.markAllAsRead();
        Assertions.assertEquals(0, notificationService.getUnreadCount());
    }

    // 4. DUE DATE, RETURN TRACKING & QR EXCHANGE VERIFICATION (Phase 2)
    @Test
    void testQrVerificationAndBorrowReturnLifecycle() {
        // Step 1: Propose exchange (as student)
        authenticateAs(student);
        ExchangeProposalDto dto = new ExchangeProposalDto();
        dto.setTargetItemId(sampleBook.getId());
        dto.setOfferedTitle("Computer Networks (Tanenbaum)");
        dto.setOfferedCondition(ItemCondition.GOOD);
        dto.setBorrowDays(7);

        ExchangeResponse proposal = exchangeService.proposeExchange(dto);
        Assertions.assertNotNull(proposal);
        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.REQUESTED, proposal.getStatus());

        // Step 2: Accept exchange (as faculty owner)
        authenticateAs(faculty);
        ExchangeResponse accepted = exchangeService.acceptExchange(proposal.getId(), new ExchangeAcceptRequest("Campus Tech Hub"));
        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE, accepted.getStatus());
        Assertions.assertNotNull(accepted.getQrVerificationToken());
        Assertions.assertFalse(accepted.isQrTokenUsed());

        // Resource is now RESERVED
        ResourceItem reserved = resourceItemRepository.findById(sampleBook.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.RESERVED, reserved.getAvailability());

        // Step 3: Verify collection via QR token (Single-use token)
        authenticateAs(student);
        ExchangeResponse collected = exchangeService.verifyCollection(proposal.getId(), accepted.getQrVerificationToken());
        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.BORROWED, collected.getStatus());
        Assertions.assertNotNull(collected.getBorrowedAt());
        Assertions.assertNotNull(collected.getDueDate());
        Assertions.assertTrue(collected.isQrTokenUsed());

        // Resource is now BORROWED
        ResourceItem borrowed = resourceItemRepository.findById(sampleBook.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.BORROWED, borrowed.getAvailability());

        // Replay attack prevention: Re-verifying the same token must fail
        Assertions.assertThrows(IllegalStateException.class, () ->
                exchangeService.verifyCollection(proposal.getId(), accepted.getQrVerificationToken())
        );

        // Step 4: Return resource
        ExchangeResponse returned = exchangeService.returnExchange(proposal.getId());
        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.COMPLETED, returned.getStatus());
        Assertions.assertNotNull(returned.getReturnedAt());

        // Resource availability restored to AVAILABLE
        ResourceItem restored = resourceItemRepository.findById(sampleBook.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.AVAILABLE, restored.getAvailability());
    }

    // 5. REPORTING FUNCTIONALITY & ANTI-SPAM (Phase 3)
    @Test
    void testReportingAndModerationWorkflow() {
        authenticateAs(student);

        ReportCreateRequest req = new ReportCreateRequest();
        req.setReportedResourceId(sampleBook.getId());
        req.setReason(ReportReason.INAPPROPRIATE_RESOURCE);
        req.setDescription("Suspicious or damaged listing.");

        ReportResponse report = reportService.createReport(req);
        Assertions.assertNotNull(report);
        Assertions.assertEquals(ReportStatus.OPEN, report.getStatus());

        // Duplicate report prevention
        Assertions.assertThrows(IllegalStateException.class, () -> reportService.createReport(req));

        // Faculty resolves report
        authenticateAs(faculty);
        ReportResolveRequest resolveReq = new ReportResolveRequest(ReportStatus.RESOLVED, "Inspected and confirmed.");
        ReportResponse resolved = reportService.resolveReport(report.getId(), resolveReq);
        Assertions.assertEquals(ReportStatus.RESOLVED, resolved.getStatus());
    }

    // 6. FACULTY RESOURCE VERIFICATION (Phase 3)
    @Test
    void testFacultyVerificationWorkflow() {
        // Student creates unverified resource listing
        authenticateAs(student);
        ResourceItem studentItem = new ResourceItem();
        studentItem.setTitle("Student Linear Algebra Notes");
        studentItem.setCourseCode("MATH201");
        studentItem.setDepartment("Math");
        studentItem.setCategory(ResourceCategory.LECTURE_NOTES);
        studentItem.setListingType(ListingType.DIGITAL_DOWNLOAD);
        studentItem.setAvailability(AvailabilityStatus.AVAILABLE);
        studentItem.setVerificationStatus(VerificationStatus.PENDING);
        studentItem.setVisibility(ResourceVisibility.CAMPUS);
        studentItem.setUploader(student);
        studentItem = resourceItemRepository.save(studentItem);

        // Student searches should NOT see pending listings from other students in public view
        // Faculty verifies the listing
        authenticateAs(faculty);
        ResourceVerifyRequest verifyReq = new ResourceVerifyRequest(VerificationStatus.APPROVED, "Verified clean notes.");
        ResourceResponse approved = resourceService.verifyResource(studentItem.getId(), verifyReq);

        Assertions.assertEquals(VerificationStatus.APPROVED, approved.getVerificationStatus());
        Assertions.assertEquals(faculty.getName(), approved.getVerifiedByName());
    }

    // 7. DASHBOARDS (Student, Faculty, Admin metrics)
    @Test
    void testRoleSegregatedDashboards() {
        authenticateAs(student);
        StudentDashboardResponse studentDash = dashboardService.getStudentDashboard();
        Assertions.assertNotNull(studentDash);

        authenticateAs(faculty);
        FacultyDashboardResponse facultyDash = dashboardService.getFacultyDashboard();
        Assertions.assertNotNull(facultyDash);

        authenticateAs(admin);
        AdminDashboardResponse adminDash = dashboardService.getAdminDashboard();
        Assertions.assertNotNull(adminDash);
        Assertions.assertTrue(adminDash.getTotalUsers() >= 2);
    }

    // 8. RECOMMENDATION SERVICE (Rule-based scoring)
    @Test
    void testRecommendationsEngine() {
        authenticateAs(student);
        List<ResourceResponse> recommendations = recommendationService.getRecommendations(5);
        Assertions.assertNotNull(recommendations);
        Assertions.assertFalse(recommendations.isEmpty());
    }

    // 9. REPUTATION SYSTEM (Transparent scoring)
    @Test
    void testUserReputationScoreCalculation() {
        ReputationResponse rep = reputationService.getUserReputation(student.getId());
        Assertions.assertNotNull(rep);
        Assertions.assertTrue(rep.getReputationScore() >= 0 && rep.getReputationScore() <= 100);
        Assertions.assertNotNull(rep.getCalculationExplanation());
    }

    // 10. SECURITY & RBAC ENFORCEMENT
    @Test
    void testRbacRestrictions() {
        // Student cannot access faculty dashboard
        authenticateAs(student);
        Assertions.assertThrows(AccessDeniedException.class, () -> dashboardService.getFacultyDashboard());

        // Student cannot access admin dashboard
        Assertions.assertThrows(AccessDeniedException.class, () -> dashboardService.getAdminDashboard());

        // Faculty cannot access admin dashboard
        authenticateAs(faculty);
        Assertions.assertThrows(AccessDeniedException.class, () -> dashboardService.getAdminDashboard());

        // Student cannot verify resource listings
        authenticateAs(student);
        ResourceVerifyRequest verifyReq = new ResourceVerifyRequest(VerificationStatus.APPROVED, "Unauthorized attempt");
        Assertions.assertThrows(AccessDeniedException.class, () -> resourceService.verifyResource(sampleBook.getId(), verifyReq));

        // User cannot delete someone else's resource
        Assertions.assertThrows(AccessDeniedException.class, () -> resourceService.deleteResource(sampleBook.getId()));
    }

    // 11. ADMIN USER MANAGEMENT & UNAUTHORIZED STUDENT REMOVAL
    @Test
    void testAdminUserManagementAndUnauthorizedStudentDeletion() {
        authenticateAs(admin);

        // Fetch users
        List<AdminUserResponse> users = adminService.getUsers(null, null, null, null);
        Assertions.assertFalse(users.isEmpty());

        // Create a temporary unauthorized student with an unverified resource
        User unauthorizedStudent = new User();
        unauthorizedStudent.setName("Fake Enrolled Student");
        unauthorizedStudent.setEmail("fake_student_999@campus.edu");
        unauthorizedStudent.setPassword("secret");
        unauthorizedStudent.setDepartment("Architecture");
        unauthorizedStudent.setRole(Role.ROLE_STUDENT);
        unauthorizedStudent.setCampusVerified(false);
        unauthorizedStudent.setTrustScore(40);
        unauthorizedStudent = userRepository.save(unauthorizedStudent);

        ResourceItem fakeItem = new ResourceItem();
        fakeItem.setTitle("Unverified Spam Guide");
        fakeItem.setCourseCode("ARCH101");
        fakeItem.setDepartment("Architecture");
        fakeItem.setCategory(ResourceCategory.STUDY_GUIDE);
        fakeItem.setListingType(ListingType.DIGITAL_DOWNLOAD);
        fakeItem.setAvailability(AvailabilityStatus.AVAILABLE);
        fakeItem.setVerificationStatus(VerificationStatus.PENDING);
        fakeItem.setVisibility(ResourceVisibility.CAMPUS);
        fakeItem.setUploader(unauthorizedStudent);
        fakeItem = resourceItemRepository.save(fakeItem);

        // Admin toggles campus verification
        AdminUserResponse updatedVer = adminService.updateUserVerification(unauthorizedStudent.getId(), true);
        Assertions.assertTrue(updatedVer.isCampusVerified());

        // Admin deletes unauthorized student (cascading cleanup)
        adminService.deleteUnauthorizedStudent(unauthorizedStudent.getId());

        // Verify student and their resource were removed
        Assertions.assertTrue(userRepository.findById(unauthorizedStudent.getId()).isEmpty());
        Assertions.assertTrue(resourceItemRepository.findById(fakeItem.getId()).isEmpty());
    }

    // 12. ADMIN PLATFORM ANALYTICS & MONITORING
    @Test
    void testAdminPlatformAnalyticsAndMonitoring() {
        authenticateAs(admin);

        PlatformAnalyticsResponse analytics = adminService.getPlatformAnalytics();
        Assertions.assertNotNull(analytics);
        Assertions.assertTrue(analytics.getTotalUsers() >= 2);
        Assertions.assertTrue(analytics.getTotalResources() >= 1);
        Assertions.assertNotNull(analytics.getCategoryDistribution());
        Assertions.assertNotNull(analytics.getDepartmentDistribution());

        // Monitoring uploads
        List<ResourceResponse> uploads = adminService.getUploadsMonitoring(null, null, null);
        Assertions.assertNotNull(uploads);
        Assertions.assertFalse(uploads.isEmpty());
    }

    // 13. ADMIN SUSPICIOUS ACTIVITY HEURISTIC ENGINE
    @Test
    void testAdminSuspiciousActivityDetection() {
        authenticateAs(admin);

        List<SuspiciousActivityDto> activities = adminService.getSuspiciousActivities();
        Assertions.assertNotNull(activities);
    }
}
