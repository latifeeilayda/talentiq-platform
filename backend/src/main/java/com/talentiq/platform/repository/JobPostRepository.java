package com.talentiq.platform.repository;

import com.talentiq.platform.entity.JobPost;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobPostRepository extends JpaRepository<JobPost, Long> {
    List<JobPost> findAllByActiveTrueOrderByCreatedAtDesc();
    List<JobPost> findAllByCreatedByEmailIgnoreCaseOrderByCreatedAtDesc(String email);
    long countByActiveTrue();
}
