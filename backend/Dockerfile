# Etap 1: budowanie jara (Maven + JDK 21)
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B -q -Dmaven.repo.local=/root/.m2/repository dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package \
    && cp target/hit-macros-backend-*.jar /app.jar

# Etap 2: sam runtime (JRE 21), bez narzędzi budowania, jako zwykły użytkownik
FROM eclipse-temurin:21-jre
RUN groupadd --system app && useradd --system --gid app --uid 10001 app
WORKDIR /app
COPY --from=build /app.jar /app/app.jar
USER app
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60"
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
