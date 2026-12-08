package com.passiton;

import com.passiton.dto.ExchangeAcceptRequest;
import com.passiton.dto.ExchangeProposalDto;
import com.passiton.dto.ExchangeResponse;
import com.passiton.dto.ExchangeVerifyRequest;
import com.passiton.model.*;
import com.passiton.repository.ExchangeAuditLogRepository;
import com.passiton.repository.ExchangeProposalRepository;
import com.passiton.repository.ResourceItemRepository;
import com.passiton.repository.UserRepository;
import com.passiton.security.UserDetailsImpl;
import com.passiton.service.ExchangeService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SpringBootTest
@ActiveProfiles("dev")
@Transactional
public class ExchangeStateMachineTest {

    @Autowired
    private ExchangeService exchangeService;

    @Autowired
    private ExchangeAuditLogRepository exchangeAuditLogRepository;

    @Autowired
    private ResourceItemRepository resourceItemRepository;

    @Autowired
    private UserRepository userRepository;

    private User student;
    private User faculty;
    private ResourceItem exchangeItem;

    @BeforeEach
    void setUp() {
        student = userRepository.findByEmail("student@campus.edu")
                .orElseThrow(() -> new IllegalStateException("Student test user not found"));
        faculty = userRepository.findByEmail("faculty@campus.edu")
                .orElseThrow(() -> new IllegalStateException("Faculty test user not found"));

        // Create an exchangeable resource owned by faculty
        exchangeItem = new ResourceItem();
        exchangeItem.setTitle("Microelectronic Circuits (Sedra & Smith)");
        exchangeItem.setCourseCode("EE202");
        exchangeItem.setDepartment("Electrical Engineering");
        exchangeItem.setCategory(ResourceCategory.TEXTBOOK);
        exchangeItem.setListingType(ListingType.PHYSICAL_EXCHANGE);
        exchangeItem.setConditionStatus(ItemCondition.GOOD);
        exchangeItem.setAvailability(AvailabilityStatus.AVAILABLE);
        exchangeItem.setUploader(faculty);
        exchangeItem = resourceItemRepository.save(exchangeItem);
    }

    private void authenticateAs(User user) {
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities())
        );
    }

    @Test
    void testProposeExchangeSuccess() {
        authenticateAs(student);

        ExchangeProposalDto dto = new ExchangeProposalDto();
        dto.setTargetItemId(exchangeItem.getId());
        dto.setOfferedTitle("Signals and Systems (Oppenheim)");
        dto.setOfferedDescription("Paperback, lightly used with annotations.");
        dto.setOfferedCondition(ItemCondition.GOOD);

        ExchangeResponse response = exchangeService.proposeExchange(dto);

        Assertions.assertNotNull(response);
        Assertions.assertTrue(
                response.getStatus() == ExchangeProposal.ExchangeStatus.REQUESTED ||
                response.getStatus() == ExchangeProposal.ExchangeStatus.PENDING
        );
        Assertions.assertEquals("Signals and Systems (Oppenheim)", response.getOfferedTitle());
        Assertions.assertEquals(student.getId(), response.getProposerId());
        Assertions.assertEquals(faculty.getId(), response.getOwnerId());
    }

    @Test
    void testProposeExchangeOnOwnItemFails() {
        authenticateAs(faculty);

        ExchangeProposalDto dto = new ExchangeProposalDto();
        dto.setTargetItemId(exchangeItem.getId());
        dto.setOfferedTitle("Self swap attempt");

        Assertions.assertThrows(IllegalArgumentException.class, () -> exchangeService.proposeExchange(dto));
    }

    @Test
    void testFullDeterministicOtpHandshakeStateFlow() {
        // Step 1: Propose exchange (as student)
        authenticateAs(student);
        ExchangeProposalDto dto = new ExchangeProposalDto();
        dto.setTargetItemId(exchangeItem.getId());
        dto.setOfferedTitle("Digital Design Principles (Wakerly)");
        dto.setOfferedDescription("4th edition in clean condition.");
        dto.setOfferedCondition(ItemCondition.LIKE_NEW);

        ExchangeResponse proposal = exchangeService.proposeExchange(dto);
        Long proposalId = proposal.getId();

        // Step 2: Accept exchange (as faculty owner)
        authenticateAs(faculty);
        ExchangeAcceptRequest acceptReq = new ExchangeAcceptRequest("Central Campus Library, 2nd Floor");
        ExchangeResponse accepted = exchangeService.acceptExchange(proposalId, acceptReq);

        Assertions.assertTrue(
                accepted.getStatus() == ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE ||
                accepted.getStatus() == ExchangeProposal.ExchangeStatus.HANDOVER_PENDING
        );
        Assertions.assertEquals("Central Campus Library, 2nd Floor", accepted.getMeetingLocation());
        Assertions.assertNotNull(accepted.getOwnerHandoverOtp());
        Assertions.assertNotNull(accepted.getProposerHandoverOtp());
        Assertions.assertEquals(6, accepted.getOwnerHandoverOtp().length());
        Assertions.assertEquals(6, accepted.getProposerHandoverOtp().length());

        // Target item should now be RESERVED
        ResourceItem reservedItem = resourceItemRepository.findById(exchangeItem.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.RESERVED, reservedItem.getAvailability());

        // Step 3: Owner inspects and verifies proposer's item using proposer's OTP
        ExchangeVerifyRequest ownerVerify = new ExchangeVerifyRequest(
                accepted.getProposerHandoverOtp(),
                ItemCondition.LIKE_NEW,
                "Book condition matches description accurately.",
                false
        );
        ExchangeResponse ownerVerified = exchangeService.verifyHandover(proposalId, ownerVerify);

        Assertions.assertTrue(ownerVerified.getOwnerConfirmed());
        Assertions.assertFalse(ownerVerified.getProposerConfirmed());
        Assertions.assertTrue(
                ownerVerified.getStatus() == ExchangeProposal.ExchangeStatus.READY_FOR_EXCHANGE ||
                ownerVerified.getStatus() == ExchangeProposal.ExchangeStatus.HANDOVER_PENDING
        );

        // Step 4: Proposer inspects and verifies owner's item using owner's OTP
        authenticateAs(student);
        ExchangeVerifyRequest proposerVerify = new ExchangeVerifyRequest(
                accepted.getOwnerHandoverOtp(),
                ItemCondition.GOOD,
                "Microelectronic Circuits book verified with intact pages.",
                false
        );
        ExchangeResponse fullyCompleted = exchangeService.verifyHandover(proposalId, proposerVerify);

        Assertions.assertTrue(fullyCompleted.getOwnerConfirmed());
        Assertions.assertTrue(fullyCompleted.getProposerConfirmed());
        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.COMPLETED, fullyCompleted.getStatus());
        Assertions.assertNotNull(fullyCompleted.getCompletedAt());

        // Target item should now be EXCHANGED
        ResourceItem exchangedItem = resourceItemRepository.findById(exchangeItem.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.EXCHANGED, exchangedItem.getAvailability());

        // Condition Audit Logs should be recorded for both parties
        List<ExchangeAuditLog> logs = exchangeAuditLogRepository.findByExchangeProposalIdOrderByCreatedAtAsc(proposalId);
        Assertions.assertEquals(2, logs.size());
        Assertions.assertEquals(ExchangeAuditLog.AuditRole.OWNER_INSPECTION, logs.get(0).getAuditRole());
        Assertions.assertEquals(ExchangeAuditLog.AuditRole.PROPOSER_INSPECTION, logs.get(1).getAuditRole());
    }

    @Test
    void testCancelExchangeReleasesResource() {
        authenticateAs(student);
        ExchangeProposalDto dto = new ExchangeProposalDto();
        dto.setTargetItemId(exchangeItem.getId());
        dto.setOfferedTitle("Computer Organization");
        ExchangeResponse proposal = exchangeService.proposeExchange(dto);

        authenticateAs(faculty);
        exchangeService.acceptExchange(proposal.getId(), new ExchangeAcceptRequest("Main Lobby"));

        // Cancel
        authenticateAs(student);
        ExchangeResponse cancelled = exchangeService.cancelExchange(proposal.getId(), "Unable to attend campus meetup");

        Assertions.assertEquals(ExchangeProposal.ExchangeStatus.CANCELLED, cancelled.getStatus());
        Assertions.assertEquals("Unable to attend campus meetup", cancelled.getCancellationReason());

        ResourceItem releasedItem = resourceItemRepository.findById(exchangeItem.getId()).orElseThrow();
        Assertions.assertEquals(AvailabilityStatus.AVAILABLE, releasedItem.getAvailability());
    }
}
