package com.asmj.freshmart.analytics;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.filter.OncePerRequestFilter;

/** Privacy-conscious first-party visitor counter. Stores a random browser ID, not IP addresses. */
@Component
class VisitorTrackingFilter extends OncePerRequestFilter {
    private static final String COOKIE = "asmj_visitor";
    private static final Duration SESSION_GAP = Duration.ofMinutes(30);
    private final VisitorStatsService stats;

    VisitorTrackingFilter(VisitorStatsService stats) { this.stats = stats; }

    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return !"GET".equalsIgnoreCase(request.getMethod())
            || path.startsWith("/admin/") || path.startsWith("/css/")
            || path.startsWith("/js/") || path.startsWith("/images/")
            || path.startsWith("/fonts/") || path.startsWith("/webjars/")
            || path.startsWith("/actuator/") || path.equals("/favicon.ico")
            || path.equals("/robots.txt") || path.equals("/error");
    }

    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String accept = request.getHeader("Accept");
        if (accept == null || !accept.contains("text/html")) { chain.doFilter(request, response); return; }
        Cookie existing = request.getCookies() == null ? null : Arrays.stream(request.getCookies())
                .filter(c -> COOKIE.equals(c.getName())).findFirst().orElse(null);
        String visitorId = existing == null ? null : existing.getValue();
        if (visitorId == null || !visitorId.matches("[a-f0-9-]{36}")) {
            visitorId = UUID.randomUUID().toString();
            Cookie cookie = new Cookie(COOKIE, visitorId);
            cookie.setPath("/"); cookie.setMaxAge(60 * 60 * 24 * 365);
            cookie.setHttpOnly(true);
            cookie.setSecure(request.isSecure() || "https".equalsIgnoreCase(request.getHeader("X-Forwarded-Proto")));
            cookie.setAttribute("SameSite", "Lax");
            response.addCookie(cookie);
        }
        stats.record(visitorId);
        chain.doFilter(request, response);
    }
}

@Component
class VisitorStatsService {
    private final MongoTemplate mongo;
    VisitorStatsService(MongoTemplate mongo) { this.mongo = mongo; }

    void record(String visitorId) {
        Instant now = Instant.now();
        Query query = Query.query(Criteria.where("id").is(visitorId));
        VisitorRecord current = mongo.findOne(query, VisitorRecord.class);
        Update update = new Update().set("lastSeenAt", now);
        if (current == null) {
            update.setOnInsert("firstSeenAt", now).setOnInsert("lastVisitAt", now).inc("visitSessions", 1);
        } else if (current.lastVisitAt == null || Duration.between(current.lastVisitAt, now).compareTo(Duration.ofMinutes(30)) >= 0) {
            update.set("lastVisitAt", now).inc("visitSessions", 1);
        }
        try {
            mongo.upsert(query, update, VisitorRecord.class);
        } catch (org.springframework.dao.DuplicateKeyException concurrentFirstVisit) {
            // Two tabs can arrive together with the same new cookie. Keep the request successful.
            mongo.updateFirst(query, new Update().set("lastSeenAt", now), VisitorRecord.class);
        }
    }

    long totalUniqueVisitors() { return mongo.count(new Query(), VisitorRecord.class); }
}

@org.springframework.data.mongodb.core.mapping.Document(collection = "visitor_records")
class VisitorRecord {
    @Id String id;
    Instant firstSeenAt;
    Instant lastSeenAt;
    Instant lastVisitAt;
    long visitSessions;
}

@ControllerAdvice
class VisitorHeaderModel {
    private final VisitorStatsService stats;
    VisitorHeaderModel(VisitorStatsService stats) { this.stats = stats; }
    @ModelAttribute("totalUniqueVisitors") long totalUniqueVisitors() { return stats.totalUniqueVisitors(); }
}
