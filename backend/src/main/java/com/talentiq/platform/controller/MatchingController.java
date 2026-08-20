package com.talentiq.platform.controller;

import com.talentiq.platform.dto.application.ApplicationResponse;
import com.talentiq.platform.dto.matching.MatchResponse;
import com.talentiq.platform.service.ApplicationService;
import java.security.Principal;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/matching")
public class MatchingController {

    private final ApplicationService applicationService;

    public MatchingController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @GetMapping("/jobs/{jobId}/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public MatchResponse preview(Principal principal, @PathVariable Long jobId) {
        return applicationService.preview(principal.getName(), jobId);
    }

    @GetMapping("/jobs/{jobId}/ranked-candidates")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<ApplicationResponse> rankedCandidates(Principal principal, @PathVariable Long jobId) {
        return applicationService.getForJob(principal.getName(), jobId);
    }
}
