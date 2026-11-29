# Runtime image. We build the jar LOCALLY (mvn -B package), because a Maven build in the container
# on a 1 GB RAM server did not fit in memory. Before `docker compose build`
# the target/hit-macros-backend-*.jar must exist.
FROM eclipse-temurin:21-jre
RUN groupadd --system --gid 10001 app && useradd --system --uid 10001 --gid app app
WORKDIR /app
COPY target/hit-macros-backend-*.jar /app/app.jar
USER app
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60"
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
