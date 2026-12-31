package com.asmj.freshmart;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Document(collection="order_messages")
@CompoundIndex(def="{'orderId':1,'sentAt':1}")
class OrderMessage {
 @Id String id; String orderId,sender,text; Instant sentAt;
 OrderMessage(String orderId,String sender,String text){this.id=UUID.randomUUID().toString();this.orderId=orderId;this.sender=sender;this.text=text;this.sentAt=Instant.now();}
 public String getSender(){return sender;} public String getText(){return text;} public Instant getSentAt(){return sentAt;}
}
interface OrderMessageRepo extends MongoRepository<OrderMessage,String>{List<OrderMessage> findByOrderIdOrderBySentAtAsc(String orderId);}
@Controller
class OrderChat {
 private final FreshOrderRepo orders; private final OrderMessageRepo messages;
 OrderChat(FreshOrderRepo orders,OrderMessageRepo messages){this.orders=orders;this.messages=messages;}
 private FreshOrder authorized(String id,Principal p){if(p==null)return null;return orders.findById(id).filter(o->p.getName().equals(o.customer)||p.getName().equals(o.vendor)).orElse(null);}
 @GetMapping("/messages/order/{id}") String chat(@PathVariable String id,Principal p,Model m){FreshOrder o=authorized(id,p);if(o==null)return "redirect:/dashboard";m.addAttribute("order",o);m.addAttribute("messages",messages.findByOrderIdOrderBySentAtAsc(id));m.addAttribute("viewer",p.getName());m.addAttribute("vendorView",p.getName().equals(o.vendor));return "order-chat";}
 @PostMapping("/messages/order/{id}") String send(@PathVariable String id,Principal p,@RequestParam(defaultValue="") String text){FreshOrder o=authorized(id,p);if(o==null)return "redirect:/dashboard";String clean=text.trim();if(clean.isEmpty()||clean.length()>1000)return "redirect:/messages/order/"+id+"?invalid";messages.save(new OrderMessage(id,p.getName(),clean));return "redirect:/messages/order/"+id;}
}
