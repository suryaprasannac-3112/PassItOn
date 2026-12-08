package com.passiton.controller;

import com.passiton.dto.FavoriteResponse;
import com.passiton.service.FavoriteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/favorites", "/api/student/favorites"})
@Tag(name = "Favorites", description = "Endpoints for managing student and faculty favorite study materials")
@SecurityRequirement(name = "Bearer Authentication")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @PostMapping("/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Add resource to favorites", description = "Saves a resource to the user's personal favorites, preventing duplicates.")
    public ResponseEntity<FavoriteResponse> addToFavorites(@PathVariable Long resourceId) {
        FavoriteResponse response = favoriteService.addToFavorites(resourceId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Remove resource from favorites", description = "Removes a resource from the authenticated user's favorites.")
    public ResponseEntity<Void> removeFromFavorites(@PathVariable Long resourceId) {
        favoriteService.removeFromFavorites(resourceId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get user favorites", description = "Retrieves all study resources marked as favorite by the authenticated user.")
    public ResponseEntity<List<FavoriteResponse>> getMyFavorites() {
        return ResponseEntity.ok(favoriteService.getMyFavorites());
    }

    @GetMapping("/check/{resourceId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Check if resource is favorited", description = "Checks whether a resource is already in the user's favorites list.")
    public ResponseEntity<Map<String, Boolean>> isFavorited(@PathVariable Long resourceId) {
        boolean favorited = favoriteService.isResourceFavoritedByCurrentUser(resourceId);
        Map<String, Boolean> res = new HashMap<>();
        res.put("favorited", favorited);
        return ResponseEntity.ok(res);
    }
}
