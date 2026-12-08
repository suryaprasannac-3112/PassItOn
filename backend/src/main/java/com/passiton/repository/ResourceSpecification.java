package com.passiton.repository;

import com.passiton.model.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class ResourceSpecification {

    public static Specification<ResourceItem> filter(
            String search,
            ResourceCategory category,
            String department,
            ItemCondition condition,
            AvailabilityStatus availability,
            Boolean available,
            ListingType listingType,
            VerificationStatus verificationStatus,
            String userDepartment,
            boolean includeAllVisibility,
            Long currentUserId
    ) {
        return filter(search, category, department, condition, availability, available, listingType, verificationStatus, userDepartment, includeAllVisibility, currentUserId, null, false);
    }

    public static Specification<ResourceItem> filter(
            String search,
            ResourceCategory category,
            String department,
            ItemCondition condition,
            AvailabilityStatus availability,
            Boolean available,
            ListingType listingType,
            VerificationStatus verificationStatus,
            String userDepartment,
            boolean includeAllVisibility,
            Long currentUserId,
            Boolean facultyOnly,
            boolean isFacultyOrAdmin
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Exclude soft-deleted
            predicates.add(cb.equal(root.get("isDeleted"), false));

            // Faculty-only restriction & filter
            if (Boolean.TRUE.equals(facultyOnly)) {
                predicates.add(cb.equal(root.get("visibility"), ResourceVisibility.FACULTY_ONLY));
            } else if (!isFacultyOrAdmin) {
                predicates.add(cb.notEqual(root.get("visibility"), ResourceVisibility.FACULTY_ONLY));
            }

            // Search by title, description, or course code
            if (search != null && !search.trim().isEmpty()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                Predicate titlePredicate = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descPredicate = cb.like(cb.lower(root.get("description")), pattern);
                Predicate coursePredicate = cb.like(cb.lower(root.get("courseCode")), pattern);
                predicates.add(cb.or(titlePredicate, descPredicate, coursePredicate));
            }

            // Filter by Category
            if (category != null) {
                predicates.add(cb.equal(root.get("category"), category));
            }

            // Filter by Department
            if (department != null && !department.trim().isEmpty()) {
                predicates.add(cb.equal(cb.lower(root.get("department")), department.trim().toLowerCase()));
            }

            // Filter by Item Condition
            if (condition != null) {
                predicates.add(cb.equal(root.get("conditionStatus"), condition));
            }

            // Filter by AvailabilityStatus
            if (availability != null) {
                predicates.add(cb.equal(root.get("availability"), availability));
            } else if (available != null) {
                if (available) {
                    predicates.add(cb.equal(root.get("availability"), AvailabilityStatus.AVAILABLE));
                } else {
                    predicates.add(cb.notEqual(root.get("availability"), AvailabilityStatus.AVAILABLE));
                }
            }

            // Filter by Resource Type (ListingType)
            if (listingType != null) {
                predicates.add(cb.equal(root.get("listingType"), listingType));
            }

            // Filter by Verification Status (default APPROVED for public catalog)
            if (verificationStatus != null) {
                if (currentUserId != null) {
                    // Current user can always see their own unverified items
                    Predicate statusPred = cb.equal(root.get("verificationStatus"), verificationStatus);
                    Predicate ownPred = cb.equal(root.get("uploader").get("id"), currentUserId);
                    predicates.add(cb.or(statusPred, ownPred));
                } else {
                    predicates.add(cb.equal(root.get("verificationStatus"), verificationStatus));
                }
            }

            // Department Visibility Filtering
            if (!includeAllVisibility) {
                Predicate campusVis = cb.equal(root.get("visibility"), ResourceVisibility.CAMPUS);
                if (userDepartment != null && !userDepartment.trim().isEmpty()) {
                    Predicate deptMatch = cb.and(
                            cb.equal(root.get("visibility"), ResourceVisibility.DEPARTMENT),
                            cb.equal(cb.lower(root.get("department")), userDepartment.trim().toLowerCase())
                    );
                    if (currentUserId != null) {
                        Predicate ownItem = cb.equal(root.get("uploader").get("id"), currentUserId);
                        predicates.add(cb.or(campusVis, deptMatch, ownItem));
                    } else {
                        predicates.add(cb.or(campusVis, deptMatch));
                    }
                } else {
                    if (currentUserId != null) {
                        Predicate ownItem = cb.equal(root.get("uploader").get("id"), currentUserId);
                        predicates.add(cb.or(campusVis, ownItem));
                    } else {
                        predicates.add(campusVis);
                    }
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
