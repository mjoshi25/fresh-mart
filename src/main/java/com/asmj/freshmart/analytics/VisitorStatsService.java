package com.asmj.freshmart.analytics;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Component;

/** Aggregated first-party visitor metrics. No IP address or profile data is collected. */
@Component
public class VisitorStatsService {
    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");
    private final MongoTemplate mongo;
    public VisitorStatsService(MongoTemplate mongo) { this.mongo = mongo; }

    public void record(String visitorId) {
        Instant now = Instant.now();
        Query query = Query.query(Criteria.where("id").is(visitorId));
        VisitorRecord current = mongo.findOne(query, VisitorRecord.class);
        Update update = new Update().set("lastSeenAt", now);
        if (current == null) {
            update.setOnInsert("firstSeenAt", now).setOnInsert("lastVisitAt", now).inc("visitSessions", 1);
        } else if (current.lastVisitAt == null || Duration.between(current.lastVisitAt, now).compareTo(Duration.ofMinutes(30)) >= 0) {
            update.set("lastVisitAt", now).inc("visitSessions", 1);
        }
        try { mongo.upsert(query, update, VisitorRecord.class); }
        catch (org.springframework.dao.DuplicateKeyException concurrentFirstVisit) {
            mongo.updateFirst(query, new Update().set("lastSeenAt", now), VisitorRecord.class);
        }
    }

    public long totalUniqueVisitors() { return mongo.count(new Query(), VisitorRecord.class); }
    public long todayUniqueVisitors() {
        Instant start = LocalDate.now(INDIA).atStartOfDay(INDIA).toInstant();
        return mongo.count(Query.query(Criteria.where("firstSeenAt").gte(start)), VisitorRecord.class);
    }
    public long activeVisitors() {
        return mongo.count(Query.query(Criteria.where("lastSeenAt").gte(Instant.now().minus(Duration.ofMinutes(5)))), VisitorRecord.class);
    }
    public long totalVisitSessions() {
        Aggregation aggregation = Aggregation.newAggregation(Aggregation.group().sum("visitSessions").as("total"));
        AggregationResults<Document> result = mongo.aggregate(aggregation, "visitor_records", Document.class);
        Document row = result.getUniqueMappedResult();
        return row == null ? 0L : ((Number) row.getOrDefault("total", 0)).longValue();
    }
}
