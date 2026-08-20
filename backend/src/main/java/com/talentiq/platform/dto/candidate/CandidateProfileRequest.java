package com.talentiq.platform.dto.candidate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record CandidateProfileRequest(
        @Size(max = 160) String headline,
        @Size(max = 2000) String summary,
        @Size(max = 120) String location,
        @Min(0) @Max(60) int yearsExperience,
        @Size(max = 120) String educationLevel,
        @Size(max = 60) String englishLevel,
        boolean remotePreferred,
        Set<@Size(max = 100) String> skills,
        Set<@Size(max = 100) String> languages,
        Set<@Size(max = 180) String> certifications
) {}
