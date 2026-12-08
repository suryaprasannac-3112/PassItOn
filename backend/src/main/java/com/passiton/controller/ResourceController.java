package com.passiton.controller;

import com.passiton.dto.ResourceCreateRequest;
import com.passiton.dto.ResourceResponse;
import com.passiton.dto.ResourceVerifyRequest;
import com.passiton.model.*;
import com.passiton.service.ResourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/resources")
@Tag(name = "Resources", description = "Endpoints for discovering, listing, verifying, and managing academic materials")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping
    @Operation(summary = "Search and filter resources with pagination",
               description = "Discovers campus resources with dynamic filters: title, description, category, department, condition, availability, and listing type. Supports sorting and Spring Data Pageable.")
    public ResponseEntity<Page<ResourceResponse>> searchResources(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) ResourceCategory category,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) ItemCondition condition,
            @RequestParam(required = false) AvailabilityStatus availability,
            @RequestParam(required = false) Boolean available,
            @RequestParam(required = false) ListingType listingType,
            @RequestParam(required = false) Boolean facultyOnly,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        String effectiveSearch = (search != null && !search.trim().isEmpty()) ? search : keyword;
        Page<ResourceResponse> results = resourceService.searchResources(
                effectiveSearch, category, department, condition, availability, available, listingType, facultyOnly, pageable
        );
        return ResponseEntity.ok(results);
    }

    @GetMapping("/faculty-only")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get faculty-only resources", description = "Faculty/Admin endpoint to view restricted academic materials.")
    public ResponseEntity<List<ResourceResponse>> getFacultyOnlyResources() {
        return ResponseEntity.ok(resourceService.getFacultyOnlyResources());
    }

    @GetMapping("/recent")
    @Operation(summary = "Get recent approved resources", description = "Retrieves the 8 most recently approved public listings.")
    public ResponseEntity<List<ResourceResponse>> getRecentResources() {
        return ResponseEntity.ok(resourceService.getRecentResources());
    }

    @GetMapping("/my-uploads")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get uploaded resources", description = "Retrieves all resources uploaded by the authenticated user.")
    public ResponseEntity<List<ResourceResponse>> getMyUploads() {
        return ResponseEntity.ok(resourceService.getMyUploadedResources());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get resource by ID", description = "Retrieves full details of a specific resource listing.")
    public ResponseEntity<ResourceResponse> getResourceById(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.getResourceById(id));
    }

    @GetMapping("/course-codes")
    @Operation(summary = "Get distinct course codes", description = "Returns all unique course codes present in active listings.")
    public ResponseEntity<List<String>> getDistinctCourseCodes() {
        return ResponseEntity.ok(resourceService.getDistinctCourseCodes());
    }

    @GetMapping("/departments")
    @Operation(summary = "Get distinct departments", description = "Returns all unique departments represented in listings.")
    public ResponseEntity<List<String>> getDistinctDepartments() {
        return ResponseEntity.ok(resourceService.getDistinctDepartments());
    }

    @GetMapping("/pending-verification")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get pending listings", description = "Faculty/Admin endpoint to view resources awaiting verification.")
    public ResponseEntity<List<ResourceResponse>> getPendingVerification(
            @RequestParam(required = false) String department
    ) {
        return ResponseEntity.ok(resourceService.getPendingVerificationResources(department));
    }

    @GetMapping("/department/{department}")
    @Operation(summary = "Get department resources", description = "Retrieves approved resources belonging to a specific department.")
    public ResponseEntity<List<ResourceResponse>> getDepartmentResources(@PathVariable String department) {
        return ResponseEntity.ok(resourceService.getDepartmentResources(department));
    }

    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create new resource listing", description = "Uploads a new resource. Student listings enter PENDING verification; Faculty listings are auto-approved.")
    public ResponseEntity<ResourceResponse> createResource(
            @Valid @RequestPart("resource") ResourceCreateRequest request,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) throws IOException {
        ResourceResponse created = resourceService.createResource(request, file);
        return ResponseEntity.ok(created);
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Verify resource listing", description = "Faculty/Admin endpoint to approve or reject student resource listings.")
    public ResponseEntity<ResourceResponse> verifyResource(
            @PathVariable Long id,
            @Valid @RequestBody ResourceVerifyRequest request
    ) {
        return ResponseEntity.ok(resourceService.verifyResource(id, request));
    }

    @PostMapping(value = "/{id}/images", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Upload resource image", description = "Uploads an image (JPEG/PNG/WEBP) for an existing resource with size & type validation.")
    public ResponseEntity<ResourceResponse> uploadImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image
    ) throws IOException {
        return ResponseEntity.ok(resourceService.uploadImage(id, image));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Delete resource image", description = "Removes an image from a resource listing.")
    public ResponseEntity<ResourceResponse> deleteImage(
            @PathVariable Long id,
            @PathVariable Long imageId
    ) {
        return ResponseEntity.ok(resourceService.deleteImage(id, imageId));
    }

    @GetMapping("/{id}/download")
    @Operation(summary = "Download resource attachment", description = "Downloads the document or binary file attached to the resource.")
    public ResponseEntity<Resource> downloadResourceFile(@PathVariable Long id) {
        ResourceItem item = resourceService.getResourceEntityById(id);
        resourceService.checkFacultyAccessIfRestricted(item);

        if (item.getFilePath() == null || item.getFilePath().trim().isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Path file = Paths.get(item.getFilePath());
            Resource resource = new UrlResource(java.util.Objects.requireNonNull(file.toUri()));

            if (resource.exists() || resource.isReadable()) {
                resourceService.incrementDownloadCount(id);

                String contentDisposition = "attachment; filename=\"" +
                        (item.getFileName() != null ? item.getFileName() : "resource.bin") + "\"";

                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition)
                        .contentType(java.util.Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Delete resource", description = "Soft-deletes a resource listing, maintaining referential integrity for past exchanges.")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        resourceService.deleteResource(id);
        return ResponseEntity.noContent().build();
    }
}
