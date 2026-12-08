package com.passiton.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.passiton.dto.FlashcardDto;
import com.passiton.dto.QuizQuestion;
import com.passiton.dto.QuizRequest;
import com.passiton.dto.QuizStudySet;
import com.passiton.model.ResourceItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class AIService {

    private static final Logger log = LoggerFactory.getLogger(AIService.class);

    private final ResourceService resourceService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${gemini.api-key:}")
    private String defaultGeminiApiKey;

    @Value("${gemini.model:gemini-1.5-flash}")
    private String geminiModel;

    public AIService(ResourceService resourceService, ObjectMapper objectMapper) {
        this.resourceService = resourceService;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public QuizStudySet generateStudySet(QuizRequest request) {
        String topic = request.getTopicContent();
        String courseCode = request.getCourseCode();

        if (request.getResourceItemId() != null) {
            ResourceItem item = resourceService.getResourceEntityById(request.getResourceItemId());
            if (item != null) {
                if (topic == null || topic.trim().isEmpty()) {
                    topic = item.getTitle() + ": " + (item.getDescription() != null ? item.getDescription() : "");
                }
                if (courseCode == null || courseCode.trim().isEmpty()) {
                    courseCode = item.getCourseCode();
                }
            }
        }

        if (topic == null || topic.trim().isEmpty()) {
            topic = "General Academic Revision";
        }

        String effectiveKey = (request.getApiKey() != null && !request.getApiKey().trim().isEmpty())
                ? request.getApiKey().trim()
                : defaultGeminiApiKey;

        if (effectiveKey != null && !effectiveKey.trim().isEmpty()) {
            try {
                QuizStudySet geminiResult = callGeminiApi(effectiveKey.trim(), topic, courseCode);
                if (geminiResult != null && geminiResult.getQuestions() != null && !geminiResult.getQuestions().isEmpty()) {
                    log.info("Successfully generated quiz and flashcards via Gemini API for course '{}'", courseCode);
                    return geminiResult;
                }
            } catch (Exception e) {
                log.warn("Gemini API generation failed ({}: {}). Falling back to structured study generator.",
                        e.getClass().getSimpleName(), e.getMessage());
            }
        }

        return buildStructuredStudySet(topic, courseCode);
    }

    private QuizStudySet callGeminiApi(String apiKey, String topic, String courseCode) throws Exception {
        String effectiveCourse = (courseCode != null && !courseCode.trim().isEmpty()) ? courseCode.trim() : "GENERAL ACADEMIC";
        String prompt = "You are an expert university professor creating study revision materials for college students.\n"
                + "Generate an academic study set for:\n"
                + "Course Code: " + effectiveCourse + "\n"
                + "Content / Topic to cover: " + topic + "\n\n"
                + "Requirements:\n"
                + "1. Create 4 to 5 multiple-choice questions testing core concepts, calculations, or theory.\n"
                + "   - 'id': string\n"
                + "   - 'question': string question\n"
                + "   - 'options': array of exactly 4 strings\n"
                + "   - 'correctIndex': integer 0 to 3 pointing to the correct option\n"
                + "   - 'explanation': clear academic explanation of why this answer is correct\n"
                + "2. Create 4 to 5 flashcards testing key definitions, theorems, or design rules.\n"
                + "   - 'id': string\n"
                + "   - 'frontPrompt': prompt question or term\n"
                + "   - 'backAnswer': comprehensive answer or explanation\n"
                + "   - 'keyConcept': short concept tag (e.g. Memory Layout, Circuit Law, Time Complexity)\n\n"
                + "Respond strictly with valid JSON conforming to this structure:\n"
                + "{\n"
                + "  \"questions\": [\n"
                + "    {\"id\": \"q1\", \"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctIndex\": 0, \"explanation\": \"...\"}\n"
                + "  ],\n"
                + "  \"flashcards\": [\n"
                + "    {\"id\": \"fc1\", \"frontPrompt\": \"...\", \"backAnswer\": \"...\", \"keyConcept\": \"...\"}\n"
                + "  ]\n"
                + "}";

        // Prepare Gemini generateContent payload
        String requestJson = objectMapper.writeValueAsString(java.util.Map.of(
                "contents", List.of(
                        java.util.Map.of(
                                "parts", List.of(
                                        java.util.Map.of("text", prompt)
                                )
                        )
                ),
                "generationConfig", java.util.Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.3
                )
        ));

        String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent?key=" + apiKey;

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .timeout(Duration.ofSeconds(20))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                .build();

        HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Gemini API returned status " + response.statusCode() + ": " + response.body());
        }

        JsonNode rootNode = objectMapper.readTree(response.body());
        JsonNode candidates = rootNode.path("candidates");
        if (candidates.isMissingNode() || !candidates.isArray() || candidates.isEmpty()) {
            throw new RuntimeException("Gemini API returned no candidates");
        }

        JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
        if (textNode.isMissingNode() || textNode.asText().trim().isEmpty()) {
            throw new RuntimeException("Gemini candidate part had empty text");
        }

        String rawJson = textNode.asText().trim();
        // Remove code block markdown if present
        if (rawJson.startsWith("```json")) {
            rawJson = rawJson.substring(7);
        } else if (rawJson.startsWith("```")) {
            rawJson = rawJson.substring(3);
        }
        if (rawJson.endsWith("```")) {
            rawJson = rawJson.substring(0, rawJson.length() - 3);
        }
        rawJson = rawJson.trim();

        JsonNode studySetNode = objectMapper.readTree(rawJson);

        List<QuizQuestion> questions = new ArrayList<>();
        JsonNode questionsNode = studySetNode.path("questions");
        if (questionsNode.isArray()) {
            for (JsonNode qn : questionsNode) {
                String id = qn.has("id") && !qn.get("id").asText().isEmpty() ? qn.get("id").asText() : UUID.randomUUID().toString();
                String question = qn.path("question").asText("");
                List<String> options = new ArrayList<>();
                if (qn.path("options").isArray()) {
                    for (JsonNode opt : qn.path("options")) {
                        options.add(opt.asText());
                    }
                }
                int correctIndex = qn.path("correctIndex").asInt(0);
                String explanation = qn.path("explanation").asText("");
                if (!question.isEmpty() && options.size() >= 2) {
                    questions.add(new QuizQuestion(id, question, options, correctIndex, explanation));
                }
            }
        }

        List<FlashcardDto> flashcards = new ArrayList<>();
        JsonNode flashcardsNode = studySetNode.path("flashcards");
        if (flashcardsNode.isArray()) {
            for (JsonNode fn : flashcardsNode) {
                String id = fn.has("id") && !fn.get("id").asText().isEmpty() ? fn.get("id").asText() : UUID.randomUUID().toString();
                String frontPrompt = fn.path("frontPrompt").asText("");
                String backAnswer = fn.path("backAnswer").asText("");
                String keyConcept = fn.path("keyConcept").asText("Key Concept");
                if (!frontPrompt.isEmpty() && !backAnswer.isEmpty()) {
                    flashcards.add(new FlashcardDto(id, frontPrompt, backAnswer, keyConcept));
                }
            }
        }

        if (questions.isEmpty() && flashcards.isEmpty()) {
            throw new RuntimeException("Gemini output parsed to 0 questions and 0 flashcards");
        }

        return new QuizStudySet(topic, effectiveCourse, questions, flashcards);
    }

    private QuizStudySet buildStructuredStudySet(String topic, String courseCode) {
        List<QuizQuestion> questions = new ArrayList<>();
        List<FlashcardDto> flashcards = new ArrayList<>();

        String lowerTopic = topic.toLowerCase();

        if (lowerTopic.contains("data structure") || lowerTopic.contains("algorithm") || (courseCode != null && courseCode.contains("CS"))) {
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "What is the worst-case time complexity of standard Quicksort algorithm?",
                    Arrays.asList("O(n log n)", "O(n²)", "O(log n)", "O(n)"),
                    1,
                    "Quicksort exhibits O(n²) worst-case complexity when the pivot chosen is consistently the smallest or largest element (e.g. already sorted array with unbalanced partitioning)."
            ));
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "Which data structure follows the LIFO (Last-In, First-Out) principle?",
                    Arrays.asList("Queue", "Stack", "Binary Search Tree", "Linked List"),
                    1,
                    "A Stack strictly adheres to LIFO, where items inserted most recently are the first to be retrieved or removed."
            ));
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "What is the average lookup time in a well-distributed Hash Table?",
                    Arrays.asList("O(1)", "O(n)", "O(log n)", "O(n log n)"),
                    0,
                    "Under simple uniform hashing without high collision frequency, hash table lookup, insertion, and deletion operate in O(1) average time."
            ));

            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "What is the difference between Array and LinkedList in memory allocation?",
                    "Arrays allocate contiguous memory blocks of fixed size; Linked Lists allocate nodes dynamically across arbitrary heap memory connected by pointers.",
                    "Memory Layout"
            ));
            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "Define Dijkstra's Algorithm and its primary limitation.",
                    "Dijkstra finds single-source shortest paths in weighted graphs; it requires non-negative edge weights to guarantee correct optimality.",
                    "Graph Algorithms"
            ));
            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "Explain the concept of Space-Time Tradeoff in Dynamic Programming.",
                    "Dynamic programming stores intermediate subproblem results in a memoization table (consuming space) to eliminate redundant exponential recalculations (saving time).",
                    "Algorithm Design"
            ));
        } else if (lowerTopic.contains("circuit") || lowerTopic.contains("electric") || lowerTopic.contains("hardware") || (courseCode != null && courseCode.contains("EE"))) {
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "What does Kirchhoff's Current Law (KCL) state regarding a node in an electric circuit?",
                    Arrays.asList(
                            "The sum of currents entering a node equals the sum of currents leaving it",
                            "The total voltage drop around any closed loop is zero",
                            "Current is inversely proportional to temperature",
                            "Power dissipated equals voltage divided by resistance"
                    ),
                    0,
                    "KCL is based on the conservation of electric charge: the algebraic sum of currents meeting at any electrical node is zero."
            ));
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "Which instrument is primarily used to observe and analyze varying electrical signal voltages over time?",
                    Arrays.asList("Digital Multimeter", "Oscilloscope", "Spectrum Analyzer", "Function Generator"),
                    1,
                    "An oscilloscope displays a two-dimensional plot of electrical signal voltage as a function of time."
            ));

            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "State Ohm's Law and its mathematical equation.",
                    "The current flowing through a conductor between two points is directly proportional to voltage across the points: V = I × R.",
                    "Circuit Theory"
            ));
            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "What is the primary function of a decoupling capacitor near an IC?",
                    "Decoupling capacitors suppress high-frequency noise on power supply lines and supply instantaneous transient current during high-speed switching.",
                    "PCB & Hardware Design"
            ));
        } else {
            // General academic revision topics
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "In academic research and study, what does peer review primarily validate?",
                    Arrays.asList(
                            "Scientific rigor, methodology, and validity of conclusions",
                            "Commercial profitability of the findings",
                            "Speed of manuscript submission",
                            "Number of citations in non-academic blogs"
                    ),
                    0,
                    "Peer review provides independent evaluation by subject experts to assess methodology, accuracy, novelty, and validity before scholarly distribution."
            ));
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "Which learning technique utilizes active recall combined with systematically increasing intervals?",
                    Arrays.asList("Passive Highlighting", "Spaced Repetition", "Cramming", "Linear Memorization"),
                    1,
                    "Spaced repetition leverages the psychological spacing effect to reinforce memory retention by reviewing material right before forgetting occurs."
            ));
            questions.add(new QuizQuestion(
                    UUID.randomUUID().toString(),
                    "What is the ethical importance of citing academic reference sources properly?",
                    Arrays.asList(
                            "Acknowledges intellectual contributions and prevents plagiarism",
                            "Guarantees automatic acceptance into graduate programs",
                            "Eliminates the requirement for independent research",
                            "Satisfies printing margin requirements"
                    ),
                    0,
                    "Proper academic citations attribute intellectual ownership to original authors, provide verification trails for readers, and uphold academic integrity."
            ));

            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "What is the Feynman Technique for mastering complex academic concepts?",
                    "Explain the concept in simple, jargon-free language as if teaching a beginner. Identify gaps in your explanation, consult reference material, and refine until clear.",
                    "Study Methodology"
            ));
            flashcards.add(new FlashcardDto(
                    UUID.randomUUID().toString(),
                    "Define the difference between Primary and Secondary academic sources.",
                    "Primary sources provide firsthand evidence or original empirical data (lab logs, manuscripts); secondary sources analyze, interpret, or summarize primary sources (textbooks, review articles).",
                    "Research Literacy"
            ));
        }

        return new QuizStudySet(topic, courseCode != null ? courseCode : "CAMPUS-GENERAL", questions, flashcards);
    }
}
