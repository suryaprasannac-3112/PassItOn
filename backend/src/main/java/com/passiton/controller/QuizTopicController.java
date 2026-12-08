package com.passiton.controller;

import com.passiton.dto.*;
import com.passiton.service.QuizTopicService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz-topics")
@Tag(name = "Quiz Topics", description = "Endpoints for available quiz topics, student question requests, and faculty question authoring")
@SecurityRequirement(name = "Bearer Authentication")
public class QuizTopicController {

    private final QuizTopicService quizTopicService;

    public QuizTopicController(QuizTopicService quizTopicService) {
        this.quizTopicService = quizTopicService;
    }

    @GetMapping
    @Operation(summary = "Get available quiz topics", description = "Retrieves all available academic quiz topics in the system.")
    public ResponseEntity<List<QuizTopicResponse>> getAvailableTopics(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(quizTopicService.getAllTopics(department, search));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quiz topic details with questions", description = "Retrieves questions and metadata for taking a quiz.")
    public ResponseEntity<QuizTopicDetailResponse> getTopicDetail(@PathVariable Long id) {
        return ResponseEntity.ok(quizTopicService.getTopicDetail(id));
    }

    @GetMapping("/key/{key}")
    @Operation(summary = "Get quiz topic by unique key", description = "Retrieves questions and metadata by key.")
    public ResponseEntity<QuizTopicDetailResponse> getTopicByKey(@PathVariable String key) {
        return ResponseEntity.ok(quizTopicService.getTopicByKey(key));
    }

    @PostMapping("/request")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Student requests new quiz topic and questions", description = "Sends a request to faculty members to add questions for a topic.")
    public ResponseEntity<QuizTopicRequestDto> requestNewTopic(@Valid @RequestBody QuizTopicRequestDto dto) {
        return ResponseEntity.ok(quizTopicService.requestNewTopic(dto));
    }

    @GetMapping("/requests")
    @PreAuthorize("hasAnyRole('ROLE_FACULTY', 'ROLE_ADMIN')")
    @Operation(summary = "Faculty view of student topic requests", description = "Retrieves student quiz topic and question requests for faculty review.")
    public ResponseEntity<List<QuizTopicRequestDto>> getStudentTopicRequests(
            @RequestParam(required = false, defaultValue = "PENDING") String status) {
        return ResponseEntity.ok(quizTopicService.getTopicRequests(status));
    }

    @PostMapping("/requests/{requestId}/fulfill")
    @PreAuthorize("hasAnyRole('ROLE_FACULTY', 'ROLE_ADMIN')")
    @Operation(summary = "Faculty fulfills request by adding questions", description = "Allows faculty to add questions for the requested topic into the system.")
    public ResponseEntity<QuizTopicDetailResponse> fulfillTopicRequest(
            @PathVariable Long requestId,
            @Valid @RequestBody FulfillQuizTopicRequest fulfillDto) {
        return ResponseEntity.ok(quizTopicService.fulfillTopicRequest(requestId, fulfillDto));
    }

    @PostMapping("/custom")
    @PreAuthorize("hasAnyRole('ROLE_FACULTY', 'ROLE_ADMIN')")
    @Operation(summary = "Faculty adds custom quiz topic", description = "Allows faculty to directly add a new topic and questions to the academic bank.")
    public ResponseEntity<QuizTopicDetailResponse> createDirectTopic(@RequestBody FulfillQuizTopicRequest req) {
        return ResponseEntity.ok(quizTopicService.createDirectTopic(
                req.getTitle(),
                req.getCourseCode(),
                null,
                req.getFacultyNotes(),
                req.getDifficulty(),
                10,
                req.getQuestions()
        ));
    }
}
