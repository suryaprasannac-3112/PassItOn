package com.passiton.service;

import com.passiton.dto.ExchangeAcceptRequest;
import com.passiton.dto.ExchangeProposalDto;
import com.passiton.dto.ExchangeResponse;
import com.passiton.dto.ExchangeVerifyRequest;
import com.passiton.model.*;
import com.passiton.repository.ExchangeAuditLogRepository;
import com.passiton.repository.ExchangeProposalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ExchangeService {

    private final ExchangeProposalRepository exchangeRepository;
    private final ExchangeAuditLogRepository exchangeAuditLogRepository;
    private final ResourceService resourceService;
    private final AuthService authService;
    private final TrustScoreService trustScoreService;
    private final WishlistService wishlistService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final SecureRandom secureRandom = new SecureRandom();

    public ExchangeService(ExchangeProposalRepository exchangeRepository,
                           ExchangeAuditLogRepository exchangeAuditLogRepository,
                           ResourceService resourceService,
                           AuthService authService,
                           TrustScoreService trustScoreService,
                           WishlistService wishlistService,
                           NotificationService notificationService,
                           AuditLogService auditLogService) {
        this.exchangeRepository = exchangeRepository;
        this.exchangeAuditLogRepository = exchangeAuditLogRepository;
        this.resourceService = resourceService;
        this.authService = authService;
        this.trustScoreService = trustScoreService;
        this.wishlistService = wishlistService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    private String generateOtp() {
        int code = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(code);
    }

    public ExchangeProposal getExchangeProposalEntity(Long id) {
        return exchangeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exchange proposal not found with ID: " + id));
    }

    @Transactional
    public ExchangeResponse proposeExchange(ExchangeProposalDto dto) {
        User proposer = authService.getCurrentAuthenticatedUser();
        ResourceItem target = resourceService.getResourceEntityById(dto.getTargetItemId());

        if (target.getUploader().getId().equals(proposer.getId())) {
            throw new IllegalArgumentException("You cannot propose an exchange on your own item.");
        }

        if (target.getAvailability() != AvailabilityStatus.AVAILABLE) {
            throw new IllegalStateException("Resource is currently " + target.getAvailability() + " and not available for exchange.");
        }

        ExchangeProposal ep = new ExchangeProposal();
        ep.setTargetItem(target);
        ep.setProposer(proposer);
        ep.setOwner(target.getUploader());
        ep.setOfferedTitle(dto.getOfferedTitle().trim());
        ep.setOfferedDescription(dto.getOfferedDescription() != null ? dto.getOfferedDescription().trim() : "");
        ep.setOfferedCondition(dto.getOfferedCondition() != null ? dto.getOfferedCondition() : ItemCondition.GOOD);
        ep.setStatus(ExchangeProposal.ExchangeStatus.REQUESTED);

        if (dto.getMeetingLocation() != null && !dto.getMeetingLocation().trim().isEmpty()) {
            ep.setMeetingLocation(dto.getMeetingLocation().trim());
        }

        if (dto.getBorrowDays() != null && dto.getBorrowDays() > 0) {
            ep.setBorrowDays(dto.getBorrowDays());
        }

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(proposer, "EXCHANGE_REQUESTED", "EXCHANGE", saved.getId(),
                "Target Item: " + target.getTitle() + ", Offered: " + ep.getOfferedTitle());

        notificationService.sendNotification(
                target.getUploader(),
                "New Exchange Request",
                proposer.getFullName() + " requested an exchange for your resource: \"" + target.getTitle() + "\"",
                NotificationType.EXCHANGE_REQUESTED,
                saved.getId(),
                "EXCHANGE"
        );

        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse acceptExchange(Long proposalId, ExchangeAcceptRequest req) {
        User owner = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        if (!ep.getOwner().getId().equals(owner.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Only the item owner can accept this proposal.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.REQUESTED &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.PENDING) {
            throw new IllegalStateException("Cannot accept proposal in current status: " + ep.getStatus());
        }

        // Generate mutual 6-digit OTP tokens for legacy compatibility
        ep.setOwnerHandoverOtp(generateOtp());
        ep.setProposerHandoverOtp(generateOtp());

        // Generate secure QR verification token
        ep.setQrVerificationToken(UUID.randomUUID().toString());
        ep.setQrTokenUsed(false);
        ep.setQrGeneratedAt(LocalDateTime.now());

        // State machine transition to READY_FOR_EXCHANGE (alias HANDOVER_PENDING / ACCEPTED)
        ep.setStatus(ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE);
        ep.setAcceptedAt(LocalDateTime.now());

        String location = "Meet at RB 312 at 3:30 PM";
        if (req != null && req.getMeetingLocation() != null && !req.getMeetingLocation().trim().isEmpty()) {
            location = req.getMeetingLocation().trim();
        } else if (ep.getMeetingLocation() != null && !ep.getMeetingLocation().trim().isEmpty()) {
            location = ep.getMeetingLocation().trim();
        }
        ep.setMeetingLocation(location);

        // Reserve target resource during exchange handover
        resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.RESERVED);

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(owner, "EXCHANGE_ACCEPTED", "EXCHANGE", saved.getId(),
                "Owner accepted proposal #" + saved.getId() + ". Meetup: " + ep.getMeetingLocation());

        notificationService.sendNotification(
                ep.getProposer(),
                "Exchange Request Accepted!",
                "Your exchange request for \"" + ep.getTargetItem().getTitle() + "\" was accepted! Meetup details: " + ep.getMeetingLocation(),
                NotificationType.EXCHANGE_ACCEPTED,
                saved.getId(),
                "EXCHANGE"
        );

        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse acceptExchange(Long proposalId) {
        return acceptExchange(proposalId, null);
    }

    @Transactional
    public ExchangeResponse verifyCollection(Long proposalId, String verificationToken) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isParty = ep.getOwner().getId().equals(currentUser.getId()) ||
                          ep.getProposer().getId().equals(currentUser.getId());
        if (!isParty) {
            throw new org.springframework.security.access.AccessDeniedException("You are not authorized to verify this exchange.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.HANDOVER_PENDING &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.ACCEPTED) {
            throw new IllegalStateException("Exchange proposal is not ready for collection verification. Current status: " + ep.getStatus());
        }

        if (Boolean.TRUE.equals(ep.getQrTokenUsed())) {
            throw new IllegalStateException("This verification token has already been used.");
        }

        if (ep.getQrVerificationToken() == null || !ep.getQrVerificationToken().equals(verificationToken)) {
            throw new IllegalArgumentException("Invalid QR verification token.");
        }

        // Single-use token prevention of replay attacks
        ep.setQrTokenUsed(true);

        // State Machine Transition: READY_FOR_EXCHANGE -> COLLECTED -> BORROWED
        LocalDateTime now = LocalDateTime.now();
        ep.setStatus(ExchangeProposal.ExchangeStatus.BORROWED);
        ep.setBorrowedAt(now);

        int borrowDays = ep.getBorrowDays() != null && ep.getBorrowDays() > 0 ? ep.getBorrowDays() : 14;
        ep.setDueDate(now.plusDays(borrowDays));

        // Mark resource as BORROWED
        resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.BORROWED);

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(currentUser, "EXCHANGE_COLLECTED", "EXCHANGE", saved.getId(),
                "Verified collection via QR token. Status set to BORROWED with due date " + ep.getDueDate());

        notificationService.sendNotification(
                ep.getOwner(),
                "Resource Collected",
                ep.getProposer().getFullName() + " has verified collection of \"" + ep.getTargetItem().getTitle() + "\".",
                NotificationType.RESOURCE_COLLECTED,
                saved.getId(),
                "EXCHANGE"
        );

        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse returnExchange(Long proposalId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isOwner = ep.getOwner().getId().equals(currentUser.getId());
        boolean isProposer = ep.getProposer().getId().equals(currentUser.getId());

        if (!isOwner && !isProposer) {
            throw new org.springframework.security.access.AccessDeniedException("You are not authorized to return this resource.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.BORROWED &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.RETURN_PENDING &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.HANDOVER_PENDING) {
            throw new IllegalStateException("Cannot return exchange in current status: " + ep.getStatus());
        }

        // State transition: BORROWED -> RETURNED -> COMPLETED
        LocalDateTime now = LocalDateTime.now();
        ep.setStatus(ExchangeProposal.ExchangeStatus.COMPLETED);
        ep.setReturnedAt(now);
        ep.setCompletedAt(now);

        // Resource returns to AVAILABLE
        resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.AVAILABLE);

        // Notify users who have wishlisted this resource!
        wishlistService.notifyWishlistSubscribers(ep.getTargetItem().getId());

        // Update reputation / trust score
        trustScoreService.recordCompletedExchange(ep.getProposer(), false);
        trustScoreService.recordCompletedExchange(ep.getOwner(), false);

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(currentUser, "EXCHANGE_RETURNED", "EXCHANGE", saved.getId(),
                "Resource returned successfully. Completed at " + now);

        notificationService.sendNotification(
                isOwner ? ep.getProposer() : ep.getOwner(),
                "Resource Returned & Completed",
                "The exchange for \"" + ep.getTargetItem().getTitle() + "\" has been returned and completed.",
                NotificationType.EXCHANGE_COMPLETED,
                saved.getId(),
                "EXCHANGE"
        );

        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse verifyHandover(Long proposalId, ExchangeVerifyRequest req) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isOwner = ep.getOwner().getId().equals(currentUser.getId());
        boolean isProposer = ep.getProposer().getId().equals(currentUser.getId());

        if (!isOwner && !isProposer) {
            throw new org.springframework.security.access.AccessDeniedException("You are not part of this exchange transaction.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.HANDOVER_PENDING &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.ACCEPTED &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE) {
            throw new IllegalStateException("Exchange proposal is not pending handover verification.");
        }

        String inputOtp = req.getOtp() != null ? req.getOtp().trim() : "";

        if (isOwner) {
            if (Boolean.TRUE.equals(ep.getOwnerConfirmed())) {
                throw new IllegalStateException("You have already verified receipt and inspected the offered item.");
            }
            if (ep.getProposerHandoverOtp() == null || !ep.getProposerHandoverOtp().equals(inputOtp)) {
                throw new IllegalArgumentException("Invalid 6-digit handover code. Please ask the proposer for their verification code.");
            }

            ExchangeAuditLog auditLog = new ExchangeAuditLog(
                    ep,
                    currentUser,
                    ExchangeAuditLog.AuditRole.OWNER_INSPECTION,
                    req.getConditionGrade(),
                    req.getNotes(),
                    req.getDamageFlag()
            );
            exchangeAuditLogRepository.save(auditLog);
            ep.setOwnerConfirmed(true);

        } else {
            if (Boolean.TRUE.equals(ep.getProposerConfirmed())) {
                throw new IllegalStateException("You have already verified receipt and inspected the target item.");
            }
            if (ep.getOwnerHandoverOtp() == null || !ep.getOwnerHandoverOtp().equals(inputOtp)) {
                throw new IllegalArgumentException("Invalid 6-digit handover code. Please ask the owner for their verification code.");
            }

            ExchangeAuditLog auditLog = new ExchangeAuditLog(
                    ep,
                    currentUser,
                    ExchangeAuditLog.AuditRole.PROPOSER_INSPECTION,
                    req.getConditionGrade(),
                    req.getNotes(),
                    req.getDamageFlag()
            );
            exchangeAuditLogRepository.save(auditLog);
            ep.setProposerConfirmed(true);
        }

        if (Boolean.TRUE.equals(ep.getOwnerConfirmed()) && Boolean.TRUE.equals(ep.getProposerConfirmed())) {
            ep.setStatus(ExchangeProposal.ExchangeStatus.COMPLETED);
            ep.setCompletedAt(LocalDateTime.now());
            ep.setReturnedAt(LocalDateTime.now());
            resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.EXCHANGED);

            wishlistService.notifyWishlistSubscribers(ep.getTargetItem().getId());

            List<ExchangeAuditLog> logs = exchangeAuditLogRepository.findByExchangeProposalIdOrderByCreatedAtAsc(ep.getId());
            boolean proposerDamageFlag = logs.stream()
                    .filter(l -> l.getAuditRole() == ExchangeAuditLog.AuditRole.OWNER_INSPECTION)
                    .anyMatch(l -> Boolean.TRUE.equals(l.getDamageFlag()));
            boolean ownerDamageFlag = logs.stream()
                    .filter(l -> l.getAuditRole() == ExchangeAuditLog.AuditRole.PROPOSER_INSPECTION)
                    .anyMatch(l -> Boolean.TRUE.equals(l.getDamageFlag()));

            trustScoreService.recordCompletedExchange(ep.getProposer(), proposerDamageFlag);
            trustScoreService.recordCompletedExchange(ep.getOwner(), ownerDamageFlag);
        }

        ExchangeProposal saved = exchangeRepository.save(ep);
        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse declineExchange(Long proposalId, String reason) {
        User owner = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        if (!ep.getOwner().getId().equals(owner.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Only the item owner can decline this proposal.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.REQUESTED &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.PENDING) {
            throw new IllegalStateException("Cannot decline proposal in status: " + ep.getStatus());
        }

        ep.setStatus(ExchangeProposal.ExchangeStatus.REJECTED);
        ep.setRejectionReason(reason != null && !reason.trim().isEmpty() ? reason.trim() : "Declined by owner");

        resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.AVAILABLE);

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(owner, "EXCHANGE_REJECTED", "EXCHANGE", saved.getId(), "Reason: " + ep.getRejectionReason());

        notificationService.sendNotification(
                ep.getProposer(),
                "Exchange Request Rejected",
                "Your request for \"" + ep.getTargetItem().getTitle() + "\" was declined.",
                NotificationType.EXCHANGE_REJECTED,
                saved.getId(),
                "EXCHANGE"
        );

        return ExchangeResponse.fromEntity(saved);
    }

    @Transactional
    public ExchangeResponse declineExchange(Long proposalId) {
        return declineExchange(proposalId, null);
    }

    @Transactional
    public ExchangeResponse cancelExchange(Long proposalId, String reason) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isOwner = ep.getOwner().getId().equals(currentUser.getId());
        boolean isProposer = ep.getProposer().getId().equals(currentUser.getId());

        if (!isOwner && !isProposer) {
            throw new org.springframework.security.access.AccessDeniedException("You are not authorized to cancel this proposal.");
        }

        if (ep.getStatus() != ExchangeProposal.ExchangeStatus.REQUESTED &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.PENDING &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.HANDOVER_PENDING &&
            ep.getStatus() != ExchangeProposal.ExchangeStatus.ACCEPTED) {
            throw new IllegalStateException("Cannot cancel proposal in status: " + ep.getStatus());
        }

        ep.setStatus(ExchangeProposal.ExchangeStatus.CANCELLED);
        ep.setCancellationReason(reason != null && !reason.trim().isEmpty() ? reason.trim() : "Cancelled by party");

        resourceService.updateResourceAvailability(ep.getTargetItem().getId(), AvailabilityStatus.AVAILABLE);

        ExchangeProposal saved = exchangeRepository.save(ep);

        auditLogService.recordAction(currentUser, "EXCHANGE_CANCELLED", "EXCHANGE", saved.getId(), "Reason: " + ep.getCancellationReason());

        return ExchangeResponse.fromEntity(saved);
    }

    public List<ExchangeResponse> getMySentProposals() {
        User user = authService.getCurrentAuthenticatedUser();
        return exchangeRepository.findByProposerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(ExchangeResponse::fromEntity).collect(Collectors.toList());
    }

    public List<ExchangeResponse> getMyReceivedProposals() {
        User user = authService.getCurrentAuthenticatedUser();
        return exchangeRepository.findByOwnerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(ExchangeResponse::fromEntity).collect(Collectors.toList());
    }

    public List<ExchangeAuditLog> getAuditLogsForProposal(Long proposalId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isParty = ep.getOwner().getId().equals(currentUser.getId()) ||
                ep.getProposer().getId().equals(currentUser.getId());
        boolean isStaff = currentUser.getRole() == Role.ROLE_ADMIN;

        if (!isParty && !isStaff) {
            throw new org.springframework.security.access.AccessDeniedException("You are not authorized to view audit logs for this exchange.");
        }

        return exchangeAuditLogRepository.findByExchangeProposalIdOrderByCreatedAtAsc(proposalId);
    }

    public ExchangeResponse getExchangeById(Long proposalId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ExchangeProposal ep = getExchangeProposalEntity(proposalId);

        boolean isParty = ep.getOwner().getId().equals(currentUser.getId()) ||
                ep.getProposer().getId().equals(currentUser.getId());
        boolean isStaff = currentUser.getRole() == Role.ROLE_ADMIN;

        if (!isParty && !isStaff) {
            throw new org.springframework.security.access.AccessDeniedException("You are not authorized to view this exchange.");
        }

        return ExchangeResponse.fromEntity(ep);
    }
}
