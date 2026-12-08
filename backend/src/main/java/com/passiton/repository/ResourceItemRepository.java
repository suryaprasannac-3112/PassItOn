package com.passiton.repository;

import com.passiton.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceItemRepository extends JpaRepository<ResourceItem, Long>, JpaSpecificationExecutor<ResourceItem> {

    List<ResourceItem> findByUploaderIdAndIsDeletedFalseOrderByCreatedAtDesc(Long uploaderId);

    List<ResourceItem> findByUploaderIdOrderByCreatedAtDesc(Long uploaderId);

    List<ResourceItem> findTop8ByIsDeletedFalseAndVerificationStatusOrderByCreatedAtDesc(VerificationStatus status);

    List<ResourceItem> findTop8ByOrderByCreatedAtDesc();

    long countByIsDeletedFalse();

    long countByVerificationStatusAndIsDeletedFalse(VerificationStatus status);

    long countByDepartmentAndIsDeletedFalse(String department);

    long countByDepartmentAndVerificationStatusAndIsDeletedFalse(String department, VerificationStatus status);

    List<ResourceItem> findByDepartmentAndVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(String department, VerificationStatus status);

    List<ResourceItem> findByVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(VerificationStatus status);

    @Query("SELECT r FROM ResourceItem r WHERE " +
            "r.isDeleted = false AND " +
            "(:keyword IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(r.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(r.courseCode) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:courseCode IS NULL OR LOWER(r.courseCode) = LOWER(:courseCode)) AND " +
            "(:department IS NULL OR LOWER(r.department) = LOWER(:department)) AND " +
            "(:category IS NULL OR r.category = :category) AND " +
            "(:listingType IS NULL OR r.listingType = :listingType) AND " +
            "(:availability IS NULL OR r.availability = :availability) " +
            "ORDER BY r.createdAt DESC")
    List<ResourceItem> searchResources(
            @Param("keyword") String keyword,
            @Param("courseCode") String courseCode,
            @Param("department") String department,
            @Param("category") ResourceCategory category,
            @Param("listingType") ListingType listingType,
            @Param("availability") AvailabilityStatus availability
    );

    @Query("SELECT DISTINCT r.courseCode FROM ResourceItem r WHERE r.isDeleted = false ORDER BY r.courseCode ASC")
    List<String> findDistinctCourseCodes();

    @Query("SELECT DISTINCT r.department FROM ResourceItem r WHERE r.isDeleted = false ORDER BY r.department ASC")
    List<String> findDistinctDepartments();

    @Query("SELECT r.department, COUNT(r) FROM ResourceItem r WHERE r.isDeleted = false GROUP BY r.department")
    List<Object[]> countResourcesByDepartment();

    @Query("SELECT r.category, COUNT(r) FROM ResourceItem r WHERE r.isDeleted = false GROUP BY r.category")
    List<Object[]> countResourcesByCategory();

    List<ResourceItem> findByVisibilityAndIsDeletedFalseOrderByCreatedAtDesc(ResourceVisibility visibility);
}
