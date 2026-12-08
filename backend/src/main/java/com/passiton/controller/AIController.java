package com.passiton.controller;

import com.passiton.dto.QuizRequest;
import com.passiton.dto.QuizStudySet;
import com.passiton.service.AIService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/generate-study-set")
    public ResponseEntity<QuizStudySet> generateStudySet(@Valid @RequestBody QuizRequest request) {
        QuizStudySet studySet = aiService.generateStudySet(request);
        return ResponseEntity.ok(studySet);
    }
}
