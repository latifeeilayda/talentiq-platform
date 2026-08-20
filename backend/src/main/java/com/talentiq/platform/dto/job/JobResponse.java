package com.talentiq.platform.dto.job;

import com.talentiq.platform.entity.EmploymentType;
import java.time.Instant;
import java.util.Set;

public record JobResponse(
        Long id,
        String title,
        String companyName,
        String description,
        String location,
        EmploymentType employmentType,
        boolean remoteAllowed,
        int minYearsExperience,
        String minimumEducation,
        String requiredLanguage,
        boolean active,
        Set<String> requiredSkills,
        Set<String> preferredSkills,
        String createdBy,
        Instant createdAt
) {}
