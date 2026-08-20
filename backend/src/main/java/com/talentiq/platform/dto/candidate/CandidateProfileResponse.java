package com.talentiq.platform.dto.candidate;

import com.talentiq.platform.dto.assessment.AssessmentResponse;
import java.time.Instant;
import java.util.Set;

public record CandidateProfileResponse(
        Long id,
        Long userId,
        String fullName,
        String email,
        String headline,
        String summary,
        String location,
        int yearsExperience,
        String educationLevel,
        String englishLevel,
        boolean remotePreferred,
        Set<String> skills,
        Set<String> languages,
        Set<String> certifications,
        boolean cvUploaded,
        String cvFileName,
        int profileCompletion,
        Instant updatedAt,
        AssessmentResponse assessment
) {}
