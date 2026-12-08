# PassItOn — Upload Resource Module: End-to-End Architectural Interaction Guide

This document presents the complete architectural, class-level, and data-flow interaction of the **Upload Resource Module** across the entire PassItOn project. It maps how a user's action in the web browser cascades through React state management, HTTP multipart transport, Spring Security filters, Spring MVC controllers, business services, disk storage, JPA repositories, database transactions, and audit systems.

---

## 1. High-Level Module Overview

The **Upload Resource Module** allows authenticated campus members (Students and Faculty) to contribute academic materials to the platform. Supported materials and transaction modes include:
* **Digital Downloads:** Lecture notes, cheat sheets, past exam papers with worked solutions (PDF/document attachments).
* **Token-Verified Physical Loans:** Textbooks and lab equipment (breadboards, microcontrollers) requiring two-factor physical handover tokens.
* **Physical Book Swaps / Exchanges:** Direct peer exchanges arranged at verified campus public meetup spots.
* **Peer-to-Peer Sales:** Fixed student-priced physical items.
* **Paid Masterclasses / Courses:** Structured faculty courses with enrollment fees.

### Key Governance & Functional Invariants
1. **Academic Integrity & Copyright Confirmation:** Every upload requires an explicit declaration agreeing to campus fair use and copyright policies.
2. **Dual Verification Pipeline:**
   * **Student Uploads:** Default to `VerificationStatus.PENDING`. They are hidden from the public catalog until reviewed and approved by departmental faculty or platform administrators.
   * **Faculty Uploads:** Auto-approved as `VerificationStatus.APPROVED` and immediately live on campus.
3. **Faculty Vault Isolation:** Faculty can mark academic content as `visibility = FACULTY_ONLY`, restricting view and download access strictly to faculty members.
4. **Role Isolation:** Platform administrators (`ROLE_ADMIN`) are redirected away from uploading since they only govern existing submissions.

---

## 2. Complete End-to-End Sequence Diagram

The following Mermaid sequence diagram illustrates the lifecycle of a resource upload from the browser UI to database persistence and storage.

```mermaid
sequenceDiagram
    autonumber
    actor User as Campus User (Student/Faculty)
    participant UI as UploadResource.jsx (React)
    participant Client as api/client.js (Fetch API)
    participant Security as JwtAuthenticationFilter & Spring Security
    participant Controller as ResourceController.java
    participant Service as ResourceService.java
    participant AuthService as AuthService.java
    participant Disk as Local File System (./uploads)
    participant Repo as ResourceItemRepository (JPA)
    participant Audit as AuditLogService & AuditLogRepository
    participant DB as MySQL Database (resource_items & audit_logs)

    User->>UI: Fills form (title, courseCode, category, type, price, etc.)
    User->>UI: Attaches academic document (e.g., LectureNotes.pdf)
    User->>UI: Ticks Copyright & Academic Integrity confirmation
    User->>UI: Clicks "Publish Academic Resource"
    
    UI->>UI: Validates client inputs (file size <= 25MB, required fields)
    UI->>Client: createResource(FormData { resource: Blob(JSON), file: Binary })
    
    Client->>Security: HTTP POST /api/resources (Multipart, Bearer JWT)
    Security->>Security: Validates JWT signature, expiration & extracts user ID
    Security->>Security: Injects UserDetailsImpl into SecurityContextHolder
    
    Security->>Controller: createResource(request, file)
    Controller->>Controller: Validates @Valid annotations (@NotBlank, @AssertTrue)
    
    Controller->>Service: createResource(ResourceCreateRequest, MultipartFile)
    
    Service->>AuthService: getCurrentAuthenticatedUser()
    AuthService->>DB: Fetch authenticated User entity
    DB-->>AuthService: User (Role: STUDENT or FACULTY)
    AuthService-->>Service: User uploader
    
    Service->>Service: Build ResourceItem entity from request DTO
    
    alt Uploader is Faculty or Admin
        Service->>Service: Set verificationStatus = APPROVED, verifiedBy = uploader, verifiedAt = now()
    else Uploader is Student
        Service->>Service: Set verificationStatus = PENDING (awaits faculty review)
    end
    
    opt If File Attached
        Service->>Disk: Generate safe UUID filename & stream file to ./uploads/
        Disk-->>Service: Stored path (./uploads/{uuid}_{safeName})
        Service->>Service: Set filePath, fileName, fileSize on ResourceItem
    end
    
    Service->>Repo: save(item)
    Repo->>DB: INSERT INTO resource_items (...)
    DB-->>Repo: Saved ResourceItem (with generated ID)
    Repo-->>Service: ResourceItem saved
    
    Service->>Audit: recordAction(uploader, "RESOURCE_CREATED", "RESOURCE", saved.getId(), metadata)
    Audit->>DB: INSERT INTO audit_logs (...)
    DB-->>Audit: AuditLog recorded
    
    Service->>Service: ResourceResponse.fromEntity(saved)
    Service-->>Controller: ResourceResponse DTO
    Controller-->>Client: HTTP 200 OK (ResourceResponse JSON)
    Client-->>UI: Promise resolves with created resource
    UI->>User: navigate(`/resources/${created.id}`)
```

---

## 3. Project Files Map & System Interactions

Below is the directory map of every file interacting within the Resource Upload module:

```
PassItOn/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── UploadResource.jsx             # [1] Main Upload Form UI & Client Controller
│       │   ├── ResourceDetail.jsx             # [2] Destination Page post-upload
│       │   └── Dashboard.jsx                  # [3] Displays user's uploaded items in "My Uploads" tab
│       ├── components/
│       │   ├── AdminDashboard.jsx             # [4] Moderates & reviews uploaded items
│       │   ├── FacultyDashboard.jsx           # [5] Verifies student uploads per department
│       │   └── common/
│       │       ├── Navbar.jsx                 # [6] Global navigation link to /upload
│       │       ├── Button.jsx                 # [7] Standard UI button with loading spinner
│       │       ├── Input.jsx                  # [8] Accessible text & number form controls
│       │       ├── Select.jsx                 # [9] Dropdown select component
│       │       └── Textarea.jsx               # [10] Markdown/text area for descriptions
│       ├── api/
│       │   └── client.js                      # [11] Axios/Fetch HTTP wrapper with Bearer token & multipart
│       └── context/
│           └── AuthContext.jsx                # [12] User authentication state, token & role provider
└── backend/src/main/
    ├── java/com/passiton/
    │   ├── controller/
    │   │   └── ResourceController.java        # [13] REST Endpoint: POST /api/resources
    │   ├── service/
    │   │   ├── ResourceService.java           # [14] Core Business Logic, Storage & Status Pipeline
    │   │   ├── AuthService.java               # [15] Current Authenticated User Resolution
    │   │   └── AuditLogService.java           # [16] Immutable Compliance & Audit Trail Service
    │   ├── repository/
    │   │   ├── ResourceItemRepository.java    # [17] Spring Data JPA Repository for ResourceItem
    │   │   ├── AuditLogRepository.java        # [18] Spring Data JPA Repository for AuditLog
    │   │   └── UserRepository.java            # [19] Spring Data JPA Repository for User
    │   ├── model/
    │   │   ├── ResourceItem.java              # [20] JPA Entity representing resources table
    │   │   ├── User.java                      # [21] JPA Entity representing campus users
    │   │   ├── AuditLog.java                  # [22] JPA Entity representing platform audit records
    │   │   ├── ResourceCategory.java          # [23] Enum: TEXTBOOK, LECTURE_NOTES, LAB_HARDWARE, etc.
    │   │   ├── ListingType.java               # [24] Enum: DIGITAL_DOWNLOAD, PHYSICAL_BORROW, etc.
    │   │   ├── ItemCondition.java             # [25] Enum: NEW, LIKE_NEW, GOOD, FAIR, NOT_APPLICABLE
    │   │   ├── AvailabilityStatus.java        # [26] Enum: AVAILABLE, BORROWED, EXCHANGED, SOLD
    │   │   ├── VerificationStatus.java        # [27] Enum: PENDING, APPROVED, REJECTED
    │   │   ├── ResourceVisibility.java        # [28] Enum: CAMPUS, FACULTY_ONLY
    │   │   └── Role.java                      # [29] Enum: ROLE_STUDENT, ROLE_FACULTY, ROLE_ADMIN
    │   ├── dto/
    │   │   ├── ResourceCreateRequest.java     # [30] Inbound DTO with Bean Validation rules
    │   │   └── ResourceResponse.java          # [31] Outbound DTO for clients
    │   └── security/
    │       ├── JwtAuthenticationFilter.java   # [32] Intercepts request & extracts JWT bearer token
    │       ├── JwtUtils.java                  # [33] Validates JWT cryptographic signature
    │       └── UserDetailsImpl.java           # [34] Spring Security UserDetails implementation
    └── resources/
        ├── application.properties             # [35] Configures multipart limits & app.upload.dir
        └── schema-mysql.sql                   # [36] DDL table definitions for resource_items & indexes
```

---

## 4. In-Depth Component & Class Roles

### A. Frontend Layer

#### 1. [UploadResource.jsx](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/pages/UploadResource.jsx)
* **Role:** Interactive UI and user state orchestrator.
* **Key Functionality:**
  * **Role Guard:** Checks `user?.role === 'ROLE_ADMIN'` and immediately redirects administrators to `/dashboard` to preserve role boundaries.
  * **Interactive Drag-and-Drop:** Native HTML5 drag-and-drop file receiver with visual drop zone feedback.
  * **Client-Side File Validation:** Rejects files exceeding the 25 MB institutional threshold immediately in the browser before network transmission.
  * **Dynamic Form Fields:**
    * If `DIGITAL_DOWNLOAD` or `PAID_COURSE` is chosen, location fields are hidden, and condition is locked to `NOT_APPLICABLE`.
    * If `PHYSICAL_BORROW` or `PHYSICAL_EXCHANGE` is chosen, public campus meetup location is mandatory.
    * If `PHYSICAL_BUY` or `PAID_COURSE` is chosen, positive INR price input is validated.
  * **Faculty-Specific Toggle:** Renders "Restrict to Department Faculty (Faculty Vault)" checkbox only if `user?.role === 'ROLE_FACULTY'`.
  * **Multipart Assembly:** Constructs `FormData` packaging the JSON metadata as a JSON Blob part (`resource`) and binary file part (`file`).

#### 2. [api/client.js](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/api/client.js)
* **Function:** `createResource(formData)`
* **Role:** HTTP client communication layer.
* **Key Functionality:**
  * Appends `Authorization: Bearer <token>` retrieved from `localStorage.getItem('passiton_token')`.
  * Preserves `multipart/form-data` boundary automatically managed by the browser fetch implementation.
  * Sets up a 15-second `AbortController` timeout for graceful upload error handling.

#### 3. [AuthContext.jsx](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/context/AuthContext.jsx)
* **Role:** Global authentication context provider.
* **Key Functionality:** Provides current user identity, role (`ROLE_STUDENT`, `ROLE_FACULTY`), departmental affiliation, and JWT tokens across all components.

---

### B. Backend Controller & Security Layer

#### 4. [JwtAuthenticationFilter.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/security/JwtAuthenticationFilter.java)
* **Role:** Pre-flight security filter.
* **Key Functionality:** Intercepts the HTTP request before reaching the controller, validates the JWT against the campus secret key, extracts the username/email, loads `UserDetailsImpl`, and populates `SecurityContextHolder.getContext().setAuthentication(auth)`.

#### 5. [ResourceController.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/controller/ResourceController.java)
* **Endpoint:** `POST /api/resources`
* **Annotations:**
  * `@PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})`
  * `@PreAuthorize("isAuthenticated()")`
* **Parameters:**
  * `@Valid @RequestPart("resource") ResourceCreateRequest request`: Automatically deserialized from JSON and validated against Jakarta Validation annotations.
  * `@RequestPart(value = "file", required = false) MultipartFile file`: Injected binary file.
* **Return:** `ResponseEntity<ResourceResponse>` with HTTP 200 OK.

---

### C. Backend Data Transfer Objects (DTOs)

#### 6. [ResourceCreateRequest.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/dto/ResourceCreateRequest.java)
* **Role:** Validated transfer contract from client.
* **Key Validation Rules:**
  ```java
  @NotBlank(message = "Resource title is required")
  @Size(max = 200, message = "Title must not exceed 200 characters")
  private String title;

  @NotBlank(message = "Course code is required (e.g., CS101, EE204)")
  @Size(max = 50)
  private String courseCode;

  @NotBlank(message = "Department is required")
  @Size(max = 100)
  private String department;

  @NotNull(message = "Resource category is required")
  private ResourceCategory category;

  @NotNull(message = "Listing type is required")
  private ListingType listingType;

  @NotNull(message = "You must confirm you have the right to share this material")
  @AssertTrue(message = "You must confirm that this material complies with campus copyright & academic honor policies")
  private Boolean copyrightConfirmed;
  ```

#### 7. [ResourceResponse.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/dto/ResourceResponse.java)
* **Role:** Safe presentation DTO returned to client.
* **Key Functionality:** Transforms the internal `ResourceItem` JPA entity into a sanitized JSON response, embedding uploader public attributes (`uploaderName`, `uploaderDepartment`, `uploaderTrustScore`) without leaking sensitive user credentials or passwords.

---

### D. Service & Business Logic Layer

#### 8. [ResourceService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/ResourceService.java)
* **Method:** `public ResourceResponse createResource(ResourceCreateRequest request, MultipartFile file) throws IOException`
* **Annotations:** `@Transactional`
* **Detailed Execution Steps:**
  1. **User Resolution:** Calls `authService.getCurrentAuthenticatedUser()` to retrieve the database-backed `User` instance.
  2. **Entity Construction:** Initializes `ResourceItem` and maps DTO fields (formatting `courseCode` to uppercase, trimming whitespaces).
  3. **Visibility & Privilege Checks:**
     * If `facultyOnly` is requested, asserts `uploader.getRole() == ROLE_FACULTY || uploader.getRole() == ROLE_ADMIN`. Otherwise, throws `AccessDeniedException`.
  4. **Verification Status Assignment:**
     ```java
     if (uploader.getRole() == Role.ROLE_FACULTY || uploader.getRole() == Role.ROLE_ADMIN) {
         item.setVerificationStatus(VerificationStatus.APPROVED);
         item.setVerifiedBy(uploader);
         item.setVerifiedAt(LocalDateTime.now());
     } else {
         item.setVerificationStatus(VerificationStatus.PENDING);
     }
     ```
  5. **Physical Disk Storage:**
     * Reads configured upload directory from `@Value("${app.upload.dir:./uploads}")`.
     * Creates directories if not present via `Files.createDirectories(root)`.
     * Strips dangerous special characters and prepends a unique `UUID`:
       ```java
       String safeName = UUID.randomUUID() + "_" + (originalName != null ? originalName.replaceAll("[^a-zA-Z0-9.-]", "_") : "resource.bin");
       Path destination = root.resolve(safeName);
       Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
       ```
     * Records `filePath`, `fileName`, and `fileSize` in the entity.
  6. **Persistence:** Saves entity to database via `resourceRepository.save(item)`.
  7. **Audit Trail Recording:** Invokes `auditLogService.recordAction()` within an isolated transaction.
  8. **Response Mapping:** Converts saved entity via `ResourceResponse.fromEntity(saved)`.

#### 9. [AuthService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/AuthService.java)
* **Method:** `getCurrentAuthenticatedUser()`
* **Role:** Interrogates `SecurityContextHolder`, extracts the authenticated principal `UserDetailsImpl.getId()`, and queries `UserRepository` for the live database entity.

#### 10. [AuditLogService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/AuditLogService.java)
* **Method:** `recordAction(User actor, String action, String entityType, Long entityId, String metadata)`
* **Annotation:** `@Transactional(propagation = Propagation.REQUIRES_NEW)`
* **Role:** Guarantees that audit events (`action = "RESOURCE_CREATED"`) are committed independently to provide a non-repudiable audit trail even if secondary operations experience transient issues.

---

### E. Data & Persistence Layer

#### 11. [ResourceItem.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/model/ResourceItem.java)
* **Role:** JPA Entity mapping the MySQL table `resource_items`.
* **Database Indexes:**
  * `idx_title`, `idx_course_code`, `idx_department`, `idx_category`, `idx_availability`, `idx_verification_status`, `idx_visibility`, `idx_is_deleted`.
* **Key Columns:**
  * `id` (BIGINT, Primary Key, Auto-increment)
  * `title` (VARCHAR 200, NOT NULL)
  * `course_code` (VARCHAR 50, NOT NULL)
  * `department` (VARCHAR 100, NOT NULL)
  * `category` (ENUM, NOT NULL)
  * `listing_type` (ENUM, NOT NULL)
  * `condition_status` (ENUM, NOT NULL, DEFAULT 'GOOD')
  * `price` (DECIMAL 10,2)
  * `location` (VARCHAR 200)
  * `file_path` (VARCHAR 300)
  * `file_name` (VARCHAR 200)
  * `file_size` (BIGINT)
  * `uploader_id` (BIGINT, Foreign Key to `users(id)`, NOT NULL)
  * `verification_status` (ENUM: 'PENDING', 'APPROVED', 'REJECTED')
  * `verified_by_id` (BIGINT, Foreign Key to `users(id)`)
  * `visibility` (ENUM: 'CAMPUS', 'FACULTY_ONLY')
  * `created_at`, `updated_at` (TIMESTAMP)

#### 12. [ResourceItemRepository.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/repository/ResourceItemRepository.java)
* **Role:** Extends `JpaRepository<ResourceItem, Long>` and `JpaSpecificationExecutor<ResourceItem>`.
* **Key Queries Interacting with Uploads:**
  * `findByUploaderIdAndIsDeletedFalseOrderByCreatedAtDesc(Long uploaderId)`: Feeds the "My Uploads" view in [Dashboard.jsx](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/pages/Dashboard.jsx).
  * `findByVerificationStatusAndDepartmentAndIsDeletedFalse(VerificationStatus status, String department)`: Feeds the faculty approval dashboard in [FacultyDashboard.jsx](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/components/FacultyDashboard.jsx).
  * `findAll(Specification<ResourceItem> spec, Pageable pageable)`: Executes dynamic SQL criteria queries for catalog search.

---

## 5. Post-Upload Life Cycle & Downstream Interactions

Once a resource is uploaded, it seamlessly interacts with other platform modules:

```mermaid
graph TD
    Upload[UploadResource.jsx] -->|POST /api/resources| DB[(resource_items)]
    
    DB -->|If Student Upload: PENDING| FacultyPortal[FacultyDashboard.jsx]
    DB -->|If Student Upload: PENDING| AdminMonitor[AdminDashboard.jsx: Uploads Monitoring]
    
    FacultyPortal -->|Approve: PATCH /api/resources/{id}/verify| ApprovedDB[(Status: APPROVED)]
    AdminMonitor -->|Approve or Takedown| ApprovedDB
    
    DB -->|If Faculty Upload: Auto-APPROVED| ApprovedDB
    
    ApprovedDB -->|Public Search & Filter| Catalog[Catalog.jsx: Campus Catalog]
    ApprovedDB -->|Home Recent Listings| Home[Home.jsx: Recent Academic Resources]
    ApprovedDB -->|Direct Inspection| Detail[ResourceDetail.jsx: Resource View]
    
    Detail -->|PHYSICAL_BORROW| BorrowFlow[BorrowModal: Token Handover]
    Detail -->|PHYSICAL_EXCHANGE| SwapFlow[ExchangeModal: Meetup Handshake]
    Detail -->|DIGITAL_DOWNLOAD| DownloadFlow[GET /api/resources/{id}/download]
```

1. **Immediate Redirection:** The uploader is routed directly to `ResourceDetail.jsx?id={created.id}`, providing immediate confirmation of listing creation.
2. **Dashboard Synchronization:** The item immediately appears under the user's **My Uploads** tab in `Dashboard.jsx`, with its active verification badge (`PENDING` or `APPROVED`).
3. **Faculty & Admin Moderation Pipeline:**
   * Student uploads appear in `FacultyDashboard.jsx` under **Pending Verifications** filtered by the faculty member's department.
   * Institutional admins observe the upload in `AdminDashboard.jsx` under **Uploads Monitoring** where they can inspect, approve, reject, or quarantine files.
4. **Public Discovery:** As soon as an item is `APPROVED`, it is indexed by `ResourceSpecification.java` and surfaces in `Catalog.jsx` and the `Home.jsx` recent listings feed.
5. **Physical & Digital Exchange Activation:**
   * If digital: Students can stream the file through `ResourceController.downloadFile()`.
   * If physical: Students can trigger the OTP-verified borrow handshake workflow.

---

## 6. Summary Reference Table

| Layer | File / Class | Responsibility in Upload Module |
| :--- | :--- | :--- |
| **View (React)** | [UploadResource.jsx](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/pages/UploadResource.jsx) | Renders form, validates size (25MB), handles drag-drop, packages FormData |
| **HTTP Transport** | [api/client.js](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/frontend/src/api/client.js) | Dispatches `POST /api/resources` with Bearer JWT and multipart boundary |
| **Security Filter** | [JwtAuthenticationFilter.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/security/JwtAuthenticationFilter.java) | Validates Bearer token, populates authenticated user context |
| **REST Controller** | [ResourceController.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/controller/ResourceController.java) | Endpoint routing, multipart parsing, Bean Validation execution |
| **Input DTO** | [ResourceCreateRequest.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/dto/ResourceCreateRequest.java) | Enforces `@NotBlank`, `@Size`, and mandatory copyright `@AssertTrue` |
| **Service Logic** | [ResourceService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/ResourceService.java) | Auto-approval logic, faculty vault checks, disk file persistence |
| **User Service** | [AuthService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/AuthService.java) | Resolves currently authenticated database User entity |
| **Audit Service** | [AuditLogService.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/service/AuditLogService.java) | Logs non-repudiable audit event `RESOURCE_CREATED` in separate TX |
| **Entity Model** | [ResourceItem.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/model/ResourceItem.java) | JPA entity mapped to `resource_items` table with 8 performance indexes |
| **Data Access** | [ResourceItemRepository.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/repository/ResourceItemRepository.java) | Executes JPA inserts and parameterized filtering queries |
| **Physical Storage**| Local File System (`./uploads`) | Stores files using randomized UUID safe names to prevent collision and attacks |
| **Output DTO** | [ResourceResponse.java](file:///c:/Users/Prasa/OneDrive/Desktop/PassItOn/backend/src/main/java/com/passiton/dto/ResourceResponse.java) | Formats sanitized resource data and uploader profile back to client |
