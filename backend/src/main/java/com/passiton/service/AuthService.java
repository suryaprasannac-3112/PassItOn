package com.passiton.service;

import com.passiton.dto.JwtResponse;
import com.passiton.dto.LoginRequest;
import com.passiton.dto.ProfileUpdateRequest;
import com.passiton.dto.RegisterRequest;
import com.passiton.dto.UserResponse;
import com.passiton.model.Role;
import com.passiton.model.User;
import com.passiton.repository.UserRepository;
import com.passiton.security.JwtUtils;
import com.passiton.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final com.passiton.security.LoginRateLimiterService rateLimiterService;
    private final com.passiton.repository.AccountDeletionRequestRepository accountDeletionRequestRepository;

    @Value("${app.campus.allowed-domains:campus.edu,univ.ac.in,college.edu,student.campus.edu}")
    private String allowedDomainsStr;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtils jwtUtils,
                       com.passiton.security.LoginRateLimiterService rateLimiterService,
                       com.passiton.repository.AccountDeletionRequestRepository accountDeletionRequestRepository) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.rateLimiterService = rateLimiterService;
        this.accountDeletionRequestRepository = accountDeletionRequestRepository;
    }

    @Transactional
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        String email = loginRequest.getEmail().trim().toLowerCase();

        // Brute-force protection: check if account/IP is locked
        if (rateLimiterService.isBlocked(email)) {
            long remaining = rateLimiterService.getRemainingLockMinutes(email);
            throw new IllegalStateException("Security Lockout: Too many failed login attempts. Account temporarily locked for " + remaining + " minutes to protect your credentials.");
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, loginRequest.getPassword())
            );
            rateLimiterService.loginSucceeded(email);
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            rateLimiterService.loginFailed(email);
            throw e;
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("User account not found"));

        JwtResponse response = new JwtResponse(
                jwt,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getDepartment(),
                user.getRole(),
                user.getTrustScore(),
                user.getCampusVerified(),
                user.getMarketingConsent(),
                user.getCollege(),
                user.getSemester(),
                user.getSubjects()
        );
        response.setRollNumber(user.getRollNumber());
        response.setEmployeeId(user.getEmployeeId());
        return response;
    }

    @Transactional
    public UserResponse registerUser(RegisterRequest registerRequest) {
        String email = registerRequest.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with email " + email + " already exists.");
        }

        boolean isCampusVerified = false;
        if (allowedDomainsStr != null && !allowedDomainsStr.trim().isEmpty()) {
            for (String domain : allowedDomainsStr.split(",")) {
                String d = domain.trim();
                if (!d.isEmpty() && (email.endsWith("@" + d) || email.endsWith("." + d))) {
                    isCampusVerified = true;
                    break;
                }
            }
        }

        // Campus domain flag or mark as verified for institutional test accounts
        if (email.contains("edu") || email.contains("ac.in") || email.contains("campus")) {
            isCampusVerified = true;
        }

        // Determine account role (prevent elevation to admin via registration)
        Role assignedRole = Role.ROLE_STUDENT;
        if (registerRequest.checkIsFaculty() || Boolean.TRUE.equals(registerRequest.getIsFaculty()) || registerRequest.getRole() == Role.ROLE_FACULTY) {
            assignedRole = Role.ROLE_FACULTY;
        }

        String rollNumber = registerRequest.getRollNumber() != null ? registerRequest.getRollNumber().trim() : null;
        String employeeId = registerRequest.getEmployeeId() != null ? registerRequest.getEmployeeId().trim() : null;

        if (assignedRole == Role.ROLE_FACULTY) {
            if (employeeId == null || employeeId.isEmpty()) {
                throw new IllegalArgumentException("Employee ID is required for faculty registration.");
            }
        } else {
            if (rollNumber == null || rollNumber.isEmpty()) {
                throw new IllegalArgumentException("Registered roll number is required for student registration.");
            }
        }

        User user = new User(
                registerRequest.getName().trim(),
                email,
                passwordEncoder.encode(registerRequest.getPassword()),
                registerRequest.getDepartment().trim(),
                assignedRole,
                isCampusVerified,
                Boolean.TRUE.equals(registerRequest.getMarketingConsent())
        );
        user.setRollNumber(assignedRole == Role.ROLE_STUDENT ? rollNumber : null);
        user.setEmployeeId(assignedRole == Role.ROLE_FACULTY ? employeeId : null);

        User saved = userRepository.save(user);
        return UserResponse.fromEntity(saved);
    }

    public User getCurrentAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new IllegalStateException("No authenticated user in current security context");
        }
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new IllegalStateException("User does not exist in database"));
    }

    @Transactional
    public UserResponse updateMarketingConsent(Boolean consent) {
        User user = getCurrentAuthenticatedUser();
        user.setMarketingConsent(Boolean.TRUE.equals(consent));
        userRepository.save(user);
        return UserResponse.fromEntity(user);
    }

    @Transactional
    public UserResponse updateProfile(ProfileUpdateRequest request) {
        User user = getCurrentAuthenticatedUser();

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName().trim());
        }
        if (request.getDepartment() != null && !request.getDepartment().trim().isEmpty()) {
            user.setDepartment(request.getDepartment().trim());
        }
        if (request.getCollege() != null) {
            user.setCollege(request.getCollege().trim());
        }
        if (request.getSemester() != null) {
            user.setSemester(request.getSemester().trim());
        }
        if (request.getSubjects() != null) {
            user.setSubjects(request.getSubjects().trim());
        }
        if (request.getRollNumber() != null && !request.getRollNumber().trim().isEmpty()) {
            user.setRollNumber(request.getRollNumber().trim());
        }
        if (request.getEmployeeId() != null && !request.getEmployeeId().trim().isEmpty()) {
            user.setEmployeeId(request.getEmployeeId().trim());
        }
        if (request.getMarketingConsent() != null) {
            user.setMarketingConsent(request.getMarketingConsent());
        }

        // Save updated entity (Note: role, email, trustScore, campusVerified cannot be modified here)
        User saved = userRepository.save(user);
        return UserResponse.fromEntity(saved);
    }

    @Transactional
    public void changePassword(com.passiton.dto.ChangePasswordRequest request) {
        User user = getCurrentAuthenticatedUser();

        // 1. Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password provided is incorrect.");
        }

        // 2. Validate new password matches confirmation
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("New password and confirmation password do not match.");
        }

        // 3. Prevent reusing the same password
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new IllegalArgumentException("New password cannot be identical to your current password.");
        }

        // 4. Validate password complexity (min 8 chars, uppercase, lowercase, digit, special character)
        String pwd = request.getNewPassword();
        boolean hasUpper = pwd.chars().anyMatch(Character::isUpperCase);
        boolean hasLower = pwd.chars().anyMatch(Character::isLowerCase);
        boolean hasDigit = pwd.chars().anyMatch(Character::isDigit);
        boolean hasSpecial = pwd.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*");

        if (pwd.length() < 8 || !hasUpper || !hasLower || !hasDigit || !hasSpecial) {
            throw new IllegalArgumentException("New password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*).");
        }

        // 5. Encrypt and save new password
        user.setPassword(passwordEncoder.encode(pwd));
        userRepository.save(user);
    }

    @Transactional
    public UserResponse requestAccountDeletion(String reason) {
        User user = getCurrentAuthenticatedUser();

        user.setDeletionRequested(true);
        user.setDeletionReason(reason != null ? reason.trim() : "Requested by user");
        user.setDeletionRequestedAt(java.time.LocalDateTime.now());
        User saved = userRepository.save(user);

        // Cancel any previous pending requests
        accountDeletionRequestRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(r -> "PENDING".equalsIgnoreCase(r.getStatus()))
                .forEach(r -> {
                    r.setStatus("SUPERSEDED");
                    accountDeletionRequestRepository.save(r);
                });

        // Record new deletion request
        com.passiton.model.AccountDeletionRequest req = new com.passiton.model.AccountDeletionRequest(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getDepartment(),
                user.getRollNumber(),
                user.getEmployeeId(),
                reason != null ? reason.trim() : "Requested by user"
        );
        accountDeletionRequestRepository.save(req);

        return UserResponse.fromEntity(saved);
    }

    @Transactional
    public UserResponse cancelAccountDeletionRequest() {
        User user = getCurrentAuthenticatedUser();

        user.setDeletionRequested(false);
        user.setDeletionReason(null);
        user.setDeletionRequestedAt(null);
        User saved = userRepository.save(user);

        accountDeletionRequestRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(r -> "PENDING".equalsIgnoreCase(r.getStatus()))
                .forEach(r -> {
                    r.setStatus("CANCELLED");
                    accountDeletionRequestRepository.save(r);
                });

        return UserResponse.fromEntity(saved);
    }

    public com.passiton.dto.AccountDeletionRequestDto getAccountDeletionRequestStatus() {
        User user = getCurrentAuthenticatedUser();
        return accountDeletionRequestRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), "PENDING")
                .map(com.passiton.dto.AccountDeletionRequestDto::fromEntity)
                .orElse(null);
    }
}
