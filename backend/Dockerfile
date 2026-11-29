# Obraz runtime. Jar budujemy LOKALNIE (mvn -B package), bo build Mavena w kontenerze
# na serwerze 1 GB RAM nie mieścił się w pamięci. Przed `docker compose build`
# musi istnieć target/hit-macros-backend-*.jar.
FROM eclipse-temurin:21-jre
RUN groupadd --system --gid 10001 app && useradd --system --uid 10001 --gid app app
WORKDIR /app
COPY target/hit-macros-backend-*.jar /app/app.jar
USER app
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60"
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
