# ASMJ Fresh Mart – Phase 1
Independent Spring Boot / Thymeleaf / MongoDB project.

## Run locally
Java 17, Maven 3.9+, MongoDB required.
Set MONGODB_URI to your MongoDB connection URI including database name, e.g. mongodb://localhost:27017/freshmart.
Run `mvn spring-boot:run` and open http://localhost:8080.

## Deploy on Render
1. Push this project to a new GitHub repository.
2. Render > New > Blueprint > select repository.
3. Set MONGODB_URI as a secret environment variable using your MongoDB Atlas connection string and database name.
4. Deploy. Health check is /actuator/health.

No WhatsApp integration or payment gateway is included. Phase 1 includes landing page, logo/favicon, registration, login, logout, and basic authenticated dashboard. Vendor approval, admin accounts, shopping, commission and legal pages remain future phases. Vendor registration does not yet establish an approved vendor shop.
