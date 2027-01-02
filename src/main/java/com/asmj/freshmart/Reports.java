package com.asmj.freshmart;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Controller;
import com.asmj.freshmart.analytics.VisitorStatsService;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller class Reports {
 static final ZoneId ZONE=ZoneId.of("Asia/Kolkata");
 final MongoTemplate db; final VisitorStatsService visitors;
 Reports(MongoTemplate db, VisitorStatsService visitors){this.db=db;this.visitors=visitors;}
 record VendorRow(String name,long orders,BigDecimal sales,BigDecimal commission){}
 static BigDecimal sum(List<FreshOrder> rows,java.util.function.Function<FreshOrder,BigDecimal> field){return rows.stream().map(field).filter(Objects::nonNull).reduce(BigDecimal.ZERO,BigDecimal::add);}
 @GetMapping("/admin/reports") String report(@RequestParam(required=false) String from,@RequestParam(required=false) String to,Model m){
  LocalDate end=LocalDate.now(ZONE), start=end.minusDays(29);
  try{if(from!=null&&!from.isBlank())start=LocalDate.parse(from);if(to!=null&&!to.isBlank())end=LocalDate.parse(to);if(start.isAfter(end)||end.isAfter(LocalDate.now(ZONE))||start.isBefore(end.minusDays(365)))throw new IllegalArgumentException();}catch(IllegalArgumentException e){m.addAttribute("error","Choose a valid date range within the last 366 days.");start=LocalDate.now(ZONE).minusDays(29);end=LocalDate.now(ZONE);}
  m.addAttribute("from",start);m.addAttribute("to",end);
  m.addAttribute("uniqueVisitors",visitors.totalUniqueVisitors());
  m.addAttribute("visitSessions",visitors.totalVisitSessions());
  m.addAttribute("todayVisitors",visitors.todayUniqueVisitors());
  m.addAttribute("activeVisitors",visitors.activeVisitors());
  Query query=Query.query(Criteria.where("created").gte(start.atStartOfDay(ZONE).toInstant()).lt(end.plusDays(1).atStartOfDay(ZONE).toInstant())).limit(10001);
  List<FreshOrder> all=db.find(query,FreshOrder.class);
  if(all.size()>10000){m.addAttribute("error","This range contains more than 10,000 orders. Choose a shorter date range.");all=List.of();}
  List<FreshOrder> completed=all.stream().filter(o->"COMPLETED".equals(o.status)).toList();
  m.addAttribute("totalOrders",all.size());m.addAttribute("completedOrders",completed.size());m.addAttribute("sales",sum(completed,FreshOrder::getPayable));m.addAttribute("commission",sum(completed,o->o.commission));m.addAttribute("due",sum(completed.stream().filter(o->"DUE".equals(o.settlementStatus)).toList(),o->o.commission));m.addAttribute("paid",sum(all.stream().filter(o->"VERIFIED".equals(o.paymentStatus)).toList(),FreshOrder::getPayable));
  m.addAttribute("statuses",all.stream().collect(Collectors.groupingBy(o->o.status==null?"UNKNOWN":o.status,TreeMap::new,Collectors.counting())));
  m.addAttribute("vendors",completed.stream().collect(Collectors.groupingBy(o->o.shop==null?"Unknown shop":o.shop)).entrySet().stream().map(e->new VendorRow(e.getKey(),e.getValue().size(),sum(e.getValue(),FreshOrder::getPayable),sum(e.getValue(),o->o.commission))).sorted(Comparator.comparing(VendorRow::sales).reversed()).toList());
  return "reports";
 }
}
