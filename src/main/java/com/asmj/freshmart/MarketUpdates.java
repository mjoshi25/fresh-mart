package com.asmj.freshmart;
import java.math.*;
import java.security.Principal;
import java.time.*;
import java.util.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Document(collection="coupons") class Coupon {
 @Id String code; BigDecimal amount,minimum; LocalDate expires; boolean active; Set<String> vendors=new HashSet<>();
 public String getCode(){return code;} public BigDecimal getAmount(){return amount;} public BigDecimal getMinimum(){return minimum;} public LocalDate getExpires(){return expires;} public boolean isActive(){return active;} public Set<String> getVendors(){return vendors;}
}
@Document(collection="notification_reads") class NotificationRead { @Id String user; Instant seen; NotificationRead() {} NotificationRead(String user, Instant seen){this.user=user;this.seen=seen;} }
@Controller class MarketUpdates {
 final MongoTemplate db; final FreshOrderRepo orders; final ShopRepository shops;
 MarketUpdates(MongoTemplate db,FreshOrderRepo orders,ShopRepository shops){this.db=db;this.orders=orders;this.shops=shops;}
 @GetMapping("/admin/coupons") String admin(Model m){m.addAttribute("adminView",true);m.addAttribute("coupons",db.findAll(Coupon.class));return "coupons";}
 @PostMapping("/admin/coupons") String create(@RequestParam String code,@RequestParam BigDecimal amount,@RequestParam BigDecimal minimum,@RequestParam LocalDate expires){code=code.trim().toUpperCase(Locale.ROOT);if(!code.matches("[A-Z0-9-]{3,20}")||amount.signum()<=0||minimum.signum()<=0||amount.compareTo(minimum)>0||amount.scale()>2||minimum.scale()>2||expires.isBefore(LocalDate.now(ZoneId.of("Asia/Kolkata")))||db.exists(Query.query(Criteria.where("_id").is(code)),Coupon.class))return "redirect:/admin/coupons?invalid";Coupon c=new Coupon();c.code=code;c.amount=amount;c.minimum=minimum;c.expires=expires;c.active=true;try{db.insert(c);}catch(org.springframework.dao.DuplicateKeyException e){return "redirect:/admin/coupons?invalid";}return "redirect:/admin/coupons?saved";}
 @PostMapping("/admin/coupons/{code}/toggle") String toggle(@PathVariable String code){Coupon c=db.findById(code,Coupon.class);if(c!=null)db.updateFirst(Query.query(Criteria.where("_id").is(code).and("active").is(c.active)),new Update().set("active",!c.active),Coupon.class);return "redirect:/admin/coupons";}
 @GetMapping("/vendor/coupons") String vendor(Model m){m.addAttribute("adminView",false);m.addAttribute("coupons",db.findAll(Coupon.class));return "coupons";}
 @PostMapping("/vendor/coupons/{code}/toggle") String opt(@PathVariable String code,Principal p){if(shops.findById(p.getName()).filter(s->"APPROVED".equals(s.status)).isEmpty())return "redirect:/vendor/coupons?invalid";Coupon c=db.findById(code,Coupon.class);if(c!=null){boolean joined=c.vendors!=null&&c.vendors.contains(p.getName());db.updateFirst(Query.query(Criteria.where("_id").is(code)),joined?new Update().pull("vendors",p.getName()):new Update().addToSet("vendors",p.getName()),Coupon.class);}return "redirect:/vendor/coupons";}
 List<FreshOrder> feed(Principal p){return db.find(Query.query(new Criteria().orOperator(Criteria.where("customer").is(p.getName()),Criteria.where("vendor").is(p.getName()))).with(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC,"updated")).limit(50),FreshOrder.class);}
 @GetMapping("/notifications") String notifications(Principal p,Model m){List<FreshOrder> list=feed(p);NotificationRead r=db.findById(p.getName(),NotificationRead.class);m.addAttribute("orders",list);m.addAttribute("seen",r==null?Instant.EPOCH:r.seen);return "notifications";}
 @PostMapping("/notifications/read") String read(Principal p){db.save(new NotificationRead(p.getName(),Instant.now()));return "redirect:/notifications";}
}
