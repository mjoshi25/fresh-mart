package com.asmj.freshmart;
import jakarta.servlet.http.HttpSession;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
@Controller class Cart {
 final VendorProductRepo products; final ShopRepository shops; final ProduceRepo produce; final SettingsRepo settings;
 Cart(VendorProductRepo p,ShopRepository s,ProduceRepo c,SettingsRepo settings){products=p;shops=s;produce=c;this.settings=settings;}
 record Line(String id,String name,String unit,BigDecimal price,int quantity){public BigDecimal getSubtotal(){return price.multiply(BigDecimal.valueOf(quantity));}}
 static class Basket {String user,owner,token=java.util.UUID.randomUUID().toString(); Map<String,Integer> items=new LinkedHashMap<>(); Basket(String user){this.user=user;}}
 Basket basket(HttpSession session,Principal p){Basket b=(Basket)session.getAttribute("basket");if(b==null||!b.user.equals(p.getName())){b=new Basket(p.getName());session.setAttribute("basket",b);}return b;}
 boolean eligible(String owner,String id){return shops.findById(owner).filter(s->"APPROVED".equals(s.status)).isPresent()&&produce.findById(id).filter(i->i.active).isPresent()&&products.findById(new VendorProduct(owner,id,BigDecimal.ONE,true).id).filter(v->v.inStock&&v.price!=null&&v.price.signum()>0).isPresent();}
 @PostMapping("/cart/add") String add(Principal p,HttpSession session,@RequestParam String owner,@RequestParam String productId,@RequestParam int quantity){Basket b=basket(session,p);if(quantity<1||quantity>100||!eligible(owner,productId))return "redirect:/cart?unavailable";if(b.owner!=null&&!b.owner.equals(owner))return "redirect:/cart?otherShop";b.owner=owner;b.items.put(productId,Math.min(100,b.items.getOrDefault(productId,0)+quantity));return "redirect:/cart";}
 @PostMapping("/cart/update") String update(Principal p,HttpSession session,@RequestParam String productId,@RequestParam int quantity){Basket b=basket(session,p);if(!b.items.containsKey(productId))return "redirect:/cart";if(quantity<=0)b.items.remove(productId);else if(quantity<=100)b.items.put(productId,quantity);if(b.items.isEmpty())b.owner=null;return "redirect:/cart";}
 @PostMapping("/cart/clear") String clear(Principal p,HttpSession session){session.removeAttribute("basket");return "redirect:/cart";}
 @GetMapping("/cart") String view(Principal p,HttpSession session,Model m){Basket b=basket(session,p);List<Line> lines=new ArrayList<>();Map<String,String> images=new HashMap<>();for(var entry:b.items.entrySet()){String id=entry.getKey();if(!eligible(b.owner,id))continue;Produce i=produce.findById(id).orElseThrow();images.put(id,i.getDisplayImage());VendorProduct v=products.findById(new VendorProduct(b.owner,id,BigDecimal.ONE,true).id).orElseThrow();lines.add(new Line(id,i.name,i.unit,v.price,entry.getValue()));}BigDecimal total=lines.stream().map(Line::getSubtotal).reduce(BigDecimal.ZERO,BigDecimal::add);m.addAttribute("lines",lines);m.addAttribute("images",images);m.addAttribute("total",total);m.addAttribute("minimum",settings.findById("commission").orElseGet(OrderSettings::new).minimum);m.addAttribute("shop",b.owner==null?null:shops.findById(b.owner).map(s->s.shopName).orElse(null));return "cart";}
}
