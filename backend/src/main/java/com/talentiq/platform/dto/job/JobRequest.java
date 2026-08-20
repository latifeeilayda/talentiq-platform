package com.talentiq.platform.dto.job;

import com.talentiq.platform.entity.EmploymentType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record JobRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 160) String companyName,
        @NotBlank @Size(max = 5000) String description,
        @Size(max = 120) String location,
        @NotNull EmploymentType employmentType,
        boolean remoteAllowed,
        @Min(0) @Max(60) int minYearsExperience,
        @Size(max = 120) String minimumEducation,
        @Size(max = 60) String requiredLanguage,
        boolean active,
        Set<@Size(max = 100) String> requiredSkills,
        Set<@Size(max = 100) String> preferredSkills
) {}
