package com.talentiq.platform.dto.dashboard;

import java.util.Map;

public record DashboardSummaryResponse(String role, Map<String, Object> metrics) {}
