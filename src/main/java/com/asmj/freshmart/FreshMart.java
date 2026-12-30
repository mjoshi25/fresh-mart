package com.asmj.freshmart;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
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
import java.util.Locale;

@SpringBootApplication public class FreshMart {
 public static void main(String[] args){SpringApplication.run(FreshMart.class,args);}
 @Bean PasswordEncoder encoder(){return new BCryptPasswordEncoder();}
 @Bean UserDetailsService users(AccountRepository repo){return email->repo.findByEmail(email.trim().toLowerCase(Locale.ROOT)).map(a->User.withUsername(a.email).password(a.password).roles(a.role).build()).orElseThrow(()->new UsernameNotFoundException(email));}
 @Bean SecurityFilterChain security(HttpSecurity http)throws Exception{return http.authorizeHttpRequests(a->a.requestMatchers("/","/login","/register","/images/**","/actuator/health").permitAll().anyRequest().authenticated()).formLogin(f->f.loginPage("/login").defaultSuccessUrl("/dashboard",true).permitAll()).logout(l->l.logoutSuccessUrl("/" )).build();}
}
@Document(collection="accounts") class Account { @Id String id; String name; @Indexed(unique=true) String email; String password; String role; Account(String name,String email,String password,String role){this.name=name;this.email=email;this.password=password;this.role=role;} }
interface AccountRepository extends MongoRepository<Account,String>{java.util.Optional<Account> findByEmail(String email);}
@Controller class Pages {
 private final AccountRepository repo; private final PasswordEncoder encoder; Pages(AccountRepository repo,PasswordEncoder encoder){this.repo=repo;this.encoder=encoder;}
 @GetMapping("/") String home(){return "home";}
 @GetMapping("/login") String login(){return "login";}
 @GetMapping("/register") String register(){return "register";}
 @PostMapping("/register") String register(@RequestParam String name,@RequestParam String email,@RequestParam String password,@RequestParam String role,@RequestParam(required=false) String terms,Model m){email=email.trim().toLowerCase(Locale.ROOT);if(name.isBlank()||!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")||password.length()<8||!(role.equals("CUSTOMER")||role.equals("VENDOR"))||terms==null){m.addAttribute("error","Enter valid details, an 8-character password and accept the terms.");return "register";}if(repo.findByEmail(email).isPresent()){m.addAttribute("error","Email already registered.");return "register";}try{repo.save(new Account(name.trim(),email,encoder.encode(password),role));}catch(org.springframework.dao.DuplicateKeyException e){m.addAttribute("error","Email already registered.");return "register";}return "redirect:/login?registered";}
 @GetMapping("/dashboard") String dashboard(java.security.Principal principal,Model m){Account a=repo.findByEmail(principal.getName()).orElseThrow();m.addAttribute("account",a);return "dashboard";}
}
