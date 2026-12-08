package com.passiton.service;

import com.passiton.dto.*;
import com.passiton.model.*;
import com.passiton.repository.QuizQuestionItemRepository;
import com.passiton.repository.QuizTopicRepository;
import com.passiton.repository.QuizTopicRequestRepository;
import com.passiton.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class QuizTopicService {

    private final QuizTopicRepository quizTopicRepository;
    private final QuizQuestionItemRepository questionItemRepository;
    private final QuizTopicRequestRepository topicRequestRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final NotificationService notificationService;

    public QuizTopicService(QuizTopicRepository quizTopicRepository,
                            QuizQuestionItemRepository questionItemRepository,
                            QuizTopicRequestRepository topicRequestRepository,
                            UserRepository userRepository,
                            AuthService authService,
                            NotificationService notificationService) {
        this.quizTopicRepository = quizTopicRepository;
        this.questionItemRepository = questionItemRepository;
        this.topicRequestRepository = topicRequestRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.notificationService = notificationService;
    }

    public List<QuizTopicResponse> getAllTopics(String department, String search) {
        List<QuizTopic> topics = quizTopicRepository.searchTopics(department, search);
        return topics.stream().map(QuizTopicResponse::fromEntity).collect(Collectors.toList());
    }

    public QuizTopicDetailResponse getTopicDetail(Long topicId) {
        QuizTopic topic = quizTopicRepository.findById(topicId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz topic not found with ID: " + topicId));
        return QuizTopicDetailResponse.fromEntity(topic);
    }

    public QuizTopicDetailResponse getTopicByKey(String topicKey) {
        QuizTopic topic = quizTopicRepository.findByTopicKey(topicKey)
                .orElseThrow(() -> new IllegalArgumentException("Quiz topic not found with key: " + topicKey));
        return QuizTopicDetailResponse.fromEntity(topic);
    }

    @Transactional
    public QuizTopicRequestDto requestNewTopic(QuizTopicRequestDto dto) {
        User user = authService.getCurrentAuthenticatedUser();

        QuizTopicRequest req = new QuizTopicRequest(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRollNumber(),
                dto.getDepartment() != null && !dto.getDepartment().trim().isEmpty() ? dto.getDepartment().trim() : user.getDepartment(),
                dto.getTopicTitle().trim(),
                dto.getCourseCode() != null ? dto.getCourseCode().trim().toUpperCase() : "GENERAL",
                dto.getStudentQuestions().trim(),
                dto.getDifficulty() != null ? dto.getDifficulty().trim() : "INTERMEDIATE"
        );

        QuizTopicRequest saved = topicRequestRepository.save(req);

        // Notify institutional faculty members in the department or all faculty
        List<User> facultyMembers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ROLE_FACULTY)
                .collect(Collectors.toList());

        for (User faculty : facultyMembers) {
            notificationService.sendNotification(
                    faculty,
                    "Student Quiz Topic Requested",
                    "Student " + user.getName() + " (" + (user.getRollNumber() != null ? user.getRollNumber() : "Student") + ") requested questions for topic: \"" + saved.getTopicTitle() + "\".",
                    NotificationType.QUIZ_TOPIC_REQUESTED,
                    saved.getId(),
                    "QUIZ_TOPIC_REQUEST"
            );
        }

        return QuizTopicRequestDto.fromEntity(saved);
    }

    public List<QuizTopicRequestDto> getTopicRequests(String status) {
        List<QuizTopicRequest> list;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            list = topicRequestRepository.findByStatusOrderByCreatedAtDesc(status.trim().toUpperCase());
        } else {
            list = topicRequestRepository.findAllByOrderByCreatedAtDesc();
        }
        return list.stream().map(QuizTopicRequestDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public QuizTopicDetailResponse fulfillTopicRequest(Long requestId, FulfillQuizTopicRequest fulfillDto) {
        User faculty = authService.getCurrentAuthenticatedUser();
        if (faculty.getRole() != Role.ROLE_FACULTY && faculty.getRole() != Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Only faculty members or administrators can add questions to fulfill student topic requests.");
        }

        QuizTopicRequest req = topicRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz topic request not found with ID: " + requestId));

        if ("FULFILLED".equalsIgnoreCase(req.getStatus())) {
            throw new IllegalStateException("This quiz topic request has already been fulfilled.");
        }

        if (fulfillDto.getQuestions() == null || fulfillDto.getQuestions().isEmpty()) {
            throw new IllegalArgumentException("At least one quiz question is required to fulfill this request.");
        }

        String title = fulfillDto.getTitle() != null && !fulfillDto.getTitle().trim().isEmpty()
                ? fulfillDto.getTitle().trim()
                : req.getTopicTitle();
        String courseCode = fulfillDto.getCourseCode() != null && !fulfillDto.getCourseCode().trim().isEmpty()
                ? fulfillDto.getCourseCode().trim().toUpperCase()
                : req.getCourseCode();
        String difficulty = fulfillDto.getDifficulty() != null && !fulfillDto.getDifficulty().trim().isEmpty()
                ? fulfillDto.getDifficulty().trim()
                : req.getDifficulty();

        String topicKey = "TOPIC_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        QuizTopic topic = new QuizTopic(
                topicKey,
                title,
                courseCode,
                req.getDepartment(),
                "Curated questions requested by " + req.getRequesterName() + " (" + (req.getRequesterRollNumber() != null ? req.getRequesterRollNumber() : "Student") + "). Verified and added by " + faculty.getName() + " (" + faculty.getDepartment() + ").",
                difficulty,
                Math.max(5, fulfillDto.getQuestions().size() * 2),
                faculty,
                faculty.getName() + " (" + faculty.getDepartment() + ")"
        );

        for (FulfillQuizTopicRequest.QuestionInput q : fulfillDto.getQuestions()) {
            QuizQuestionItem item = new QuizQuestionItem(
                    topic,
                    q.getQuestionText().trim(),
                    q.getOptionA() != null ? q.getOptionA().trim() : "Option A",
                    q.getOptionB() != null ? q.getOptionB().trim() : "Option B",
                    q.getOptionC() != null ? q.getOptionC().trim() : "Option C",
                    q.getOptionD() != null ? q.getOptionD().trim() : "Option D",
                    q.getCorrectIndex() != null ? q.getCorrectIndex() : 0,
                    q.getExplanation() != null ? q.getExplanation().trim() : "Verified by institutional faculty."
            );
            topic.addQuestion(item);
        }

        QuizTopic savedTopic = quizTopicRepository.save(topic);

        req.setStatus("FULFILLED");
        req.setFacultyNotes(fulfillDto.getFacultyNotes() != null ? fulfillDto.getFacultyNotes().trim() : "Questions reviewed, verified, and added to the academic quiz bank.");
        req.setFulfilledByName(faculty.getName());
        req.setCreatedTopicId(savedTopic.getId());
        req.setResolvedAt(LocalDateTime.now());
        topicRequestRepository.save(req);

        // Notify requesting student
        userRepository.findById(req.getRequesterId()).ifPresent(student -> {
            notificationService.sendNotification(
                    student,
                    "Quiz Topic & Questions Added!",
                    "Faculty " + faculty.getName() + " has added questions for your requested topic \"" + savedTopic.getTitle() + "\". You can now practice it in the Quiz module!",
                    NotificationType.QUIZ_TOPIC_FULFILLED,
                    savedTopic.getId(),
                    "QUIZ_TOPIC_FULFILLED"
            );
        });

        return QuizTopicDetailResponse.fromEntity(savedTopic);
    }

    @Transactional
    public QuizTopicDetailResponse createDirectTopic(String title, String courseCode, String department,
                                                     String description, String difficulty, Integer estimatedMinutes,
                                                     List<FulfillQuizTopicRequest.QuestionInput> questions) {
        User user = authService.getCurrentAuthenticatedUser();
        String topicKey = "TOPIC_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        QuizTopic topic = new QuizTopic(
                topicKey,
                title.trim(),
                courseCode != null ? courseCode.trim().toUpperCase() : "GENERAL",
                department != null ? department.trim() : user.getDepartment(),
                description,
                difficulty != null ? difficulty : "INTERMEDIATE",
                estimatedMinutes != null ? estimatedMinutes : 10,
                user,
                user.getName()
        );

        if (questions != null) {
            for (FulfillQuizTopicRequest.QuestionInput q : questions) {
                QuizQuestionItem item = new QuizQuestionItem(
                        topic,
                        q.getQuestionText().trim(),
                        q.getOptionA() != null ? q.getOptionA().trim() : "Option A",
                        q.getOptionB() != null ? q.getOptionB().trim() : "Option B",
                        q.getOptionC() != null ? q.getOptionC().trim() : "Option C",
                        q.getOptionD() != null ? q.getOptionD().trim() : "Option D",
                        q.getCorrectIndex() != null ? q.getCorrectIndex() : 0,
                        q.getExplanation() != null ? q.getExplanation().trim() : "Academic explanation provided."
                );
                topic.addQuestion(item);
            }
        }

        QuizTopic saved = quizTopicRepository.save(topic);
        return QuizTopicDetailResponse.fromEntity(saved);
    }
}
