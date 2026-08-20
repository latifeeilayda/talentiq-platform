package com.talentiq.platform.dto.assessment;

import java.time.Instant;

public record AssessmentResponse(
        int problemSolving,
        int teamwork,
        int communication,
        int adaptability,
        int leadership,
        int learningAgility,
        double overallScore,
        Instant completedAt
) {}
