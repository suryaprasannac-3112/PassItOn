package com.passiton.service;

import com.passiton.dto.BorrowRequestDto;
import com.passiton.dto.BorrowResponse;
import com.passiton.dto.ReturnInspectionRequest;
import com.passiton.model.*;
import com.passiton.repository.BorrowRequestRepository;
import com.passiton.repository.ConditionAuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BorrowStateMachineService {

    private final BorrowRequestRepository borrowRepository;
    private final ConditionAuditLogRepository conditionAuditLogRepository;
    private final ResourceService resourceService;
    private final AuthService authService;
    private final TrustScoreService trustScoreService;
    private final NotificationService notificationService;
    private final SecureRandom secureRandom = new SecureRandom();

    public BorrowStateMachineService(BorrowRequestRepository borrowRepository,
            ConditionAuditLogRepository conditionAuditLogRepository,
            ResourceService resourceService,
            AuthService authService,
            TrustScoreService trustScoreService,
            NotificationService notificationService) {
        this.borrowRepository = borrowRepository;
        this.conditionAuditLogRepository = conditionAuditLogRepository;
        this.resourceService = resourceService;
        this.authService = authService;
        this.trustScoreService = trustScoreService;
        this.notificationService = notificationService;
    }

    private String generateOtp() {
        int code = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(code);
    }

    @Transactional
    public BorrowResponse requestBorrow(BorrowRequestDto dto) {
        User borrower = authService.getCurrentAuthenticatedUser();
        ResourceItem item = resourceService.getResourceEntityById(dto.getResourceItemId());

        if (item.getUploader().getId().equals(borrower.getId())) {
            throw new IllegalArgumentException("You cannot borrow your own listed resource.");
        }

        if (item.getAvailability() != AvailabilityStatus.AVAILABLE) {
            throw new IllegalStateException("Resource is currently not available for borrowing.");
        }

        if (!trustScoreService.canBorrowResource(borrower, item)) {
            throw new IllegalStateException("Borrower trust score of " + borrower.getTrustScore() +
                    " does not meet the minimum requirement (75) to borrow laboratory hardware.");
        }

        BorrowRequest request = new BorrowRequest();
        request.setResourceItem(item);
        request.setBorrower(borrower);
        request.setLender(item.getUploader());
        request.setRequestMessage(dto.getRequestMessage());
        request.setBorrowDays(dto.getBorrowDays() != null ? dto.getBorrowDays() : 7);
        request.setStatus(BorrowStatus.REQUESTED);

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                item.getUploader(),
                "New Borrow Request",
                borrower.getName() + " requested to borrow \"" + item.getTitle() + "\" for " + request.getBorrowDays() + " days.",
                NotificationType.GENERAL,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse approveBorrow(Long borrowRequestId) {
        User lender = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getLender().getId().equals(lender.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the item lender can approve this request.");
        }

        if (request.getStatus() != BorrowStatus.REQUESTED) {
            throw new IllegalStateException("Cannot approve request in current status: " + request.getStatus());
        }

        request.setStatus(BorrowStatus.HANDOVER_PENDING);
        request.setApprovedAt(LocalDateTime.now());
        // Generate handover OTP (held by borrower, given to lender at physical exchange)
        request.setHandoverOtp(generateOtp());

        resourceService.updateResourceAvailability(request.getResourceItem().getId(), AvailabilityStatus.RESERVED);

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getBorrower(),
                "Borrow Request Approved!",
                "Your borrow request for \"" + request.getResourceItem().getTitle() + "\" has been approved by " + lender.getName() + ". Share your 6-digit OTP (" + request.getHandoverOtp() + ") upon physical handover.",
                NotificationType.RESOURCE_RESERVED,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse verifyHandover(Long borrowRequestId, String enteredOtp) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getLender().getId().equals(currentUser.getId()) &&
                !request.getBorrower().getId().equals(currentUser.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You are not part of this exchange transaction.");
        }

        if (request.getStatus() != BorrowStatus.HANDOVER_PENDING) {
            throw new IllegalStateException("Item is not pending handover verification.");
        }

        if (!request.getHandoverOtp().equals(enteredOtp.trim())) {
            throw new IllegalArgumentException("Invalid 6-digit handover verification OTP.");
        }

        // OTP verified! State transition: HANDOVER_PENDING -> BORROWED
        request.setStatus(BorrowStatus.BORROWED);
        LocalDateTime now = LocalDateTime.now();
        request.setHandoverDate(now);
        request.setExpectedReturnDate(now.plusDays(request.getBorrowDays()));
        // Generate return OTP for future safe return
        request.setReturnOtp(generateOtp());

        resourceService.updateResourceAvailability(request.getResourceItem().getId(), AvailabilityStatus.BORROWED);

        // Record initial condition audit log
        ConditionAuditLog auditLog = new ConditionAuditLog();
        auditLog.setBorrowRequest(request);
        auditLog.setInspector(currentUser);
        auditLog.setInspectionStage(ConditionAuditLog.InspectionStage.HANDOVER_OUTBOUND);
        auditLog.setConditionGrade(request.getResourceItem().getConditionStatus());
        auditLog.setNotes("Verified physical handover via 6-digit mutual OTP token.");
        auditLog.setDamageFlag(false);
        conditionAuditLogRepository.save(auditLog);

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getBorrower(),
                "Borrow Handover Confirmed",
                "Physical handover of \"" + request.getResourceItem().getTitle() + "\" confirmed. Due by " + (request.getExpectedReturnDate() != null ? request.getExpectedReturnDate().toLocalDate() : "agreed return date") + ".",
                NotificationType.RESOURCE_COLLECTED,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse initiateReturn(Long borrowRequestId) {
        User borrower = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getBorrower().getId().equals(borrower.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the borrower can initiate return.");
        }

        if (request.getStatus() != BorrowStatus.BORROWED) {
            throw new IllegalStateException("Cannot initiate return from status: " + request.getStatus());
        }

        request.setStatus(BorrowStatus.RETURN_INITIATED);
        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getLender(),
                "Borrow Return Initiated",
                borrower.getName() + " has initiated return for \"" + request.getResourceItem().getTitle() + "\". Meet to inspect condition and enter the return OTP.",
                NotificationType.GENERAL,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse confirmReturnAndInspect(Long borrowRequestId, ReturnInspectionRequest inspection) {
        User lender = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getLender().getId().equals(lender.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the lender can inspect and confirm receipt of return.");
        }

        if (request.getStatus() != BorrowStatus.RETURN_INITIATED && request.getStatus() != BorrowStatus.BORROWED) {
            throw new IllegalStateException("Cannot confirm return for request in status: " + request.getStatus());
        }

        if (!request.getReturnOtp().equals(inspection.getReturnOtp().trim())) {
            throw new IllegalArgumentException("Invalid 6-digit return confirmation OTP.");
        }

        // Confirmed return!
        LocalDateTime returnTime = LocalDateTime.now();
        request.setActualReturnDate(returnTime);
        request.setStatus(BorrowStatus.RETURNED);

        resourceService.updateResourceAvailability(request.getResourceItem().getId(), AvailabilityStatus.AVAILABLE);

        // Update item condition if changed
        if (inspection.getConditionGrade() != null) {
            request.getResourceItem().setConditionStatus(inspection.getConditionGrade());
        }

        // Record condition audit log
        ConditionAuditLog audit = new ConditionAuditLog();
        audit.setBorrowRequest(request);
        audit.setInspector(lender);
        audit.setInspectionStage(ConditionAuditLog.InspectionStage.RETURN_INBOUND);
        audit.setConditionGrade(inspection.getConditionGrade());
        audit.setNotes(inspection.getNotes() != null ? inspection.getNotes() : "Return inspected and confirmed.");
        audit.setDamageFlag(Boolean.TRUE.equals(inspection.getDamageFlag()));
        conditionAuditLogRepository.save(audit);

        // Trust score update
        boolean onTime = request.getExpectedReturnDate() == null
                || returnTime.isBefore(request.getExpectedReturnDate().plusHours(12));
        trustScoreService.recordCompletedBorrow(request.getBorrower(), onTime,
                Boolean.TRUE.equals(inspection.getDamageFlag()));

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getBorrower(),
                "Borrow Return Completed",
                "The return of \"" + request.getResourceItem().getTitle() + "\" has been inspected and confirmed by " + lender.getName() + ". Campus trust score updated!",
                NotificationType.RESOURCE_RETURNED,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse rejectBorrow(Long borrowRequestId, String reason) {
        User lender = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getLender().getId().equals(lender.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the lender can reject this request.");
        }

        request.setStatus(BorrowStatus.REJECTED);
        request.setRejectionReason(reason);
        resourceService.updateResourceAvailability(request.getResourceItem().getId(), AvailabilityStatus.AVAILABLE);

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getBorrower(),
                "Borrow Request Declined",
                "Your borrow request for \"" + request.getResourceItem().getTitle() + "\" was declined by " + lender.getName() + (reason != null && !reason.isBlank() ? ": " + reason : "."),
                NotificationType.GENERAL,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    @Transactional
    public BorrowResponse cancelBorrow(Long borrowRequestId) {
        User borrower = authService.getCurrentAuthenticatedUser();
        BorrowRequest request = getBorrowRequestEntity(borrowRequestId);

        if (!request.getBorrower().getId().equals(borrower.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the borrower can cancel this request.");
        }

        if (request.getStatus() != BorrowStatus.REQUESTED && request.getStatus() != BorrowStatus.HANDOVER_PENDING) {
            throw new IllegalStateException("Cannot cancel request once item has been handed over.");
        }

        request.setStatus(BorrowStatus.CANCELLED);
        resourceService.updateResourceAvailability(request.getResourceItem().getId(), AvailabilityStatus.AVAILABLE);

        BorrowRequest saved = borrowRepository.save(request);

        notificationService.sendNotification(
                request.getLender(),
                "Borrow Request Cancelled",
                borrower.getName() + " cancelled their borrow request for \"" + request.getResourceItem().getTitle() + "\".",
                NotificationType.GENERAL,
                saved.getId(),
                "BORROW_REQUEST"
        );

        return BorrowResponse.fromEntity(saved);
    }

    public List<BorrowResponse> getMyBorrowRequests() {
        User user = authService.getCurrentAuthenticatedUser();
        return borrowRepository.findByBorrowerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(BorrowResponse::fromEntity).collect(Collectors.toList());
    }

    public List<BorrowResponse> getMyLendingRequests() {
        User user = authService.getCurrentAuthenticatedUser();
        return borrowRepository.findByLenderIdOrderByCreatedAtDesc(user.getId())
                .stream().map(BorrowResponse::fromEntity).collect(Collectors.toList());
    }

    public BorrowRequest getBorrowRequestEntity(Long id) {
        return borrowRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Borrow transaction not found with ID: " + id));
    }

    public List<ConditionAuditLog> getAuditLogsForRequest(Long requestId) {
        return conditionAuditLogRepository.findByBorrowRequestIdOrderByCreatedAtAsc(requestId);
    }
}
