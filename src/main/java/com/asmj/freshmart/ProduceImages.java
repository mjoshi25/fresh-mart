package com.asmj.freshmart;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import com.fasterxml.jackson.databind.ObjectMapper;
@Service class ProduceImages {
 private final String cloud,key,secret; private final ObjectMapper json;
 ProduceImages(@Value("${freshmart.cloudinary.cloud:}") String cloud,@Value("${freshmart.cloudinary.key:}") String key,@Value("${freshmart.cloudinary.secret:}") String secret,ObjectMapper json){this.cloud=cloud;this.key=key;this.secret=secret;this.json=json;}
 boolean ready(){return !cloud.isBlank()&&!key.isBlank()&&!secret.isBlank();}
 String upload(MultipartFile file,String id)throws Exception{
 if(!ready())throw new IllegalArgumentException("Cloudinary is not configured.");
 if(file.isEmpty()||file.getSize()>3_000_000)throw new IllegalArgumentException("Choose an image up to 3 MB.");
 byte[] b=file.getBytes();boolean jpeg=b.length>3&&(b[0]&255)==255&&(b[1]&255)==216;boolean png=b.length>8&&(b[0]&255)==137&&b[1]==80&&b[2]==78&&b[3]==71;boolean webp=b.length>12&&new String(b,0,4,StandardCharsets.US_ASCII).equals("RIFF")&&new String(b,8,4,StandardCharsets.US_ASCII).equals("WEBP");if(!jpeg&&!png&&!webp)throw new IllegalArgumentException("Use a JPG, PNG or WebP image.");
 String timestamp=Long.toString(System.currentTimeMillis()/1000);String publicId="freshmart/catalogue/"+UUID.randomUUID();String params="public_id="+publicId+"&timestamp="+timestamp;String signature=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-1").digest((params+secret).getBytes(StandardCharsets.UTF_8)));
 String boundary="FreshMart"+UUID.randomUUID().toString().replace("-","");var body=new java.io.ByteArrayOutputStream();
 for(var e:Map.of("api_key",key,"timestamp",timestamp,"public_id",publicId,"signature",signature).entrySet()){body.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+e.getKey()+"\"\r\n\r\n"+e.getValue()+"\r\n").getBytes(StandardCharsets.UTF_8));}
 body.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"file\"; filename=\"produce\"\r\nContent-Type: application/octet-stream\r\n\r\n").getBytes(StandardCharsets.UTF_8));body.write(b);body.write(("\r\n--"+boundary+"--\r\n").getBytes(StandardCharsets.UTF_8));
 HttpRequest req=HttpRequest.newBuilder(URI.create("https://api.cloudinary.com/v1_1/"+cloud+"/image/upload")).header("Content-Type","multipart/form-data; boundary="+boundary).timeout(java.time.Duration.ofSeconds(25)).POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build();
 HttpResponse<String> res=HttpClient.newBuilder().connectTimeout(java.time.Duration.ofSeconds(10)).build().send(req,HttpResponse.BodyHandlers.ofString());if(res.statusCode()!=200)throw new IllegalStateException("Upload failed");String url=json.readTree(res.body()).path("secure_url").asText();if(!url.startsWith("https://res.cloudinary.com/"+cloud+"/"))throw new IllegalStateException("Unexpected image URL");return url.replace("/upload/","/upload/f_auto,q_auto,w_600/");
 }
}
