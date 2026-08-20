FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S talentiq && adduser -S talentiq -G talentiq \
    && mkdir -p /app/uploads && chown -R talentiq:talentiq /app
WORKDIR /app
COPY --from=build /build/target/talentiq-backend-1.0.0.jar app.jar
USER talentiq
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
