# Production images for both services:  docker build --target api|runner server
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn .mvn
COPY api/pom.xml api/
COPY runner/pom.xml runner/
RUN ./mvnw -q -B dependency:go-offline
COPY api/src api/src
COPY runner/src runner/src
# Tests run in CI before any image is built.
RUN ./mvnw -q -B package -Dmaven.test.skip=true -Djacoco.skip=true

FROM eclipse-temurin:21-jre-alpine AS service
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+UseSerialGC"
WORKDIR /app

FROM service AS api
RUN adduser -D -H -u 10001 app && mkdir /data && chown app /data
USER app
COPY --from=build /app/api/target/ldp-api-1.0.0-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]

FROM docker:29-cli AS docker

# Runs as root because it needs the Docker socket, which amounts to root anyway.
FROM service AS runner
COPY --from=docker /usr/local/bin/docker /usr/local/bin/docker
COPY --from=build /app/runner/target/ldp-runner-1.0.0-SNAPSHOT.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
