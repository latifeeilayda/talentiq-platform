package com.talentiq.platform.dto.auth;

import com.talentiq.platform.entity.Role;

public record AuthResponse(
        String token,
        Long userId,
        String fullName,
        String email,
        Role role
) {}
