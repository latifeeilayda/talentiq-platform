package com.talentiq.platform.dto.assessment;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record AssessmentSubmitRequest(@NotEmpty List<@Valid AssessmentAnswer> answers) {}
