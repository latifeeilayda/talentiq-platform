package com.talentiq.platform.controller;

import com.talentiq.platform.dto.candidate.CandidateProfileRequest;
import com.talentiq.platform.dto.candidate.CandidateProfileResponse;
import com.talentiq.platform.dto.candidate.CvParseResponse;
import com.talentiq.platform.service.CandidateService;
import com.talentiq.platform.service.ResumeParserService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/candidates")
public class CandidateController {

    private final CandidateService candidateService;
    private final ResumeParserService resumeParserService;

    public CandidateController(CandidateService candidateService, ResumeParserService resumeParserService) {
        this.candidateService = candidateService;
        this.resumeParserService = resumeParserService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public CandidateProfileResponse mine(Principal principal) {
        return candidateService.getMine(principal.getName());
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public CandidateProfileResponse updateMine(Principal principal,
                                                @Valid @RequestBody CandidateProfileRequest request) {
        return candidateService.updateMine(principal.getName(), request);
    }

    @PostMapping(value = "/me/cv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CANDIDATE')")
    public CvParseResponse uploadCv(Principal principal, @RequestPart("file") MultipartFile file) {
        return resumeParserService.parseAndSave(principal.getName(), file);
    }

    @GetMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public List<CandidateProfileResponse> all() { return candidateService.getAll(); }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public CandidateProfileResponse byId(@PathVariable Long id) { return candidateService.getById(id); }
}
