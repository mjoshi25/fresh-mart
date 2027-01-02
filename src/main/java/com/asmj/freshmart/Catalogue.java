package com.asmj.freshmart;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Controller;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;

@Document(collection="produce_catalogue") class Produce { @Id String id; String name,category,unit; boolean active=true; String imageUrl; static final Set<String> BUILT_INS=Set.of("potato","onion","tomato","cabbage","cauliflower","brinjal","ladyfinger","green chilli","coriander","spinach","carrot","banana","apple"); public String getDisplayImage(){return imageUrl!=null&&!imageUrl.isBlank()?imageUrl:BUILT_INS.contains(id)?"/images/items/"+id+".webp":"/images/items/placeholder.svg";} public String getId(){return id;} public String getName(){return name;} public String getCategory(){return category;} public String getUnit(){return unit;} public boolean isActive(){return active;} Produce(String name,String category,String unit){this.id=name.toLowerCase(Locale.ROOT);this.name=name;this.category=category;this.unit=unit;} }
@Document(collection="produce_requests") class ProduceRequest {
 @Id String id; String name,category,unit,owner,status="PENDING",note,imageUrl; public String getImageUrl(){return imageUrl;}
 public String getId(){return id;} public String getName(){return name;} public String getCategory(){return category;} public String getUnit(){return unit;} public String getOwner(){return owner;} public String getStatus(){return status;} public String getNote(){return note;}
 ProduceRequest(String name,String category,String unit,String owner){this.id=name.toLowerCase(Locale.ROOT);this.name=name;this.category=category;this.unit=unit;this.owner=owner;}
}
interface ProduceRequestRepo extends MongoRepository<ProduceRequest,String>{}
interface ProduceRepo extends MongoRepository<Produce,String>{List<Produce> findByActiveTrueOrderByNameAsc();}
@Document(collection="vendor_products") class VendorProduct { @Id String id; String owner,productId; BigDecimal price; boolean inStock; public BigDecimal getPrice(){return price;} public boolean isInStock(){return inStock;} VendorProduct(String owner,String productId,BigDecimal price,boolean inStock){this.owner=owner;this.productId=productId;this.price=price;this.inStock=inStock;this.id=Base64.getUrlEncoder().withoutPadding().encodeToString((owner+"\n"+productId).getBytes(java.nio.charset.StandardCharsets.UTF_8));} }
interface VendorProductRepo extends MongoRepository<VendorProduct,String>{List<VendorProduct> findByOwner(String owner);}
@Controller class Catalogue {
 final ProduceRepo produce; final VendorProductRepo products; final ShopRepository shops; final ProduceImages images; final ProduceRequestRepo requests; final AccountRepository accounts; final org.springframework.data.mongodb.core.MongoTemplate mongo;
 Catalogue(ProduceRepo p,VendorProductRepo v,ShopRepository s,ProduceImages images,ProduceRequestRepo requests,AccountRepository accounts,org.springframework.data.mongodb.core.MongoTemplate mongo){produce=p;products=v;shops=s;this.images=images;this.requests=requests;this.accounts=accounts;this.mongo=mongo;}
 @Bean CommandLineRunner seedProduce(ProduceRepo p,MongoTemplate mongo){return args->{mongo.updateMulti(Query.query(Criteria.where("active").exists(false)),Update.update("active",true),Produce.class);for(String n:List.of("Potato","Onion","Tomato","Cabbage","Cauliflower","Brinjal","Ladyfinger","Green chilli","Coriander","Spinach","Carrot","Banana","Apple","Rice","Wheat Atta","Toor Dal","Moong Dal","Sugar","Salt","Cooking Oil","Tea","Coffee","Biscuits","Detergent")){String id=n.toLowerCase(Locale.ROOT);if(!p.existsById(id))p.save(new Produce(n,List.of("Banana","Apple").contains(n)?"Fruits":List.of("Rice","Wheat Atta","Toor Dal","Moong Dal","Sugar","Salt","Cooking Oil").contains(n)?"Grocery":List.of("Tea","Coffee","Biscuits").contains(n)?"Packaged Food":n.equals("Detergent")?"Household":"Vegetables",List.of("Cabbage","Cauliflower").contains(n)?"piece":n.equals("Coriander")?"bunch":n.equals("Cooking Oil")?"litre":List.of("Tea","Coffee","Biscuits","Detergent").contains(n)?"pack":"kg"));}};}
 @GetMapping("/admin/catalogue") String admin(Model m){m.addAttribute("items",produce.findAll());m.addAttribute("imageReady",images.ready());m.addAttribute("requests",requests.findAll());return "catalogue";}
 @PostMapping("/admin/catalogue") String add(@RequestParam String name,@RequestParam String category,@RequestParam String unit){name=name.trim();if(name.matches("[\\p{L} ]{2,50}")&&Set.of("Vegetables","Fruits","Grocery","Dairy","Packaged Food","Beverages","Personal Care","Household").contains(category)&&Set.of("kg","piece","bunch","litre","pack","packet","bottle","dozen").contains(unit)){Produce item=new Produce(name,category,unit);if(!produce.existsById(item.id))produce.save(item);}return "redirect:/admin/catalogue";}
 @PostMapping("/admin/catalogue/{id}/toggle") String toggle(@PathVariable String id){produce.findById(id).ifPresent(i->{i.active=!i.active;produce.save(i);});return "redirect:/admin/catalogue";}
 @PostMapping("/admin/catalogue/{id}/image") String upload(@PathVariable String id,@RequestParam("image") org.springframework.web.multipart.MultipartFile file,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 try{Produce item=produce.findById(id).orElseThrow();item.imageUrl=images.upload(file,item.id);produce.save(item);flash.addFlashAttribute("notice","Product image updated.");}catch(Exception e){flash.addFlashAttribute("error","Image upload failed: "+(e instanceof IllegalArgumentException?e.getMessage():"check Cloudinary configuration and retry."));}return "redirect:/admin/catalogue";
 }
 @PostMapping("/admin/catalogue/{id}/image/reset") String reset(@PathVariable String id){produce.findById(id).ifPresent(item->{item.imageUrl=null;produce.save(item);});return "redirect:/admin/catalogue";}
 @PostMapping("/vendor/product-requests") String requestProduct(Principal p,@RequestParam String name,@RequestParam String category,@RequestParam String unit,@RequestParam(value="image",required=false) org.springframework.web.multipart.MultipartFile image,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 if(!"APPROVED".equals(shops.findById(p.getName()).map(x->x.status).orElse(""))){flash.addFlashAttribute("error","Only approved shops can request products.");return "redirect:/vendor/products";}
 name=name.trim().replaceAll("\\s+"," "); if(!name.matches("[\\p{L} ]{2,50}")||!Set.of("Vegetables","Fruits","Grocery","Dairy","Packaged Food","Beverages","Personal Care","Household").contains(category)||!Set.of("kg","piece","bunch","litre","pack","packet","bottle","dozen").contains(unit)){flash.addFlashAttribute("error","Enter a valid product name, category and unit.");return "redirect:/vendor/products";}
 ProduceRequest r=new ProduceRequest(name,category,unit,p.getName());
 if(produce.existsById(r.id)){flash.addFlashAttribute("notice","This product already exists in the catalogue.");}
 else if(requests.existsById(r.id)){flash.addFlashAttribute("error","This product has already been requested. Please contact admin if needed.");}
 else {if(image!=null&&!image.isEmpty()){try{r.imageUrl=images.upload(image,r.id);}catch(Exception ex){flash.addFlashAttribute("error","Reference image could not be uploaded. Check image type, size or Cloudinary configuration.");return "redirect:/vendor/products";}}requests.save(r);flash.addFlashAttribute("notice","Product request submitted for admin review.");}
 return "redirect:/vendor/products";
 }
 @PostMapping("/admin/catalogue/requests/{id}") String review(@PathVariable String id,@RequestParam String decision,@RequestParam(defaultValue="") String note,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 ProduceRequest r=requests.findById(id).orElse(null);
 if(r==null||!"PENDING".equals(r.status)||!Set.of("APPROVE","REJECT").contains(decision)){flash.addFlashAttribute("error","Request is no longer pending or decision is invalid.");return "redirect:/admin/catalogue";}
 if("APPROVE".equals(decision)){Produce item=produce.findById(r.id).orElseGet(()->new Produce(r.name,r.category,r.unit));item.active=true;if(item.imageUrl==null)item.imageUrl=r.imageUrl;produce.save(item);r.status="APPROVED";}else r.status="REJECTED";
 r.note=note.trim();requests.save(r);flash.addFlashAttribute("notice","Product request "+r.status.toLowerCase(Locale.ROOT)+".");return "redirect:/admin/catalogue";
 }
 @GetMapping("/vendor/products") String vendor(Principal p,Model m){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));m.addAttribute("approved","APPROVED".equals(s.status));m.addAttribute("items",produce.findByActiveTrueOrderByNameAsc());Map<String,VendorProduct> saved=new HashMap<>();products.findByOwner(p.getName()).forEach(v->saved.put(v.productId,v));m.addAttribute("saved",saved);m.addAttribute("requests",requests.findAll().stream().filter(r->p.getName().equals(r.owner)).toList());return "products";}
 @PostMapping("/vendor/products/{id}") String save(Principal p,@PathVariable String id,@RequestParam BigDecimal price,@RequestParam(defaultValue="false") boolean inStock){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));if(!"APPROVED".equals(s.status))return "redirect:/vendor/products";if(price.signum()>0&&price.scale()<=2&&price.compareTo(new BigDecimal("100000"))<=0&&produce.findById(id).filter(i->i.active).isPresent())products.save(new VendorProduct(p.getName(),id,price,inStock));return "redirect:/vendor/products?saved";}
 @PostMapping("/vendor/products/{id}/availability") String availability(Principal p,@PathVariable String id,@RequestParam boolean available,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 if(!"APPROVED".equals(shops.findById(p.getName()).map(s->s.status).orElse(""))){flash.addFlashAttribute("error","Your shop must be approved.");return "redirect:/vendor/products";}
 String key=new VendorProduct(p.getName(),id,BigDecimal.ONE,false).id;
 VendorProduct item=products.findById(key).filter(v->p.getName().equals(v.owner)).orElse(null);if(item!=null){item.inStock=available;products.save(item);}
 flash.addFlashAttribute(item==null?"error":"notice",item==null?"Set a price and save the product before changing availability.":"Product availability updated.");return "redirect:/vendor/products";
 }
 @GetMapping("/store/{registrationNumber}") String storefront(@PathVariable String registrationNumber,Model m){
  Account vendor=accounts.findByRegistrationNumber(registrationNumber).filter(a->"VENDOR".equals(a.role)).orElse(null);
  if(vendor==null)return "redirect:/products?storeNotFound";
  Shop shop=shops.findById(vendor.email).filter(s->"APPROVED".equals(s.status)).orElse(null);
  if(shop==null)return "redirect:/products?storeNotFound";
  m.addAttribute("store",shop);
  m.addAttribute("storeNumber",registrationNumber);
  m.addAttribute("offers",offers(List.of(shop)));
  return "storefront";
 }
 @GetMapping({"/customer/products","/products"}) String customer(Model m,@RequestParam(required=false) String vendorId,@RequestParam(required=false) String vendor){
 if(vendorId!=null&&!vendorId.isBlank()){String number=accounts.findById(vendorId).map(a->a.registrationNumber).orElse("invalid");return "redirect:/products?vendor="+number;}
 if(vendor!=null&&vendor.contains("@")){String number=accounts.findByEmail(vendor).map(a->a.registrationNumber).orElse("invalid");return "redirect:/products?vendor="+number;}
 boolean scoped=vendor!=null&&!vendor.isBlank();
 Account selected=scoped&&vendor.matches("FM-REG-[0-9]{6,}")?accounts.findByRegistrationNumber(vendor).filter(a->"VENDOR".equals(a.role)).orElse(null):null;
 List<Shop> approved=shops.findAll().stream().filter(s->"APPROVED".equals(s.status)).filter(s->!scoped||(selected!=null&&s.ownerEmail.equals(selected.email))).toList();
 m.addAttribute("selectedVendor",scoped&&approved.size()==1?approved.get(0).shopName:null);
 m.addAttribute("shopNotFound",scoped&&approved.isEmpty());m.addAttribute("offers",offers(approved));return "browse";}

 List<Map<String,Object>> featured(){return offers(shops.findAll().stream().filter(s->"APPROVED".equals(s.status)).toList()).stream().sorted(Comparator.comparing(o->o.get("product").toString())).limit(6).toList();}
 private List<Map<String,Object>> offers(List<Shop> approved){List<Map<String,Object>> offers=new ArrayList<>();for(Shop s:approved)for(VendorProduct v:products.findByOwner(s.ownerEmail))if(v.inStock&&v.price!=null)produce.findById(v.productId).filter(i->i.active).ifPresent(i->{Map<String,Object> offer=new HashMap<>();offer.put("shop",s.shopName);offer.put("owner",s.ownerEmail);offer.put("productId",i.id);offer.put("product",i.name);offer.put("price",v.price);offer.put("unit",i.unit);offer.put("category",i.category);offer.put("image",i.getDisplayImage());offer.put("shopId",accounts.findByEmail(s.ownerEmail).map(a->a.registrationNumber).orElse(""));offer.put("coupons",mongo.findAll(Coupon.class).stream().filter(c->c.active&&c.expires!=null&&!c.expires.isBefore(java.time.LocalDate.now(java.time.ZoneId.of("Asia/Kolkata")))&&c.vendors!=null&&c.vendors.contains(s.ownerEmail)).toList());offers.add(offer);});return offers;}
}
