FROM swr.cn-east-2.myhuaweicloud.com/library/openjdk:11-jre-slim

WORKDIR /app

COPY target/rehab-assessment-1.0.0.jar app.jar

RUN mkdir -p /app/data

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
