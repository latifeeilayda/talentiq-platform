package com.talentiq.platform.controller;

import com.talentiq.platform.dto.job.JobRequest;
import com.talentiq.platform.dto.job.JobResponse;
import com.talentiq.platform.service.JobService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) { this.jobService = jobService; }

    @GetMapping
    public List<JobResponse> activeJobs() { return jobService.getActiveJobs(); }

    @GetMapping("/{id}")
    public JobResponse byId(@PathVariable Long id) { return jobService.getById(id); }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<JobResponse> mine(Principal principal) { return jobService.getRecruiterJobs(principal.getName()); }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<JobResponse> create(Principal principal, @Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.create(principal.getName(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public JobResponse update(Principal principal, @PathVariable Long id,
                              @Valid @RequestBody JobRequest request) {
        return jobService.update(principal.getName(), id, request);
    }

    @PutMapping("/{id}/active")
    @PreAuthorize("hasRole('RECRUITER')")
    public JobResponse setActive(Principal principal, @PathVariable Long id, @RequestParam boolean value) {
        return jobService.setActive(principal.getName(), id, value);
    }
}
