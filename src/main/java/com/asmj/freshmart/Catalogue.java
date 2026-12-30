package com.asmj.freshmart;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;

@Document(collection="produce_catalogue") class Produce { @Id String id; String name,category,unit; boolean active=true; String imageUrl; static final Set<String> BUILT_INS=Set.of("potato","onion","tomato","cabbage","cauliflower","brinjal","ladyfinger","green chilli","coriander","spinach","carrot","banana","apple"); public String getDisplayImage(){return imageUrl!=null&&!imageUrl.isBlank()?imageUrl:BUILT_INS.contains(id)?"/images/items/"+id+".webp":"/images/items/placeholder.svg";} public String getId(){return id;} public String getName(){return name;} public String getCategory(){return category;} public String getUnit(){return unit;} public boolean isActive(){return active;} Produce(String name,String category,String unit){this.id=name.toLowerCase(Locale.ROOT);this.name=name;this.category=category;this.unit=unit;} }
interface ProduceRepo extends MongoRepository<Produce,String>{List<Produce> findByActiveTrueOrderByNameAsc();}
@Document(collection="vendor_products") class VendorProduct { @Id String id; String owner,productId; BigDecimal price; boolean inStock; public BigDecimal getPrice(){return price;} public boolean isInStock(){return inStock;} VendorProduct(String owner,String productId,BigDecimal price,boolean inStock){this.owner=owner;this.productId=productId;this.price=price;this.inStock=inStock;this.id=Base64.getUrlEncoder().withoutPadding().encodeToString((owner+"\n"+productId).getBytes(java.nio.charset.StandardCharsets.UTF_8));} }
interface VendorProductRepo extends MongoRepository<VendorProduct,String>{List<VendorProduct> findByOwner(String owner);}
@Controller class Catalogue {
 final ProduceRepo produce; final VendorProductRepo products; final ShopRepository shops; final ProduceImages images;
 Catalogue(ProduceRepo p,VendorProductRepo v,ShopRepository s,ProduceImages images){produce=p;products=v;shops=s;this.images=images;}
 @Bean CommandLineRunner seedProduce(ProduceRepo p){return args->{for(String n:List.of("Potato","Onion","Tomato","Cabbage","Cauliflower","Brinjal","Ladyfinger","Green chilli","Coriander","Spinach","Carrot","Banana","Apple")){String id=n.toLowerCase(Locale.ROOT);if(!p.existsById(id))p.save(new Produce(n,List.of("Banana","Apple").contains(n)?"Fruits":"Vegetables",List.of("Cabbage","Cauliflower").contains(n)?"piece":n.equals("Coriander")?"bunch":"kg"));}};}
 @GetMapping("/admin/catalogue") String admin(Model m){m.addAttribute("items",produce.findAll());m.addAttribute("imageReady",images.ready());return "catalogue";}
 @PostMapping("/admin/catalogue") String add(@RequestParam String name,@RequestParam String category,@RequestParam String unit){name=name.trim();if(name.matches("[\\p{L} ]{2,50}")&&Set.of("Vegetables","Fruits").contains(category)&&Set.of("kg","piece","bunch").contains(unit)){Produce item=new Produce(name,category,unit);if(!produce.existsById(item.id))produce.save(item);}return "redirect:/admin/catalogue";}
 @PostMapping("/admin/catalogue/{id}/toggle") String toggle(@PathVariable String id){produce.findById(id).ifPresent(i->{i.active=!i.active;produce.save(i);});return "redirect:/admin/catalogue";}
 @PostMapping("/admin/catalogue/{id}/image") String upload(@PathVariable String id,@RequestParam("image") org.springframework.web.multipart.MultipartFile file,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 try{Produce item=produce.findById(id).orElseThrow();item.imageUrl=images.upload(file,item.id);produce.save(item);flash.addFlashAttribute("notice","Product image updated.");}catch(Exception e){flash.addFlashAttribute("error","Image upload failed: "+(e instanceof IllegalArgumentException?e.getMessage():"check Cloudinary configuration and retry."));}return "redirect:/admin/catalogue";
 }
 @PostMapping("/admin/catalogue/{id}/image/reset") String reset(@PathVariable String id){produce.findById(id).ifPresent(item->{item.imageUrl=null;produce.save(item);});return "redirect:/admin/catalogue";}
 @GetMapping("/vendor/products") String vendor(Principal p,Model m){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));m.addAttribute("approved","APPROVED".equals(s.status));m.addAttribute("items",produce.findByActiveTrueOrderByNameAsc());Map<String,VendorProduct> saved=new HashMap<>();products.findByOwner(p.getName()).forEach(v->saved.put(v.productId,v));m.addAttribute("saved",saved);return "products";}
 @PostMapping("/vendor/products/{id}") String save(Principal p,@PathVariable String id,@RequestParam BigDecimal price,@RequestParam(defaultValue="false") boolean inStock){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));if(!"APPROVED".equals(s.status))return "redirect:/vendor/products";if(price.signum()>0&&price.scale()<=2&&price.compareTo(new BigDecimal("100000"))<=0&&produce.findById(id).filter(i->i.active).isPresent())products.save(new VendorProduct(p.getName(),id,price,inStock));return "redirect:/vendor/products?saved";}
 @GetMapping({"/customer/products","/products"}) String customer(Model m,@RequestParam(required=false) String vendor){List<Shop> approved=shops.findAll().stream().filter(s->"APPROVED".equals(s.status)).filter(s->vendor==null||vendor.isBlank()||s.ownerEmail.equals(vendor)).toList();m.addAttribute("selectedVendor",approved.size()==1&&vendor!=null&&!vendor.isBlank()?approved.get(0).shopName:null);List<Map<String,Object>> offers=new ArrayList<>();for(Shop s:approved)for(VendorProduct v:products.findByOwner(s.ownerEmail))if(v.inStock&&v.price!=null)produce.findById(v.productId).filter(i->i.active).ifPresent(i->offers.add(Map.of("shop",s.shopName,"owner",s.ownerEmail,"productId",i.id,"product",i.name,"price",v.price,"unit",i.unit,"category",i.category,"image",i.getDisplayImage())));m.addAttribute("offers",offers);return "browse";}
}
