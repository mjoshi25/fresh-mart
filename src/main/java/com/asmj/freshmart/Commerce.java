package com.asmj.freshmart;
import java.math.*;
import java.security.Principal;
import java.time.Instant;
import java.util.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Document(collection="marketplace_settings") class OrderSettings {
 @Id String id="commission"; BigDecimal minimum=new BigDecimal("100"),first=new BigDecimal("150"),second=new BigDecimal("550"),rate1=new BigDecimal("4"),rate2=new BigDecimal("5"),rate3=new BigDecimal("6");
 static BigDecimal minimumValue(){return new BigDecimal("100");} // default for Phase 4 cart; checkout uses persisted setting
 BigDecimal rate(BigDecimal total){return total.compareTo(first)<=0?rate1:total.compareTo(second)<=0?rate2:rate3;}
}
interface SettingsRepo extends MongoRepository<OrderSettings,String>{}
@Document(collection="orders") class FreshOrder {
 @Id String id; String customer,vendor,shop,fulfilment,address,paymentAddress,paymentMethod,paymentStatus="PENDING",status="PLACED",reference,settlementStatus="NOT_DUE",settlementNote; List<Cart.Line> lines; BigDecimal total,rate,commission; Instant created=Instant.now(),updated=created;
}
interface FreshOrderRepo extends MongoRepository<FreshOrder,String>{List<FreshOrder> findByCustomerOrderByCreatedDesc(String customer); List<FreshOrder> findByVendorOrderByCreatedDesc(String vendor); List<FreshOrder> findAllByOrderByCreatedDesc();}
@Controller class Commerce {
 final FreshOrderRepo orders; final SettingsRepo settings; final ShopRepository shops; final ProduceRepo produce; final VendorProductRepo products; final MongoTemplate mongo;
 Commerce(FreshOrderRepo o,SettingsRepo s,ShopRepository sh,ProduceRepo p,VendorProductRepo v,MongoTemplate m){orders=o;settings=s;shops=sh;produce=p;products=v;mongo=m;}
 OrderSettings config(){return settings.findById("commission").orElseGet(OrderSettings::new);}
 boolean validAmount(BigDecimal n){return n!=null&&n.signum()>=0&&n.scale()<=2;}
 @GetMapping("/admin/commissions") String admin(Model m){m.addAttribute("adminView",true);m.addAttribute("settings",config());m.addAttribute("orders",orders.findAllByOrderByCreatedDesc());return "commissions";}
 @PostMapping("/admin/commissions/settings") String saveSettings(@RequestParam BigDecimal minimum,@RequestParam BigDecimal first,@RequestParam BigDecimal second,@RequestParam BigDecimal rate1,@RequestParam BigDecimal rate2,@RequestParam BigDecimal rate3){if(!List.of(minimum,first,second,rate1,rate2,rate3).stream().allMatch(this::validAmount)||minimum.signum()==0||first.compareTo(minimum)<0||second.compareTo(first)<=0||List.of(rate1,rate2,rate3).stream().anyMatch(r->r.compareTo(new BigDecimal("100"))>0))return "redirect:/admin/commissions?invalid";OrderSettings c=config();c.minimum=minimum;c.first=first;c.second=second;c.rate1=rate1;c.rate2=rate2;c.rate3=rate3;settings.save(c);return "redirect:/admin/commissions?saved";}
 @GetMapping("/vendor/commissions") String vendorCommission(Principal p,Model m){m.addAttribute("adminView",false);m.addAttribute("orders",orders.findByVendorOrderByCreatedDesc(p.getName()));m.addAttribute("settings",config());return "commissions";}
 @PostMapping("/admin/commissions/{id}/paid") String settle(@PathVariable String id,@RequestParam(defaultValue="") String note){if(note.isBlank()||note.length()>200)return "redirect:/admin/commissions?invalid";change(id,Criteria.where("status").is("COMPLETED").and("settlementStatus").is("DUE"),new Update().set("settlementStatus","PAID").set("settlementNote",note.trim()));return "redirect:/admin/commissions";}
 @PostMapping("/vendor/payment-settings") String upi(Principal p,@RequestParam(defaultValue="") String upiId){if(!upiId.isBlank()&&!upiId.matches("[A-Za-z0-9._-]{2,100}@[A-Za-z0-9.-]{2,60}"))return "redirect:/vendor/shop?invalidUpi";mongo.updateFirst(Query.query(Criteria.where("_id").is(p.getName())),new Update().set("upiId",upiId.trim()),Shop.class);return "redirect:/vendor/shop?saved";}
 @PostMapping("/checkout") String checkout(Principal p,HttpSession session,@RequestParam String fulfilment,@RequestParam(defaultValue="") String address,@RequestParam String paymentMethod){if(!Set.of("PICKUP","DELIVERY").contains(fulfilment)||!Set.of("UPI","CASH").contains(paymentMethod)||address.length()>300||(fulfilment.equals("DELIVERY")&&address.isBlank()))return "redirect:/cart?invalidCheckout";Cart.Basket b=(Cart.Basket)session.getAttribute("basket");if(b==null||!b.user.equals(p.getName())||b.owner==null||b.items.isEmpty())return "redirect:/cart";Optional<FreshOrder> existing=orders.findById(b.token);if(existing.isPresent())return "redirect:/customer/orders";Shop shop=shops.findById(b.owner).filter(s->"APPROVED".equals(s.status)).orElse(null);if(shop==null||(paymentMethod.equals("UPI")&&(shop.upiId==null||shop.upiId.isBlank())))return "redirect:/cart?unavailable";List<Cart.Line> lines=new ArrayList<>();for(var entry:b.items.entrySet()){Produce item=produce.findById(entry.getKey()).filter(i->i.active).orElse(null);VendorProduct vp=products.findById(new VendorProduct(b.owner,entry.getKey(),BigDecimal.ONE,true).id).filter(v->v.inStock&&v.price!=null&&v.price.signum()>0).orElse(null);if(item==null||vp==null)return "redirect:/cart?unavailable";lines.add(new Cart.Line(item.id,item.name,item.unit,vp.price,entry.getValue()));}BigDecimal total=lines.stream().map(Cart.Line::getSubtotal).reduce(BigDecimal.ZERO,BigDecimal::add);OrderSettings c=config();if(total.compareTo(c.minimum)<0)return "redirect:/cart?minimum";FreshOrder o=new FreshOrder();o.id=b.token;o.customer=p.getName();o.vendor=b.owner;o.shop=shop.shopName;o.fulfilment=fulfilment;o.address=fulfilment.equals("DELIVERY")?address.trim():"";o.paymentMethod=paymentMethod;o.paymentAddress=paymentMethod.equals("UPI")?shop.upiId:null;o.lines=lines;o.total=total;o.rate=c.rate(total);o.commission=total.multiply(o.rate).divide(new BigDecimal("100"),2,RoundingMode.HALF_UP);try{mongo.insert(o);}catch(DuplicateKeyException ignored){}session.removeAttribute("basket");return "redirect:/customer/orders?placed";}
 @GetMapping("/customer/orders") String customer(Principal p,Model m){m.addAttribute("vendorView",false);m.addAttribute("orders",orders.findByCustomerOrderByCreatedDesc(p.getName()));return "orders";}
 @GetMapping("/vendor/orders") String vendor(Principal p,Model m){m.addAttribute("vendorView",true);m.addAttribute("orders",orders.findByVendorOrderByCreatedDesc(p.getName()));return "orders";}
 @PostMapping("/customer/orders/{id}/payment") String report(Principal p,@PathVariable String id,@RequestParam String reference){if(reference.isBlank()||reference.length()>100)return "redirect:/customer/orders?invalid";Criteria c=Criteria.where("customer").is(p.getName()).and("status").is("ACCEPTED").and("paymentMethod").is("UPI").and("paymentStatus").is("PENDING");change(id,c,new Update().set("paymentStatus","REPORTED").set("reference",reference.trim()));return "redirect:/customer/orders";}
 @PostMapping("/customer/orders/{id}/cancel") String cancel(Principal p,@PathVariable String id){change(id,Criteria.where("customer").is(p.getName()).and("status").is("PLACED"),new Update().set("status","CANCELLED"));return "redirect:/customer/orders";}
 @PostMapping("/vendor/orders/{id}/payment") String verify(Principal p,@PathVariable String id){change(id,Criteria.where("vendor").is(p.getName()).and("status").is("ACCEPTED").and("paymentMethod").is("UPI").and("paymentStatus").is("REPORTED"),new Update().set("paymentStatus","VERIFIED"));return "redirect:/vendor/orders";}
 @PostMapping("/vendor/orders/{id}/status") String status(Principal p,@PathVariable String id,@RequestParam String action){Criteria c=Criteria.where("vendor").is(p.getName());Update u=new Update();switch(action){case "accept"-> {c.and("status").is("PLACED");u.set("status","ACCEPTED");}case "reject"->{c.and("status").is("PLACED");u.set("status","REJECTED");}case "complete"->{c.and("status").is("ACCEPTED").andOperator(new Criteria().orOperator(Criteria.where("paymentMethod").is("CASH"),Criteria.where("paymentStatus").is("VERIFIED")));u.set("status","COMPLETED").set("settlementStatus","DUE");FreshOrder existing=orders.findById(id).orElse(null);if(existing!=null&&"CASH".equals(existing.paymentMethod))u.set("paymentStatus","PAID_IN_CASH");}default->{return "redirect:/vendor/orders";}}change(id,c,u);return "redirect:/vendor/orders";}
 void change(String id,Criteria c,Update u){mongo.findAndModify(Query.query(Criteria.where("_id").is(id).andOperator(c)),u.set("updated",Instant.now()),FindAndModifyOptions.options().returnNew(true),FreshOrder.class);}
}
