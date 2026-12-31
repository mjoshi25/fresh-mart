package com.asmj.freshmart;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@SpringBootApplication public class FreshMart {
 public static void main(String[] args){SpringApplication.run(FreshMart.class,args);}
 @Bean PasswordEncoder encoder(){return new BCryptPasswordEncoder();}
 @Bean UserDetailsService users(AccountRepository repo){return email->repo.findByEmail(email.trim().toLowerCase(Locale.ROOT)).map(a->User.withUsername(a.email).password(a.password).roles(a.role).disabled(a.isSuspended()).build()).orElseThrow(()->new UsernameNotFoundException(email));}
 @Bean SecurityFilterChain security(HttpSecurity http,AccountRepository repoForSecurity)throws Exception{return http.authorizeHttpRequests(a->a.requestMatchers("/","/login","/register","/privacy","/info","/images/**","/css/**","/actuator/health","/products","/access-denied").permitAll().requestMatchers("/admin/**").hasRole("ADMIN").requestMatchers("/vendor/**").hasRole("VENDOR").requestMatchers("/customer/**","/cart","/cart/**","/checkout").hasRole("CUSTOMER").anyRequest().authenticated()).exceptionHandling(e->e.accessDeniedPage("/access-denied")).formLogin(f->f.loginPage("/login").defaultSuccessUrl("/dashboard",true).permitAll()).addFilterAfter(new AccountStatusFilter(repoForSecurity),org.springframework.security.web.authentication.AnonymousAuthenticationFilter.class).logout(l->l.logoutSuccessUrl("/")).build();}
 @Bean CommandLineRunner bootstrap(AccountRepository repo,PasswordEncoder encoder,@Value("${freshmart.admin.email:}") String email,@Value("${freshmart.admin.password:}") String password){return args->{if(email.isBlank()&&password.isBlank())return;if(email.isBlank()||password.length()<12)throw new IllegalStateException("Configure ADMIN_EMAIL and a password of at least 12 characters");String key=email.trim().toLowerCase(Locale.ROOT);Account existing=repo.findByEmail(key).orElse(null);if(existing==null)repo.save(new Account("Marketplace Admin",key,encoder.encode(password),"ADMIN"));else if(!"ADMIN".equals(existing.role))throw new IllegalStateException("Configured admin email belongs to a non-admin account");};}
}
@Document(collection="accounts") class Account { @Id String id; String name; @Indexed(unique=true) String email; String password; String role; String mobile; String registrationNumber; public String getRegistrationNumber(){return registrationNumber;} String address,landmark,city,state,pincode; public String getAddress(){return address;} public String getLandmark(){return landmark;} public String getCity(){return city;} public String getState(){return state;} public String getPincode(){return pincode;} Boolean suspended; public boolean isSuspended(){return Boolean.TRUE.equals(suspended);} public String getName(){return name;} public String getEmail(){return email;} public String getMobile(){return mobile;} public String getRole(){return role;} Account(String name,String email,String password,String role){this.name=name;this.email=email;this.password=password;this.role=role;} }
interface AccountRepository extends MongoRepository<Account,String>{Optional<Account> findByEmail(String email); Optional<Account> findByRegistrationNumber(String registrationNumber); boolean existsByRegistrationNumber(String registrationNumber);}
@Document(collection="shops") class Shop { @Id String ownerEmail; String shopName,phone,address,pincode,description,status,reviewNote,upiId,landmark,city,mapUrl; java.time.Instant updatedAt; List<String> serviceablePins; public List<String> getServiceablePins(){return serviceablePins==null?List.of():serviceablePins;} public String getServiceablePinsText(){return String.join(", ",getServiceablePins());} public String getOwnerEmail(){return ownerEmail;} public String getShopName(){return shopName;} public String getPhone(){return phone;} public String getAddress(){return address;} public String getPincode(){return pincode;} public String getLandmark(){return landmark;} public String getCity(){return city;} public String getMapUrl(){return mapUrl;} public String getPickupAddress(){return String.join(", ",java.util.stream.Stream.of(address,landmark,city,pincode).filter(v->v!=null&&!v.isBlank()).toList());} public String getDescription(){return description;} public String getStatus(){return status;} public String getReviewNote(){return reviewNote;} public String getUpiId(){return upiId;} Shop(String ownerEmail){this.ownerEmail=ownerEmail;this.status="DRAFT";} }
interface ShopRepository extends MongoRepository<Shop,String>{}
class AccountStatusFilter extends org.springframework.web.filter.OncePerRequestFilter {
 private final AccountRepository repo;
 AccountStatusFilter(AccountRepository repo){this.repo=repo;}
 @Override protected void doFilterInternal(jakarta.servlet.http.HttpServletRequest request,jakarta.servlet.http.HttpServletResponse response,jakarta.servlet.FilterChain chain)throws java.io.IOException,jakarta.servlet.ServletException{
  var auth=org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
  if(auth!=null&&auth.isAuthenticated()&&auth.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails){
   Account account=repo.findByEmail(auth.getName()).orElse(null);
   if(account==null||account.isSuspended()){
    org.springframework.security.core.context.SecurityContextHolder.clearContext();
    var session=request.getSession(false);if(session!=null)session.invalidate();
    response.sendRedirect(request.getContextPath()+"/login?disabled");return;
   }
  }
  chain.doFilter(request,response);
 }
}
@Controller class Pages {
 private final AccountRepository repo; private final ShopRepository shops; private final PasswordEncoder encoder; private final Catalogue catalogue; private final VendorNumbers vendorNumbers; Pages(AccountRepository repo,ShopRepository shops,PasswordEncoder encoder,Catalogue catalogue,VendorNumbers vendorNumbers){this.repo=repo;this.shops=shops;this.encoder=encoder;this.catalogue=catalogue;this.vendorNumbers=vendorNumbers;}
 @GetMapping("/") String home(Model m){m.addAttribute("featuredOffers",catalogue.featured());return "home";}
 @GetMapping("/privacy") String privacy(){return "privacy";} @GetMapping("/info") String info(){return "info";}
 @GetMapping("/login") String login(){return "login";}
 @GetMapping("/register") String register(@RequestParam(required=false) String role,Model m){if(Set.of("CUSTOMER","VENDOR").contains(role==null?"":role))m.addAttribute("selectedRole",role);return "register";}
 @PostMapping("/register") String register(@RequestParam String name,@RequestParam String email,@RequestParam String password,@RequestParam String role,@RequestParam String mobile,@RequestParam(required=false) String terms,Model m){email=email.trim().toLowerCase(Locale.ROOT);if(name.isBlank()||!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")||password.length()<8||!mobile.matches("[6-9][0-9]{9}")||!(role.equals("CUSTOMER")||role.equals("VENDOR"))||terms==null){m.addAttribute("error","Enter valid details, a 10-digit Indian mobile number, an 8-character password and accept the terms.");return "register";}if(repo.findByEmail(email).isPresent()){m.addAttribute("error","Email already registered.");return "register";}try{Account account=new Account(name.trim(),email,encoder.encode(password),role);account.mobile=mobile;if("VENDOR".equals(role))account.registrationNumber=vendorNumbers.next();repo.save(account);}catch(org.springframework.dao.DuplicateKeyException e){m.addAttribute("error","Email already registered.");return "register";}return "redirect:/login?registered";}
 @GetMapping("/access-denied") String denied(){return "access-denied";}
 @GetMapping("/dashboard") String dashboard(java.security.Principal p){Account a=repo.findByEmail(p.getName()).orElseThrow();return "redirect:"+(a.role.equals("ADMIN")?"/admin/vendors":a.role.equals("VENDOR")?"/vendor/shop":"/customer");}
 @GetMapping("/customer") String customer(java.security.Principal p,Model m){m.addAttribute("account",repo.findByEmail(p.getName()).orElseThrow());return "dashboard";}
 @GetMapping("/vendor/shop") String shop(java.security.Principal p,Model m){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));m.addAttribute("shop",s);m.addAttribute("vendorNumber",repo.findByEmail(p.getName()).map(a->a.registrationNumber).orElse(null));return "shop";}
 @PostMapping("/vendor/shop") String saveShop(java.security.Principal p,@RequestParam String shopName,@RequestParam String phone,@RequestParam String address,@RequestParam String pincode,@RequestParam(defaultValue="") String landmark,@RequestParam(defaultValue="") String city,@RequestParam(defaultValue="") String mapUrl,@RequestParam(defaultValue="") String description,@RequestParam(defaultValue="save") String action,Model m){Shop s=shops.findById(p.getName()).orElseGet(()->new Shop(p.getName()));if(shopName.isBlank()||shopName.length()>100||!phone.matches("[6-9][0-9]{9}")||address.isBlank()||address.length()>300||city.isBlank()||!pincode.matches("[0-9]{6}")||landmark.length()>100||city.length()>100||mapUrl.length()>500||(!mapUrl.isBlank()&&!mapUrl.matches("https://(www\\.google\\.com/maps/|maps\\.google\\.com/|maps\\.app\\.goo\\.gl/|goo\\.gl/maps/)[^\\s<>]+"))||description.length()>500||!Set.of("save","submit").contains(action)){m.addAttribute("shop",s);m.addAttribute("error","Enter a shop name, 10-digit mobile number, address and 6-digit PIN code.");return "shop";}s.shopName=shopName.trim();s.phone=phone;s.address=address.trim();s.pincode=pincode;s.landmark=landmark.trim();s.city=city.trim();s.mapUrl=mapUrl.trim();s.description=description.trim();if(!s.status.equals("APPROVED"))s.status=action.equals("submit")?"PENDING":"DRAFT";s.reviewNote=null;s.updatedAt=java.time.Instant.now();shops.save(s);return "redirect:/vendor/shop?saved";}
 @GetMapping("/admin/users") String users(Model m){m.addAttribute("users",repo.findAll().stream().sorted(Comparator.comparing(a->a.email)).toList());return "users";}
 @PostMapping("/admin/users/status") String updateUserStatus(@RequestParam String email,@RequestParam String action,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){
 email=email.trim().toLowerCase(Locale.ROOT);
 if(!Set.of("suspend","activate").contains(action)){flash.addFlashAttribute("error","Invalid account action.");return "redirect:/admin/users";}
 Account account=repo.findByEmail(email).orElse(null);
 if(account==null){flash.addFlashAttribute("error","User not found.");return "redirect:/admin/users";}
 if("ADMIN".equals(account.role)){flash.addFlashAttribute("error","Administrator accounts cannot be suspended or activated from this page.");return "redirect:/admin/users";}
 boolean suspended="suspend".equals(action);
 if(account.isSuspended()==suspended){flash.addFlashAttribute("notice",suspended?"User is already suspended.":"User is already active.");return "redirect:/admin/users";}
 account.suspended=suspended;repo.save(account);
 flash.addFlashAttribute("notice",suspended?"User suspended successfully.":"User activated successfully.");
 return "redirect:/admin/users";
 }
 @PostMapping("/admin/users") String createUser(@RequestParam String name,@RequestParam String email,@RequestParam String mobile,@RequestParam String password,@RequestParam String role,org.springframework.web.servlet.mvc.support.RedirectAttributes flash){email=email.trim().toLowerCase(Locale.ROOT);name=name.trim();if(name.length()<2||name.length()>100||!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")||!mobile.matches("[6-9][0-9]{9}")||password.length()<8||password.length()>72||!Set.of("CUSTOMER","VENDOR","ADMIN").contains(role)){flash.addFlashAttribute("error","Enter valid details, a 10-digit mobile number and an 8–72 character password.");return "redirect:/admin/users";}try{Account account=new Account(name,email,encoder.encode(password),role);account.mobile=mobile;if("VENDOR".equals(role))account.registrationNumber=vendorNumbers.next();repo.save(account);flash.addFlashAttribute("notice","User created successfully.");}catch(org.springframework.dao.DuplicateKeyException e){flash.addFlashAttribute("error","Email already registered.");}return "redirect:/admin/users";}
 @GetMapping("/admin/vendors") String vendors(@RequestParam(required=false) String status,@RequestParam(defaultValue="") String q,Model m){List<Shop> all=shops.findAll();Map<String,String> numbers=new HashMap<>();repo.findAll().stream().filter(a->a.registrationNumber!=null).forEach(a->numbers.put(a.email,a.registrationNumber));String search=q.trim().toLowerCase(Locale.ROOT);m.addAttribute("vendorNumbers",numbers);m.addAttribute("search",q);m.addAttribute("shops",all.stream().filter(s->search.isEmpty()||s.shopName.toLowerCase(Locale.ROOT).contains(search)||numbers.getOrDefault(s.ownerEmail,"").toLowerCase(Locale.ROOT).contains(search)).filter(s->status==null||status.isBlank()||s.status.equals(status)).sorted(Comparator.comparing((Shop s)->s.updatedAt,Comparator.nullsLast(Comparator.reverseOrder()))).toList());m.addAttribute("total",all.size());m.addAttribute("pending",all.stream().filter(s->s.status.equals("PENDING")).count());m.addAttribute("approved",all.stream().filter(s->s.status.equals("APPROVED")).count());m.addAttribute("rejected",all.stream().filter(s->s.status.equals("REJECTED")).count());return "vendors";}
 @PostMapping("/admin/vendors/{email}") String review(@PathVariable String email,@RequestParam String decision,@RequestParam(defaultValue="") String note){Shop s=shops.findById(email).orElseThrow();if(!s.status.equals("PENDING"))return "redirect:/admin/vendors?stale";if(decision.equals("reject")&&(note.isBlank()||note.length()>300))return "redirect:/admin/vendors?reason";if(!Set.of("approve","reject").contains(decision))return "redirect:/admin/vendors?stale";s.status=decision.equals("approve")?"APPROVED":"REJECTED";s.reviewNote=note.trim();s.updatedAt=java.time.Instant.now();shops.save(s);return "redirect:/admin/vendors?updated";}
}
