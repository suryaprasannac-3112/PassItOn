package com.passiton.controller;

import com.passiton.dto.ExchangeAcceptRequest;
import com.passiton.dto.ExchangeProposalDto;
import com.passiton.dto.ExchangeResponse;
import com.passiton.dto.ExchangeVerifyRequest;
import com.passiton.dto.QrVerifyRequest;
import com.passiton.model.ExchangeAuditLog;
import com.passiton.service.ExchangeService;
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
@RequestMapping("/api/exchanges")
@Tag(name = "Exchanges", description = "Endpoints for proposing, accepting, verifying, tracking, and returning resource exchanges")
@SecurityRequirement(name = "Bearer Authentication")
public class ExchangeController {

    private final ExchangeService exchangeService;

    public ExchangeController(ExchangeService exchangeService) {
        this.exchangeService = exchangeService;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Propose resource exchange", description = "Submits an exchange proposal for an available resource.")
    public ResponseEntity<ExchangeResponse> proposeExchange(@Valid @RequestBody ExchangeProposalDto dto) {
        return ResponseEntity.ok(exchangeService.proposeExchange(dto));
    }

    @PutMapping("/{id}/accept")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Accept exchange proposal", description = "Owner accepts an exchange proposal, generating mutual OTP and secure QR verification token.")
    public ResponseEntity<ExchangeResponse> acceptExchange(
            @PathVariable Long id,
            @RequestBody(required = false) ExchangeAcceptRequest req
    ) {
        return ResponseEntity.ok(exchangeService.acceptExchange(id, req));
    }

    @PostMapping("/{id}/verify-collection")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Verify collection via QR Code", description = "Verifies resource collection using single-use QR token. Transitions to BORROWED.")
    public ResponseEntity<ExchangeResponse> verifyCollection(
            @PathVariable Long id,
            @Valid @RequestBody QrVerifyRequest req
    ) {
        return ResponseEntity.ok(exchangeService.verifyCollection(id, req.getToken()));
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Return borrowed resource", description = "Marks a borrowed resource as returned, completing the exchange and restoring resource availability.")
    public ResponseEntity<ExchangeResponse> returnExchange(@PathVariable Long id) {
        return ResponseEntity.ok(exchangeService.returnExchange(id));
    }

    @PostMapping("/{id}/verify-handover")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Verify handover with OTP", description = "Mutual OTP handover verification with condition inspection logging.")
    public ResponseEntity<ExchangeResponse> verifyHandover(
            @PathVariable Long id,
            @Valid @RequestBody ExchangeVerifyRequest req
    ) {
        return ResponseEntity.ok(exchangeService.verifyHandover(id, req));
    }

    @PutMapping("/{id}/decline")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Decline exchange proposal", description = "Owner declines a pending exchange proposal.")
    public ResponseEntity<ExchangeResponse> declineExchange(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(exchangeService.declineExchange(id, reason));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Cancel exchange proposal", description = "Cancels an exchange proposal prior to completion, releasing resource reservation.")
    public ResponseEntity<ExchangeResponse> cancelExchange(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(exchangeService.cancelExchange(id, reason));
    }

    @GetMapping("/my-sent")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get sent proposals", description = "Retrieves all exchange proposals submitted by the authenticated user.")
    public ResponseEntity<List<ExchangeResponse>> getMySentProposals() {
        return ResponseEntity.ok(exchangeService.getMySentProposals());
    }

    @GetMapping("/my-received")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get received proposals", description = "Retrieves all exchange proposals received by the authenticated user for their listings.")
    public ResponseEntity<List<ExchangeResponse>> getMyReceivedProposals() {
        return ResponseEntity.ok(exchangeService.getMyReceivedProposals());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get exchange by ID", description = "Retrieves details of an exchange proposal. Restricted to involved parties or staff.")
    public ResponseEntity<ExchangeResponse> getExchangeById(@PathVariable Long id) {
        return ResponseEntity.ok(exchangeService.getExchangeById(id));
    }

    @GetMapping("/{id}/audit-logs")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get exchange audit logs", description = "Retrieves handover inspection and audit history for the exchange.")
    public ResponseEntity<List<ExchangeAuditLog>> getAuditLogs(@PathVariable Long id) {
        return ResponseEntity.ok(exchangeService.getAuditLogsForProposal(id));
    }
}
