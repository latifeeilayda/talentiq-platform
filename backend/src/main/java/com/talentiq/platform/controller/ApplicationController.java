package com.talentiq.platform.controller;

import com.talentiq.platform.dto.application.ApplicationResponse;
import com.talentiq.platform.dto.application.UpdateApplicationStatusRequest;
import com.talentiq.platform.service.ApplicationService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/jobs/{jobId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApplicationResponse> apply(Principal principal, @PathVariable Long jobId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.apply(principal.getName(), jobId));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public List<ApplicationResponse> mine(Principal principal) {
        return applicationService.getMine(principal.getName());
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<ApplicationResponse> recruiterApplications(Principal principal) {
        return applicationService.getRecruiterApplications(principal.getName());
    }

    @GetMapping("/jobs/{jobId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<ApplicationResponse> forJob(Principal principal, @PathVariable Long jobId) {
        return applicationService.getForJob(principal.getName(), jobId);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ApplicationResponse updateStatus(Principal principal, @PathVariable Long id,
                                            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        return applicationService.updateStatus(principal.getName(), id, request.status());
    }
}
