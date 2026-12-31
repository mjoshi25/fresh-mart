package com.asmj.freshmart;
import java.util.*;
import java.security.Principal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
final class LocationPolicy {
 static List<String> parse(String raw){if(raw==null||raw.isBlank())return List.of();if(raw.length()>2000)throw new IllegalArgumentException();List<String> pins=Arrays.stream(raw.trim().split("[,\\s]+")).distinct().toList();if(pins.size()>100||pins.stream().anyMatch(p->!p.matches("[0-9]{6}")))throw new IllegalArgumentException();return pins;}
 static String assessment(Shop shop,String pin){if(pin==null||!pin.matches("[0-9]{6}"))throw new IllegalArgumentException("Invalid customer PIN");if(shop.getServiceablePins().isEmpty())return "NOT_CONFIGURED";return shop.getServiceablePins().contains(pin)?"MATCH":"OUTSIDE_LIST";}
}
@Controller class ServiceAreaController {
 private final ShopRepository shops;
 ServiceAreaController(ShopRepository shops){this.shops=shops;}
 @PostMapping("/vendor/service-area") String vendor(Principal p,@RequestParam String serviceablePins){return save(p.getName(),serviceablePins,"/vendor/shop");}
 @PostMapping("/admin/service-area") String admin(@RequestParam String owner,@RequestParam String serviceablePins){return save(owner,serviceablePins,"/admin/vendors");}
 private String save(String owner,String raw,String redirect){try{Shop shop=shops.findById(owner).orElseThrow();List<String> pins=LocationPolicy.parse(raw);shop.serviceablePins=pins;shops.save(shop);return "redirect:"+redirect+"?serviceAreaSaved";}catch(IllegalArgumentException e){return "redirect:"+redirect+"?invalidServiceArea";}}
}
