package com.passiton.controller;

import com.passiton.dto.WishlistResponse;
import com.passiton.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/student/wishlist", "/api/wishlist"})
@Tag(name = "Wishlist", description = "Endpoints for managing student and faculty resource wishlists")
@SecurityRequirement(name = "Bearer Authentication")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @PostMapping("/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Add resource to wishlist", description = "Saves a resource to the user's personal wishlist, preventing duplicates.")
    public ResponseEntity<WishlistResponse> addToWishlist(@PathVariable Long resourceId) {
        WishlistResponse response = wishlistService.addToWishlist(resourceId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Remove resource from wishlist", description = "Removes a resource from the authenticated user's wishlist.")
    public ResponseEntity<Void> removeFromWishlist(@PathVariable Long resourceId) {
        wishlistService.removeFromWishlist(resourceId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get user wishlist", description = "Retrieves all resources saved in the authenticated user's wishlist.")
    public ResponseEntity<List<WishlistResponse>> getMyWishlist() {
        return ResponseEntity.ok(wishlistService.getMyWishlist());
    }

    @GetMapping("/courses")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get user paid course wishlist", description = "Retrieves all paid courses wishlisted by the authenticated student.")
    public ResponseEntity<List<WishlistResponse>> getMyCourseWishlist() {
        return ResponseEntity.ok(wishlistService.getMyCourseWishlist());
    }

    @GetMapping("/check/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Check if resource is wishlisted", description = "Checks whether a resource is already in the user's wishlist.")
    public ResponseEntity<java.util.Map<String, Boolean>> isWishlisted(@PathVariable Long resourceId) {
        boolean wishlisted = wishlistService.isResourceWishlistedByCurrentUser(resourceId);
        java.util.Map<String, Boolean> res = new java.util.HashMap<>();
        res.put("wishlisted", wishlisted);
        return ResponseEntity.ok(res);
    }
}
