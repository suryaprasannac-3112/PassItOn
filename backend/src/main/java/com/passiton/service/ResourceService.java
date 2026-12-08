package com.passiton.service;

import com.passiton.dto.ResourceCreateRequest;
import com.passiton.dto.ResourceResponse;
import com.passiton.dto.ResourceVerifyRequest;
import com.passiton.model.*;
import com.passiton.repository.ResourceImageRepository;
import com.passiton.repository.ResourceItemRepository;
import com.passiton.repository.ResourceSpecification;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ResourceService {

    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );
    private static final List<String> DANGEROUS_EXTENSIONS = Arrays.asList(
            ".exe", ".bat", ".cmd", ".sh", ".php", ".jsp", ".js", ".html", ".py"
    );
    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
    private static final int MAX_IMAGES_PER_RESOURCE = 5;

    private final ResourceItemRepository resourceRepository;
    private final ResourceImageRepository resourceImageRepository;
    private final AuthService authService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    public ResourceService(ResourceItemRepository resourceRepository,
                           ResourceImageRepository resourceImageRepository,
                           AuthService authService,
                           NotificationService notificationService,
                           AuditLogService auditLogService) {
        this.resourceRepository = resourceRepository;
        this.resourceImageRepository = resourceImageRepository;
        this.authService = authService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    public Page<ResourceResponse> searchResources(String search,
                                                  ResourceCategory category,
                                                  String department,
                                                  ItemCondition condition,
                                                  AvailabilityStatus availability,
                                                  Boolean available,
                                                  ListingType listingType,
                                                  Pageable pageable) {
        return searchResources(search, category, department, condition, availability, available, listingType, null, pageable);
    }

    public Page<ResourceResponse> searchResources(String search,
                                                  ResourceCategory category,
                                                  String department,
                                                  ItemCondition condition,
                                                  AvailabilityStatus availability,
                                                  Boolean available,
                                                  ListingType listingType,
                                                  Boolean facultyOnly,
                                                  Pageable pageable) {
        User currentUser = null;
        try {
            currentUser = authService.getCurrentAuthenticatedUser();
        } catch (Exception ignored) {
        }

        String userDept = currentUser != null ? currentUser.getDepartment() : null;
        Long currentUserId = currentUser != null ? currentUser.getId() : null;

        boolean isStaff = currentUser != null && (
                currentUser.getRole() == Role.ROLE_FACULTY ||
                currentUser.getRole() == Role.ROLE_ADMIN
        );

        // Public/students only see APPROVED resources (plus their own unverified items)
        VerificationStatus requiredStatus = isStaff ? null : VerificationStatus.APPROVED;
        boolean includeAllVis = isStaff;

        Specification<ResourceItem> spec = ResourceSpecification.filter(
                search,
                category,
                department,
                condition,
                availability,
                available,
                listingType,
                requiredStatus,
                userDept,
                includeAllVis,
                currentUserId,
                facultyOnly,
                isStaff
        );

        return resourceRepository.findAll(spec, pageable).map(ResourceResponse::fromEntity);
    }

    public List<ResourceResponse> searchResources(String keyword, String courseCode, String department,
                                                  ResourceCategory category, ListingType listingType,
                                                  AvailabilityStatus availability) {
        String kw = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        String cc = (courseCode != null && !courseCode.trim().isEmpty()) ? courseCode.trim() : null;
        String dept = (department != null && !department.trim().isEmpty()) ? department.trim() : null;

        List<ResourceItem> items = resourceRepository.searchResources(kw, cc, dept, category, listingType, availability);
        return items.stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public List<ResourceResponse> getRecentResources() {
        return resourceRepository.findTop8ByIsDeletedFalseAndVerificationStatusOrderByCreatedAtDesc(VerificationStatus.APPROVED)
                .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public List<ResourceResponse> getMyUploadedResources() {
        User user = authService.getCurrentAuthenticatedUser();
        return resourceRepository.findByUploaderIdAndIsDeletedFalseOrderByCreatedAtDesc(user.getId())
                .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public ResourceResponse getResourceById(Long id) {
        ResourceItem item = getResourceEntityById(id);
        checkFacultyAccessIfRestricted(item);
        return ResourceResponse.fromEntity(item);
    }

    public List<ResourceResponse> getFacultyOnlyResources() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        if (currentUser.getRole() != Role.ROLE_FACULTY &&
            currentUser.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Access to faculty archive is restricted to faculty members.");
        }
        return resourceRepository.findByVisibilityAndIsDeletedFalseOrderByCreatedAtDesc(ResourceVisibility.FACULTY_ONLY)
                .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public void checkFacultyAccessIfRestricted(ResourceItem item) {
        if (item.getVisibility() == ResourceVisibility.FACULTY_ONLY) {
            User currentUser = null;
            try {
                currentUser = authService.getCurrentAuthenticatedUser();
            } catch (Exception ignored) {}
            if (currentUser == null || (
                    currentUser.getRole() != Role.ROLE_FACULTY &&
                    currentUser.getRole() != Role.ROLE_ADMIN &&
                    (item.getUploader() == null || !item.getUploader().getId().equals(currentUser.getId()))
            )) {
                throw new AccessDeniedException("This resource is restricted to faculty members only.");
            }
        }
    }

    public ResourceItem getResourceEntityById(Long id) {
        return resourceRepository.findById(id)
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Academic resource not found with ID: " + id));
    }

    public List<String> getDistinctCourseCodes() {
        return resourceRepository.findDistinctCourseCodes();
    }

    public List<String> getDistinctDepartments() {
        return resourceRepository.findDistinctDepartments();
    }

    @Transactional
    public ResourceResponse createResource(ResourceCreateRequest request, MultipartFile file) throws IOException {
        User uploader = authService.getCurrentAuthenticatedUser();

        ResourceItem item = new ResourceItem();
        item.setTitle(request.getTitle().trim());
        item.setDescription(request.getDescription());
        item.setCourseCode(request.getCourseCode().trim().toUpperCase());
        item.setDepartment(request.getDepartment().trim());
        item.setCategory(request.getCategory());
        item.setListingType(request.getListingType());
        item.setConditionStatus(request.getConditionStatus() != null ? request.getConditionStatus() : ItemCondition.GOOD);
        item.setPrice(request.getPrice());
        item.setLocation(request.getLocation());
        item.setUploader(uploader);
        item.setAvailability(AvailabilityStatus.AVAILABLE);

        if (Boolean.TRUE.equals(request.getFacultyOnly()) || request.getVisibility() == ResourceVisibility.FACULTY_ONLY) {
            if (uploader.getRole() != Role.ROLE_FACULTY && uploader.getRole() != Role.ROLE_ADMIN) {
                throw new AccessDeniedException("Only faculty members and administrators can publish faculty-only resources.");
            }
            item.setVisibility(ResourceVisibility.FACULTY_ONLY);
        } else {
            item.setVisibility(request.getVisibility() != null ? request.getVisibility() : ResourceVisibility.CAMPUS);
        }

        // Verification workflow: Faculty resources are auto-approved; student resources are PENDING verification
        if (uploader.getRole() == Role.ROLE_FACULTY || uploader.getRole() == Role.ROLE_ADMIN) {
            item.setVerificationStatus(VerificationStatus.APPROVED);
            item.setVerifiedBy(uploader);
            item.setVerifiedAt(LocalDateTime.now());
        } else {
            item.setVerificationStatus(VerificationStatus.PENDING);
        }

        if (file != null && !file.isEmpty()) {
            Path root = Paths.get(uploadDir);
            if (!Files.exists(root)) {
                Files.createDirectories(root);
            }

            String originalName = file.getOriginalFilename();
            String safeName = UUID.randomUUID() + "_" + (originalName != null ? originalName.replaceAll("[^a-zA-Z0-9.-]", "_") : "resource.bin");
            Path destination = root.resolve(safeName);
            Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);

            item.setFilePath(destination.toString());
            item.setFileName(originalName != null ? originalName : "resource.bin");
            item.setFileSize(file.getSize());
        }

        ResourceItem saved = resourceRepository.save(item);

        auditLogService.recordAction(uploader, "RESOURCE_CREATED", "RESOURCE", saved.getId(),
                "Title: " + saved.getTitle() + ", Dept: " + saved.getDepartment() + ", Visibility: " + saved.getVisibility());

        return ResourceResponse.fromEntity(saved);
    }

    @Transactional
    public ResourceResponse verifyResource(Long resourceId, ResourceVerifyRequest req) {
        User facultyUser = authService.getCurrentAuthenticatedUser();

        if (facultyUser.getRole() != Role.ROLE_FACULTY && facultyUser.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Only faculty or administrators can verify resource listings.");
        }

        ResourceItem item = getResourceEntityById(resourceId);
        item.setVerificationStatus(req.getStatus());
        item.setVerifiedBy(facultyUser);
        item.setVerifiedAt(LocalDateTime.now());

        ResourceItem saved = resourceRepository.save(item);

        auditLogService.recordAction(facultyUser, "RESOURCE_VERIFIED", "RESOURCE", saved.getId(),
                "Status: " + req.getStatus() + ", Notes: " + req.getNotes());

        notificationService.sendNotification(
                item.getUploader(),
                "Resource Verification: " + req.getStatus(),
                "Your listing \"" + item.getTitle() + "\" has been " + req.getStatus().name().toLowerCase() +
                        " by faculty " + facultyUser.getFullName() + (req.getNotes() != null ? ". Note: " + req.getNotes() : "."),
                req.getStatus() == VerificationStatus.APPROVED ? NotificationType.VERIFICATION_APPROVED : NotificationType.VERIFICATION_REJECTED,
                item.getId(),
                "RESOURCE"
        );

        return ResourceResponse.fromEntity(saved);
    }

    @Transactional
    public ResourceResponse uploadImage(Long resourceId, MultipartFile file) throws IOException {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ResourceItem item = getResourceEntityById(resourceId);

        boolean isOwner = item.getUploader().getId().equals(currentUser.getId());
        boolean isStaff = currentUser.getRole() == Role.ROLE_ADMIN;
        if (!isOwner && !isStaff) {
            throw new AccessDeniedException("Only the listing owner can upload images for this resource.");
        }

        long existingCount = resourceImageRepository.countByResourceItemId(resourceId);
        if (existingCount >= MAX_IMAGES_PER_RESOURCE) {
            throw new IllegalArgumentException("Maximum of " + MAX_IMAGES_PER_RESOURCE + " images allowed per resource.");
        }

        // Validate MIME type
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid file type. Allowed formats: JPEG, PNG, WEBP, GIF.");
        }

        // Validate file size
        if (file.getSize() > MAX_IMAGE_SIZE) {
            throw new IllegalArgumentException("Image size exceeds maximum limit of 5MB.");
        }

        // Security check on filename
        String originalFilename = file.getOriginalFilename();
        if (originalFilename != null) {
            String lowerName = originalFilename.toLowerCase();
            for (String ext : DANGEROUS_EXTENSIONS) {
                if (lowerName.endsWith(ext)) {
                    throw new IllegalArgumentException("Uploaded file type is prohibited for security reasons.");
                }
            }
        }

        Path imageDir = Paths.get(uploadDir, "images");
        if (!Files.exists(imageDir)) {
            Files.createDirectories(imageDir);
        }

        String safeFileName = UUID.randomUUID() + ".webp";
        if (originalFilename != null && originalFilename.contains(".")) {
            String ext = originalFilename.substring(originalFilename.lastIndexOf(".")).replaceAll("[^a-zA-Z0-9]", "");
            safeFileName = UUID.randomUUID() + "." + ext;
        }

        Path target = imageDir.resolve(safeFileName);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        String imageUrl = "/uploads/images/" + safeFileName;
        boolean isPrimary = existingCount == 0;

        ResourceImage image = new ResourceImage(item, imageUrl, originalFilename != null ? originalFilename : safeFileName, file.getSize(), isPrimary);
        resourceImageRepository.save(image);

        return ResourceResponse.fromEntity(item);
    }

    @Transactional
    public ResourceResponse deleteImage(Long resourceId, Long imageId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        ResourceItem item = getResourceEntityById(resourceId);

        boolean isOwner = item.getUploader().getId().equals(currentUser.getId());
        boolean isStaff = currentUser.getRole() == Role.ROLE_ADMIN;
        if (!isOwner && !isStaff) {
            throw new AccessDeniedException("Only the listing owner can delete images for this resource.");
        }

        ResourceImage image = resourceImageRepository.findById(imageId)
                .orElseThrow(() -> new IllegalArgumentException("Image not found: " + imageId));

        if (!image.getResourceItem().getId().equals(resourceId)) {
            throw new IllegalArgumentException("Image does not belong to this resource.");
        }

        resourceImageRepository.delete(image);
        return ResourceResponse.fromEntity(item);
    }

    @Transactional
    public void incrementDownloadCount(Long resourceId) {
        ResourceItem item = getResourceEntityById(resourceId);
        item.setDownloadCount(item.getDownloadCount() + 1);
        resourceRepository.save(item);
    }

    @Transactional
    public void updateResourceAvailability(Long resourceId, AvailabilityStatus status) {
        ResourceItem item = getResourceEntityById(resourceId);
        item.setAvailability(status);
        resourceRepository.save(item);
    }

    @Transactional
    public void updateRatings(Long resourceId, Double averageRating, int reviewCount) {
        ResourceItem item = getResourceEntityById(resourceId);
        item.setAverageRating(Math.round(averageRating * 10.0) / 10.0);
        item.setReviewCount(reviewCount);
        resourceRepository.save(item);
    }

    @Transactional
    public void deleteResource(Long resourceId) {
        User user = authService.getCurrentAuthenticatedUser();
        ResourceItem item = getResourceEntityById(resourceId);

        boolean isOwner = item.getUploader().getId().equals(user.getId());
        boolean isStaff = user.getRole() == Role.ROLE_ADMIN;

        if (!isOwner && !isStaff) {
            throw new AccessDeniedException("You are not authorized to delete this resource listing.");
        }

        // Soft delete to maintain historical exchange & audit integrity
        item.setDeleted(true);
        resourceRepository.save(item);

        auditLogService.recordAction(user, "RESOURCE_DELETED", "RESOURCE", item.getId(), "Title: " + item.getTitle());
    }

    public List<ResourceResponse> getPendingVerificationResources(String department) {
        if (department != null && !department.trim().isEmpty()) {
            return resourceRepository.findByDepartmentAndVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(department.trim(), VerificationStatus.PENDING)
                    .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
        }
        return resourceRepository.findByVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(VerificationStatus.PENDING)
                .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }

    public List<ResourceResponse> getPendingVerificationResources() {
        return getPendingVerificationResources(null);
    }

    public List<ResourceResponse> getDepartmentResources(String department) {
        return resourceRepository.findByDepartmentAndVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(department, VerificationStatus.APPROVED)
                .stream().map(ResourceResponse::fromEntity).collect(Collectors.toList());
    }
}
