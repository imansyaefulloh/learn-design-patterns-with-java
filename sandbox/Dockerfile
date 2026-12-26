FROM eclipse-temurin:21-jdk-alpine

RUN adduser -D -H -u 10001 learner
COPY --chmod=0555 entrypoint.sh /usr/local/bin/entrypoint.sh

USER learner
WORKDIR /tmp
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
