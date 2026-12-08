package com.passiton.config;

import com.passiton.model.*;
import com.passiton.repository.ResourceItemRepository;
import com.passiton.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ResourceItemRepository resourceRepository;
    private final com.passiton.repository.QuizTopicRepository quizTopicRepository;
    private final PasswordEncoder passwordEncoder;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    public DatabaseInitializer(UserRepository userRepository,
                               ResourceItemRepository resourceRepository,
                               com.passiton.repository.QuizTopicRepository quizTopicRepository,
                               PasswordEncoder passwordEncoder,
                               org.springframework.jdbc.core.JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.quizTopicRepository = quizTopicRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        try {
            jdbcTemplate.execute("ALTER TABLE wishlist_items DROP FOREIGN KEY FKoukwwxdh69nneoqtb2ujy73py");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE wishlist_items DROP KEY uk_user_resource_wishlist");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE wishlist_items DROP COLUMN resource_item_id");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE wishlist_items MODIFY COLUMN resource_id BIGINT NOT NULL");
        } catch (Exception ignored) {}

        userRepository.findByEmail("student@campus.edu").ifPresent(s -> {
            if (s.getRollNumber() == null || s.getRollNumber().isBlank()) {
                s.setRollNumber("2024CS101");
                userRepository.save(s);
            }
        });
        userRepository.findByEmail("faculty@campus.edu").ifPresent(f -> {
            if (f.getEmployeeId() == null || f.getEmployeeId().isBlank()) {
                f.setEmployeeId("FAC-EE-042");
                userRepository.save(f);
            }
        });

        if (userRepository.count() == 0) {
            User student = new User("Rahul Sharma", "student@campus.edu", passwordEncoder.encode("Pass1234!"),
                    "Computer Science", Role.ROLE_STUDENT, true, false);
            student.setRollNumber("2024CS101");
            student.setTrustScore(95);

            User faculty = new User("Dr. Ananya Iyer", "faculty@campus.edu", passwordEncoder.encode("Pass1234!"),
                    "Electrical Engineering", Role.ROLE_FACULTY, true, false);
            faculty.setEmployeeId("FAC-EE-042");
            faculty.setTrustScore(100);

            User admin = new User("System Administrator", "admin@campus.edu", passwordEncoder.encode("Pass1234!"),
                    "Information Technology", Role.ROLE_ADMIN, true, false);
            admin.setTrustScore(100);

            userRepository.save(student);
            userRepository.save(faculty);
            userRepository.save(admin);

            // Seed realistic campus resources with zero fake reviews/metrics
            ResourceItem item1 = new ResourceItem();
            item1.setTitle("CS101 Data Structures & Algorithms Comprehensive Lecture Notes");
            item1.setDescription("Complete semester lecture notes covering Asymptotic Analysis, Stacks, Queues, Balanced Binary Trees, Graph Traversal (BFS/DFS), and Dynamic Programming. Annotated with professor commentary.");
            item1.setCourseCode("CS101");
            item1.setDepartment("Computer Science");
            item1.setCategory(ResourceCategory.LECTURE_NOTES);
            item1.setListingType(ListingType.DIGITAL_DOWNLOAD);
            item1.setConditionStatus(ItemCondition.NOT_APPLICABLE);
            item1.setLocation("Computer Science Department Digital Archive");
            item1.setFileName("CS101_Lecture_Notes_Full_Semester.pdf");
            item1.setFileSize(4280192L);
            item1.setUploader(faculty);
            item1.setAvailability(AvailabilityStatus.AVAILABLE);
            item1.setDownloadCount(0);
            item1.setAverageRating(0.0);
            item1.setReviewCount(0);

            ResourceItem item2 = new ResourceItem();
            item2.setTitle("Digital Electronics Lab Component Kit & Breadboard");
            item2.setDescription("Includes solderless breadboard (830 tie points), assorted jumper wires, logic gates (7400, 7408, 7432), 555 timer ICs, LEDs, and resistor pack. Available for 14-day loan to enrolled EE/CS students.");
            item2.setCourseCode("EE201");
            item2.setDepartment("Electrical Engineering");
            item2.setCategory(ResourceCategory.LAB_HARDWARE);
            item2.setListingType(ListingType.PHYSICAL_BORROW);
            item2.setConditionStatus(ItemCondition.GOOD);
            item2.setLocation("VLSI & Digital Hardware Lab, Room 304");
            item2.setUploader(faculty);
            item2.setAvailability(AvailabilityStatus.AVAILABLE);
            item2.setDownloadCount(0);
            item2.setAverageRating(0.0);
            item2.setReviewCount(0);

            ResourceItem item3 = new ResourceItem();
            item3.setTitle("Discrete Mathematics and Its Applications (Kenneth Rosen)");
            item3.setDescription("Hardcover reference textbook for Discrete Structures. Clean pages with minimal pencil marks. Looking to exchange for Database Management Systems textbook (Ramakrishnan or Silberschatz).");
            item3.setCourseCode("CS202");
            item3.setDepartment("Computer Science");
            item3.setCategory(ResourceCategory.TEXTBOOK);
            item3.setListingType(ListingType.PHYSICAL_EXCHANGE);
            item3.setConditionStatus(ItemCondition.GOOD);
            item3.setLocation("Central Campus Library Reading Area");
            item3.setUploader(student);
            item3.setAvailability(AvailabilityStatus.AVAILABLE);
            item3.setDownloadCount(0);
            item3.setAverageRating(0.0);
            item3.setReviewCount(0);

            ResourceItem item4 = new ResourceItem();
            item4.setTitle("Arduino UNO R3 & Sensor Kit for Embedded Systems");
            item4.setDescription("Original Arduino Uno R3 board with ultrasonic sensor (HC-SR04), DHT11 temperature/humidity sensor, LCD 16x2 module, and USB programming cable. Requires min trust score 75.");
            item4.setCourseCode("EE305");
            item4.setDepartment("Electrical Engineering");
            item4.setCategory(ResourceCategory.LAB_HARDWARE);
            item4.setListingType(ListingType.PHYSICAL_BORROW);
            item4.setConditionStatus(ItemCondition.LIKE_NEW);
            item4.setLocation("Robotics & Automation Club Desk");
            item4.setUploader(student);
            item4.setAvailability(AvailabilityStatus.AVAILABLE);
            item4.setDownloadCount(0);
            item4.setAverageRating(0.0);
            item4.setReviewCount(0);

            ResourceItem item5 = new ResourceItem();
            item5.setTitle("Engineering Physics Mid-Term & Final Exam Question Archive");
            item5.setDescription("Compilation of past 3 years semester question papers with step-by-step mathematical solutions for Optics, Quantum Mechanics, and Electrodynamics.");
            item5.setCourseCode("PHY101");
            item5.setDepartment("Applied Sciences");
            item5.setCategory(ResourceCategory.EXAM_PAPER);
            item5.setListingType(ListingType.DIGITAL_DOWNLOAD);
            item5.setConditionStatus(ItemCondition.NOT_APPLICABLE);
            item5.setLocation("Department Noticeboard Archive");
            item5.setFileName("PHY101_Past_Papers_Solved.pdf");
            item5.setFileSize(2150400L);
            item5.setUploader(faculty);
            item5.setAvailability(AvailabilityStatus.AVAILABLE);
            item5.setDownloadCount(0);
            item5.setAverageRating(0.0);
            item5.setReviewCount(0);

            ResourceItem item6 = new ResourceItem();
            item6.setTitle("Engineering Mechanics (Timoshenko & Young) - Pre-owned");
            item6.setDescription("Paperback textbook for First Year Statics and Dynamics. Selling at fixed student discount price due to course completion.");
            item6.setCourseCode("ME101");
            item6.setDepartment("Mechanical Engineering");
            item6.setCategory(ResourceCategory.TEXTBOOK);
            item6.setListingType(ListingType.PHYSICAL_BUY);
            item6.setConditionStatus(ItemCondition.GOOD);
            item6.setPrice(new BigDecimal("350.00"));
            item6.setLocation("Mechanical Workshop Gate 2");
            item6.setUploader(student);
            item6.setAvailability(AvailabilityStatus.AVAILABLE);
            item6.setDownloadCount(0);
            item6.setAverageRating(0.0);
            item6.setReviewCount(0);

            resourceRepository.save(item1);
            resourceRepository.save(item2);
            resourceRepository.save(item3);
            resourceRepository.save(item4);
            resourceRepository.save(item5);
            resourceRepository.save(item6);

            // Faculty-Only Confidential Resources
            ResourceItem item7 = new ResourceItem();
            item7.setTitle("EE201 Midterm Examination Official Solution Key & Grading Rubric");
            item7.setDescription("Confidential instructor grading rubric and complete mathematical solution breakdown for EE201 Midterm exam. Strictly for instructional faculty only.");
            item7.setCourseCode("EE201");
            item7.setDepartment("Electrical Engineering");
            item7.setCategory(ResourceCategory.EXAM_PAPER);
            item7.setListingType(ListingType.DIGITAL_DOWNLOAD);
            item7.setConditionStatus(ItemCondition.NOT_APPLICABLE);
            item7.setLocation("Department Faculty Archive");
            item7.setFileName("EE201_Midterm_Official_Key_Rubric.pdf");
            item7.setFileSize(1485760L);
            item7.setUploader(faculty);
            item7.setAvailability(AvailabilityStatus.AVAILABLE);
            item7.setVisibility(ResourceVisibility.FACULTY_ONLY);
            item7.setDownloadCount(0);
            item7.setAverageRating(0.0);
            item7.setReviewCount(0);

            ResourceItem item8 = new ResourceItem();
            item8.setTitle("CS101 Instructor Master Lecture Guide & Exam Problem Bank");
            item8.setDescription("Curated instructor repository containing unpublished quiz questions, mid-semester test bank with answers, and syllabus timing guide.");
            item8.setCourseCode("CS101");
            item8.setDepartment("Computer Science");
            item8.setCategory(ResourceCategory.LECTURE_NOTES);
            item8.setListingType(ListingType.DIGITAL_DOWNLOAD);
            item8.setConditionStatus(ItemCondition.NOT_APPLICABLE);
            item8.setLocation("Faculty Course Portal");
            item8.setFileName("CS101_Instructor_Guide_Exam_Bank.pdf");
            item8.setFileSize(3145728L);
            item8.setUploader(faculty);
            item8.setAvailability(AvailabilityStatus.AVAILABLE);
            item8.setVisibility(ResourceVisibility.FACULTY_ONLY);
            item8.setDownloadCount(0);
            item8.setAverageRating(0.0);
            item8.setReviewCount(0);

            ResourceItem item9 = new ResourceItem();
            item9.setTitle("VLSI & Embedded Systems Laboratory - Master Calibration Rig & Probe Station");
            item9.setDescription("High-precision laboratory calibration equipment and master oscilloscope probe sets. Designated for faculty research and instructor-supervised thesis work only.");
            item9.setCourseCode("EE305");
            item9.setDepartment("Electrical Engineering");
            item9.setCategory(ResourceCategory.LAB_HARDWARE);
            item9.setListingType(ListingType.PHYSICAL_BORROW);
            item9.setConditionStatus(ItemCondition.LIKE_NEW);
            item9.setLocation("Faculty Research Lab 402");
            item9.setUploader(faculty);
            item9.setAvailability(AvailabilityStatus.AVAILABLE);
            item9.setVisibility(ResourceVisibility.FACULTY_ONLY);
            item9.setDownloadCount(0);
            item9.setAverageRating(0.0);
            item9.setReviewCount(0);

            resourceRepository.save(item7);
            resourceRepository.save(item8);
            resourceRepository.save(item9);
        }

        seedPaidCoursesForBranches();
        seedAvailableQuizTopics();
    }

    private void seedAvailableQuizTopics() {
        if (quizTopicRepository.count() > 0) return;

        User instructor = userRepository.findByEmail("faculty@campus.edu").orElse(null);
        String facultySignature = instructor != null ? instructor.getName() + " (Faculty Evaluator)" : "Institutional Faculty Board";

        // 1. Data Structures & Algorithms
        QuizTopic t1 = new QuizTopic(
                "DSA_TREES_GRAPHS",
                "Data Structures: Trees, Graphs & Dynamic Programming",
                "CS101",
                "Computer Science",
                "Core conceptual questions on balanced trees, shortest path graph algorithms, hash collision strategies, and dynamic programming optimizations.",
                "ADVANCED",
                12,
                instructor,
                facultySignature
        );
        t1.addQuestion(new QuizQuestionItem(t1,
                "What is the worst-case time complexity of standard Quicksort algorithm?",
                "O(n log n)", "O(n²)", "O(log n)", "O(n)",
                1, "Quicksort exhibits O(n²) worst-case complexity when the chosen pivot is consistently the smallest or largest element (e.g., an already sorted array with naive pivot selection)."));
        t1.addQuestion(new QuizQuestionItem(t1,
                "Which data structure strictly adheres to the LIFO (Last-In, First-Out) principle?",
                "Queue", "Stack", "Binary Search Tree", "Linked List",
                1, "A Stack strictly operates on LIFO order, where elements inserted most recently are popped first."));
        t1.addQuestion(new QuizQuestionItem(t1,
                "What is the primary condition required by Dijkstra's shortest path algorithm?",
                "Non-negative edge weights", "Acyclic graph structure", "Undirected edges only", "Negative cycles permitted",
                0, "Dijkstra's greedy paradigm requires all edge weights to be non-negative to guarantee that shortest distances are monotonically finalized."));
        t1.addQuestion(new QuizQuestionItem(t1,
                "What is the maximum height difference allowed between left and right subtrees in an AVL tree?",
                "0", "1", "2", "log n",
                1, "An AVL tree maintains the balance factor property where height(left) - height(right) is in {-1, 0, 1} for every node."));
        t1.addQuestion(new QuizQuestionItem(t1,
                "What is the core benefit of Memoization in Dynamic Programming?",
                "Stores solved subproblem solutions to prevent redundant recomputation", "Converts recursive algorithms to greedy algorithms", "Eliminates call stack memory usage completely", "Guarantees logarithmic space complexity",
                0, "Memoization caches intermediate subproblem solutions, converting exponential time complexity into polynomial time."));
        quizTopicRepository.save(t1);

        // 2. Operating Systems
        QuizTopic t2 = new QuizTopic(
                "OS_CONCURRENCY",
                "Operating Systems: Concurrency, Virtual Memory & Deadlocks",
                "CS204",
                "Computer Science",
                "Process synchronization, Coffman deadlock conditions, page fault resolution, and CPU scheduling paradigms.",
                "INTERMEDIATE",
                10,
                instructor,
                facultySignature
        );
        t2.addQuestion(new QuizQuestionItem(t2,
                "Which of the following is NOT one of Coffman's four conditions required for deadlock?",
                "Mutual Exclusion", "Hold and Wait", "Preemptive Resource Allocation", "Circular Wait",
                2, "Deadlock requires No Preemption. Preemptive resource allocation is actually a strategy used to break and prevent deadlocks."));
        t2.addQuestion(new QuizQuestionItem(t2,
                "What is Belady's Anomaly in operating systems?",
                "Page faults decrease when more frames are allocated", "Page faults increase when more frames are allocated under FIFO", "CPU utilization drops to zero during thrashing", "Process starvation under priority scheduling",
                1, "Belady's Anomaly describes the counterintuitive behavior under FIFO replacement where increasing the number of physical frames results in more page faults."));
        t2.addQuestion(new QuizQuestionItem(t2,
                "What hardware component caches virtual-to-physical address translations to accelerate memory access?",
                "Translation Lookaside Buffer (TLB)", "Instruction Cache", "Memory Management Unit Register", "Direct Memory Access (DMA)",
                0, "The TLB is a high-speed associative hardware cache that stores recent virtual-to-physical page mappings."));
        t2.addQuestion(new QuizQuestionItem(t2,
                "What is the key difference between a Mutex and a Semaphore?",
                "A Mutex has ownership semantics; a Semaphore is a signaling mechanism", "Semaphores cannot handle binary states", "Mutexes operate only in hardware", "Semaphores cannot prevent race conditions",
                0, "A Mutex can only be unlocked by the thread that locked it (ownership). A Semaphore is an integer counter that can be signaled by any thread."));
        quizTopicRepository.save(t2);

        // 3. Database Systems
        QuizTopic t3 = new QuizTopic(
                "DBMS_TRANSACTIONS",
                "Database Systems: ACID Properties, Normalization & B+ Trees",
                "CS208",
                "Computer Science",
                "Transaction isolation levels, Boyce-Codd Normal Form, B+ Tree index design, and Write-Ahead Logging (WAL).",
                "INTERMEDIATE",
                10,
                instructor,
                facultySignature
        );
        t3.addQuestion(new QuizQuestionItem(t3,
                "Which ANSI SQL transaction isolation level completely prevents dirty reads, non-repeatable reads, and phantom reads?",
                "Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable",
                3, "Serializable is the strictest isolation level, executing concurrent transactions such that the end result is equivalent to serial execution."));
        t3.addQuestion(new QuizQuestionItem(t3,
                "Why are B+ Trees preferred over standard B-Trees for database index structures?",
                "All record pointers reside in sequentially linked leaf nodes for fast range scans", "B+ Trees require less memory per node", "B+ Trees do not require rebalancing", "B+ Trees store duplicate keys randomly",
                0, "In a B+ Tree, leaf nodes contain all keys and data pointers and are linked in a linked list, allowing efficient sequential range queries."));
        t3.addQuestion(new QuizQuestionItem(t3,
                "What is the strict condition required for a relation to be in Boyce-Codd Normal Form (BCNF)?",
                "For every non-trivial functional dependency X -> Y, X must be a superkey", "Every non-prime attribute must depend on the primary key", "No multi-valued dependencies exist", "Every table must have a surrogate key",
                0, "BCNF requires that the left-hand side (determinant) of every non-trivial functional dependency must be a superkey."));
        t3.addQuestion(new QuizQuestionItem(t3,
                "What does the Write-Ahead Logging (WAL) protocol mandate in database recovery?",
                "Log records must be written to stable storage before corresponding data pages are flushed to disk", "Transactions must be committed before logging", "Data pages must be written synchronously with index updates", "Rollback segments are written after transaction termination",
                0, "WAL ensures that any change is recorded in a persistent append-only log before the actual modified database pages are written to disk."));
        quizTopicRepository.save(t3);

        // 4. Computer Networks & Security
        QuizTopic t4 = new QuizTopic(
                "NETWORKS_SECURITY",
                "Computer Networks & Security Protocols: TCP/IP & Cryptography",
                "CS302",
                "Computer Science",
                "Transport layer handshakes, OSI architecture, routing protocols, and symmetric vs asymmetric encryption.",
                "INTERMEDIATE",
                10,
                instructor,
                facultySignature
        );
        t4.addQuestion(new QuizQuestionItem(t4,
                "What is the exact sequence of packets exchanged during a standard TCP three-way handshake?",
                "SYN -> SYN-ACK -> ACK", "ACK -> SYN -> ACK", "SYN -> ACK -> DATA", "FIN -> ACK -> FIN-ACK",
                0, "Client sends SYN, server replies with SYN-ACK, client acknowledges with ACK to establish a full-duplex TCP socket."));
        t4.addQuestion(new QuizQuestionItem(t4,
                "Which OSI model layer is responsible for end-to-end transport and flow control?",
                "Layer 2 (Data Link)", "Layer 3 (Network)", "Layer 4 (Transport)", "Layer 7 (Application)",
                2, "Layer 4 (Transport Layer, e.g. TCP/UDP) provides end-to-end communication, segmentation, flow control, and port multiplexing."));
        t4.addQuestion(new QuizQuestionItem(t4,
                "What protocol maps an IPv4 address to a physical MAC address on a local area network?",
                "DNS", "DHCP", "ARP", "ICMP",
                2, "Address Resolution Protocol (ARP) translates layer 3 IP addresses to layer 2 hardware MAC addresses on local subnets."));
        t4.addQuestion(new QuizQuestionItem(t4,
                "What is the primary operational advantage of asymmetric cryptography over symmetric cryptography?",
                "Eliminates the requirement to securely share a secret key beforehand", "Significantly faster encryption throughput", "Smaller ciphertext output size", "Requires zero computational overhead",
                0, "Asymmetric encryption uses public/private key pairs, allowing two parties to establish secure communication across untrusted networks without prior shared secrets."));
        quizTopicRepository.save(t4);

        // 5. Machine Learning & AI
        QuizTopic t5 = new QuizTopic(
                "AI_MACHINE_LEARNING",
                "Machine Learning: Neural Networks, Regularization & Evaluation",
                "AIML301",
                "Computer Science",
                "Deep learning foundations, gradient descent, dying ReLU mitigation, and classification metric trade-offs.",
                "ADVANCED",
                12,
                instructor,
                facultySignature
        );
        t5.addQuestion(new QuizQuestionItem(t5,
                "What is the primary function of L2 Regularization (Weight Decay) in neural network training?",
                "Penalizes large weight magnitudes to prevent overfitting", "Forces weights to exactly zero for sparse feature selection", "Increases learning rate automatically", "Replaces gradient descent with closed-form solutions",
                0, "L2 regularization adds the sum of squared weights to the loss function, penalizing large weights and preventing the model from fitting high-frequency noise."));
        t5.addQuestion(new QuizQuestionItem(t5,
                "What causes the 'Dying ReLU' problem in deep neural networks?",
                "Neurons output 0 for negative inputs, producing zero gradients that permanently halt weight updates", "Weights explode to infinity during backpropagation", "Learning rate decays too slowly", "Softmax outputs sum to greater than 1",
                0, "When inputs to a ReLU unit are negative, its output and derivative are both 0. If a large gradient pushes weights into this region, the neuron will never activate again."));
        t5.addQuestion(new QuizQuestionItem(t5,
                "Which evaluation metric is best suited for assessing a classifier trained on highly imbalanced fraud or disease data?",
                "Raw Accuracy", "F1-Score / Precision-Recall AUC", "Mean Squared Error", "Cross-Entropy Loss alone",
                1, "Accuracy is deceptive when 99% of samples belong to the majority class; F1-score balances precision and recall on the minority class."));
        t5.addQuestion(new QuizQuestionItem(t5,
                "In the bias-variance tradeoff, what does high variance typically indicate?",
                "Underfitting the training data", "Overfitting the training data and poor generalization", "Optimal convergence at global minimum", "Vanishing gradients across layers",
                1, "High variance means the model is excessively sensitive to small fluctuations in the training dataset, leading to overfitting and poor performance on unseen test data."));
        quizTopicRepository.save(t5);

        // 6. System Design & Distributed Systems
        QuizTopic t6 = new QuizTopic(
                "SYSTEM_DESIGN_MICROSERVICES",
                "System Design & Distributed Scalability: Caching & Microservices",
                "CS410",
                "Computer Science",
                "CAP theorem, Consistent Hashing, Cache-Aside pattern, and distributed transaction idempotency.",
                "ADVANCED",
                15,
                instructor,
                facultySignature
        );
        t6.addQuestion(new QuizQuestionItem(t6,
                "According to the CAP theorem, what must a distributed system sacrifice in the presence of a network partition?",
                "Latency", "Either Consistency or Availability", "Throughput", "Data Storage",
                1, "Under network partitioning (P), a distributed system must choose between serving stale/unavailable data to guarantee Consistency (CP) or accepting writes with possible divergence to guarantee Availability (AP)."));
        t6.addQuestion(new QuizQuestionItem(t6,
                "How does Consistent Hashing minimize cache reorganization when nodes are added or removed?",
                "Only K/N keys need to be remapped on average where N is the number of nodes", "It hashes keys directly to RAM memory addresses", "It duplicates every key on all servers", "It assigns each server a static sequential IP",
                0, "Consistent Hashing maps both servers and keys to a circular ring, so that adding or removing a cache node only affects keys in adjacent ring segments."));
        t6.addQuestion(new QuizQuestionItem(t6,
                "What is the benefit of making distributed API endpoints idempotent?",
                "Retrying failed requests does not result in duplicate state mutations", "Increases network encryption speed", "Eliminates database indexing requirements", "Permits concurrent unauthenticated writes",
                0, "Idempotent endpoints (e.g. using unique idempotency keys) guarantee that if a network glitch causes a client to retry, the operation executes exactly once."));
        t6.addQuestion(new QuizQuestionItem(t6,
                "In the Cache-Aside pattern, what does the application do on a cache miss?",
                "Reads from the database, writes data to the cache, and returns it to the client", "Throws an unrecoverable exception", "Deletes the cache partition", "Waits for a background thread to populate the cache",
                0, "Cache-Aside loads data on demand: on a miss, the application fetches the record from the primary store, updates the cache, and serves the caller."));
        quizTopicRepository.save(t6);
    }

    private void seedPaidCoursesForBranches() {
        User instructor = userRepository.findByEmail("faculty@campus.edu").orElseGet(() -> {
            User u = new User("Dr. Ananya Iyer", "faculty@campus.edu", passwordEncoder.encode("Pass1234!"),
                    "Electrical Engineering", Role.ROLE_FACULTY, true, false);
            return userRepository.save(u);
        });

        java.util.List<ResourceItem> existing = resourceRepository.findAll();

        createCourseIfMissing(existing, instructor,
                "CS350",
                "Computer Science",
                "CS350 Full-Stack Cloud & Distributed Microservices Mastercourse",
                "Complete industrial software architecture masterclass covering Spring Boot, React 18, Docker containerization, Kubernetes cluster orchestration, Kafka event messaging, and AWS deployment. Includes 36 hours of video lectures, starter templates, and capstone project review.",
                new BigDecimal("499.00"),
                "CS350_Full_Stack_Cloud_Course_Pack.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "EE380",
                "Electrical Engineering",
                "EE380 Embedded Systems, ARM Cortex-M & IoT Firmware Specialization",
                "Hands-on firmware engineering course covering ARM Cortex-M architecture, bare-metal C/C++, RTOS multitasking, I2C/SPI/UART protocols, ESP32 Wi-Fi mesh networking, and hardware debugging. Contains 38 video lectures, PCB schematics, and lab code archives.",
                new BigDecimal("449.00"),
                "EE380_Embedded_Systems_IoT_Mastery.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "ME320",
                "Mechanical Engineering",
                "ME320 Finite Element Analysis (FEA) & Computational Fluid Dynamics (CFD) Certification",
                "Industry-grade mechanical engineering simulation training: ANSYS Workbench, SolidWorks 3D Modeling, structural stress simulation, thermal heat transfer, and aerodynamic analysis. Includes 30 project CAD models and mesh validation reports.",
                new BigDecimal("399.00"),
                "ME320_FEA_CFD_Simulation_Manual.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "CE340",
                "Civil Engineering",
                "CE340 Structural Analysis, Building Information Modeling (BIM) & ETABS Pro",
                "Professional structural design course covering STAAD.Pro, ETABS seismic analysis, Autodesk Revit BIM integration, RCC frame design conforming to national building codes, and foundation engineering. Contains 32 modules and architectural blueprints.",
                new BigDecimal("429.00"),
                "CE340_Structural_BIM_Design_Guide.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "IT360",
                "Information Technology",
                "IT360 Applied Cybersecurity, Ethical Hacking & SOC Defense Bootcamp",
                "Hands-on practical cyber defense masterclass covering Kali Linux, Wireshark packet inspection, OWASP Top 10 web penetration testing, network vulnerability scanning, and SIEM incident detection with Splunk. Includes simulated cyber range labs.",
                new BigDecimal("599.00"),
                "IT360_Cybersecurity_Defense_Course_Files.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "EC330",
                "Electronics & Communication",
                "EC330 VLSI Silicon Design, Verilog HDL & FPGA Synthesis Specialization",
                "Silicon design engineering course covering digital logic synthesis, Verilog/SystemVerilog RTL coding, CMOS layout, and Xilinx Vivado FPGA implementation. Contains testbenches, simulation wave scripts, and ASIC timing closure tutorials.",
                new BigDecimal("499.00"),
                "EC330_VLSI_Verilog_Synthesis_Masterclass.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "PHY220",
                "Applied Sciences",
                "PHY220 Computational Physics, Quantum Mechanics & Numerical Modeling",
                "Advanced scientific simulation course covering MATLAB and Python NumPy/SciPy modeling of quantum wavepackets, electromagnetism simulation, Monte Carlo methods, and Fourier optics. Includes interactive Jupyter notebooks and worked problem solutions.",
                new BigDecimal("349.00"),
                "PHY220_Computational_Physics_Notebooks.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "CHE310",
                "Chemical Engineering",
                "CHE310 Chemical Process Simulation & Aspen Plus Industrial Design",
                "Comprehensive chemical process modeling using Aspen Plus and HYSYS: mass and energy balances, distillation column design, reactor kinetics, heat exchanger networks, and chemical plant economics. Includes simulation flowsheets.",
                new BigDecimal("389.00"),
                "CHE310_Chemical_Process_Simulation_Kit.pdf"
        );

        createCourseIfMissing(existing, instructor,
                "AIML301",
                "Artificial Intelligence and Machine Learning",
                "AIML301 Deep Learning, Computer Vision & Large Language Models Masterclass",
                "Comprehensive AI engineering course covering PyTorch, Transformer architectures, CNN object detection, fine-tuning LLMs with LoRA/QLoRA, and vector database embeddings with LangChain. Includes 40 video modules and GPU code repositories.",
                new BigDecimal("549.00"),
                "AIML301_Deep_Learning_LLM_Bootcamp.pdf"
        );
    }

    private void createCourseIfMissing(java.util.List<ResourceItem> existing, User instructor,
                                       String courseCode, String department, String title,
                                       String description, BigDecimal price, String fileName) {
        boolean alreadyExists = existing.stream().anyMatch(r ->
                courseCode.equalsIgnoreCase(r.getCourseCode()) || title.equalsIgnoreCase(r.getTitle()));
        if (!alreadyExists) {
            ResourceItem course = new ResourceItem();
            course.setTitle(title);
            course.setDescription(description);
            course.setCourseCode(courseCode);
            course.setDepartment(department);
            course.setCategory(ResourceCategory.ONLINE_COURSE);
            course.setListingType(ListingType.PAID_COURSE);
            course.setConditionStatus(ItemCondition.NOT_APPLICABLE);
            course.setPrice(price);
            course.setLocation("Institutional Cloud Learning Portal & Digital Archive");
            course.setFileName(fileName);
            course.setFileSize(8388608L);
            course.setUploader(instructor);
            course.setAvailability(AvailabilityStatus.AVAILABLE);
            course.setVisibility(ResourceVisibility.CAMPUS);
            course.setVerificationStatus(VerificationStatus.APPROVED);
            course.setVerifiedBy(instructor);
            course.setVerifiedAt(java.time.LocalDateTime.now());
            course.setDownloadCount(14);
            course.setAverageRating(4.9);
            course.setReviewCount(8);

            resourceRepository.save(course);
        }
    }
}
