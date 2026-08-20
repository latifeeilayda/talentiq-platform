package com.talentiq.platform.dto.assessment;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record AssessmentAnswer(
        @NotBlank String category,
        @Min(1) @Max(5) int score
) {}
