package com.passiton.controller;

import com.passiton.dto.BorrowRequestDto;
import com.passiton.dto.BorrowResponse;
import com.passiton.dto.OtpVerificationRequest;
import com.passiton.dto.ReturnInspectionRequest;
import com.passiton.model.ConditionAuditLog;
import com.passiton.service.BorrowStateMachineService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/borrows")
public class BorrowController {

    private final BorrowStateMachineService borrowService;

    public BorrowController(BorrowStateMachineService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping
    public ResponseEntity<BorrowResponse> requestBorrow(@Valid @RequestBody BorrowRequestDto dto) {
        return ResponseEntity.ok(borrowService.requestBorrow(dto));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<BorrowResponse> approveBorrow(@PathVariable Long id) {
        return ResponseEntity.ok(borrowService.approveBorrow(id));
    }

    @PostMapping("/{id}/verify-handover")
    public ResponseEntity<BorrowResponse> verifyHandover(
            @PathVariable Long id,
            @Valid @RequestBody OtpVerificationRequest request
    ) {
        return ResponseEntity.ok(borrowService.verifyHandover(id, request.getOtp()));
    }

    @PutMapping("/{id}/initiate-return")
    public ResponseEntity<BorrowResponse> initiateReturn(@PathVariable Long id) {
        return ResponseEntity.ok(borrowService.initiateReturn(id));
    }

    @PostMapping("/{id}/confirm-return")
    public ResponseEntity<BorrowResponse> confirmReturn(
            @PathVariable Long id,
            @Valid @RequestBody ReturnInspectionRequest inspection
    ) {
        return ResponseEntity.ok(borrowService.confirmReturnAndInspect(id, inspection));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<BorrowResponse> rejectBorrow(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String reason = body.getOrDefault("reason", "Declined by lender");
        return ResponseEntity.ok(borrowService.rejectBorrow(id, reason));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BorrowResponse> cancelBorrow(@PathVariable Long id) {
        return ResponseEntity.ok(borrowService.cancelBorrow(id));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<BorrowResponse>> getMyBorrowRequests() {
        return ResponseEntity.ok(borrowService.getMyBorrowRequests());
    }

    @GetMapping("/my-lendings")
    public ResponseEntity<List<BorrowResponse>> getMyLendingRequests() {
        return ResponseEntity.ok(borrowService.getMyLendingRequests());
    }

    @GetMapping("/{id}/audit-logs")
    public ResponseEntity<List<ConditionAuditLog>> getAuditLogs(@PathVariable Long id) {
        return ResponseEntity.ok(borrowService.getAuditLogsForRequest(id));
    }
}
