package com.asmj.freshmart;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import com.mongodb.client.model.IndexOptions;
import org.bson.Document;
@Service class VendorNumbers {
 private final MongoTemplate mongo; private final AccountRepository accounts;
 VendorNumbers(MongoTemplate mongo,AccountRepository accounts){this.mongo=mongo;this.accounts=accounts;}
 static class Counter { @org.springframework.data.annotation.Id String id; long seq; }
 String next(){for(;;){Counter c;try{c=mongo.findAndModify(Query.query(Criteria.where("_id").is("vendor-registration")),new Update().inc("seq",1),FindAndModifyOptions.options().upsert(true).returnNew(true),Counter.class,"counters");}catch(org.springframework.dao.DuplicateKeyException race){continue;}String n=String.format(Locale.ROOT,"FM-REG-%06d",c.seq);if(!accounts.existsByRegistrationNumber(n))return n;}}
 void assign(Account a){if(a.registrationNumber!=null)return;String n=next();mongo.updateFirst(Query.query(Criteria.where("_id").is(a.id).and("role").is("VENDOR").and("registrationNumber").is(null)),new Update().set("registrationNumber",n),Account.class);}
 @Bean CommandLineRunner migrateVendorNumbers(){return args->{
  mongo.getCollection("accounts").createIndex(new Document("registrationNumber",1),new IndexOptions().unique(true).partialFilterExpression(new Document("registrationNumber",new Document("$type","string"))));
  accounts.findAll().stream().filter(a->"VENDOR".equals(a.role)&&a.registrationNumber==null).sorted(java.util.Comparator.comparing(a->a.id)).forEach(this::assign);
 };}
}
