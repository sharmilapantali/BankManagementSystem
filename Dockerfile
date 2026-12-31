FROM node:22-alpine AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src ./src
COPY --from=ui /ui/dist/ ./src/main/resources/static/
RUN mvn -B package
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar /app/bank.jar
ENV SPRING_PROFILES_ACTIVE=demo SERVER_SERVLET_SESSION_COOKIE_SECURE=true
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/bank.jar"]
