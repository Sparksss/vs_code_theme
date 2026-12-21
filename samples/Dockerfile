# Build and run the sample
FROM eclipse-temurin:17-jre AS runtime
ENV PROFILE="develop"
WORKDIR /app
COPY --chown=app:app build/libs/app.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
