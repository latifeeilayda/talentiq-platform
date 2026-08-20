package com.talentiq.platform.controller;

import com.talentiq.platform.dto.assessment.AssessmentQuestion;
import com.talentiq.platform.dto.assessment.AssessmentResponse;
import com.talentiq.platform.dto.assessment.AssessmentSubmitRequest;
import com.talentiq.platform.service.AssessmentService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assessments")
public class AssessmentController {

    private final AssessmentService assessmentService;

    public AssessmentController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @GetMapping("/questions")
    @PreAuthorize("hasRole('CANDIDATE')")
    public List<AssessmentQuestion> questions() { return assessmentService.questions(); }

    @PostMapping("/submit")
    @PreAuthorize("hasRole('CANDIDATE')")
    public AssessmentResponse submit(Principal principal, @Valid @RequestBody AssessmentSubmitRequest request) {
        return assessmentService.submit(principal.getName(), request);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public AssessmentResponse mine(Principal principal) { return assessmentService.getMine(principal.getName()); }

    @GetMapping("/candidate/{candidateId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public AssessmentResponse forCandidate(@PathVariable Long candidateId) {
        return assessmentService.getForCandidate(candidateId);
    }
}
