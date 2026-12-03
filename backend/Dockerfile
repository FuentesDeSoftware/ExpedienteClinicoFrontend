# --- Build: compila el JAR con Maven ---
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q -DskipTests package && cp target/*.jar app.jar

# --- Runtime: solo JRE ---
FROM eclipse-temurin:25-jre
# fontconfig: AWT lo necesita para medir texto al generar los PDFs de JasperReports
RUN apt-get update && apt-get install -y --no-install-recommends fontconfig \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --uid 1001 app
ENV TZ=America/Mexico_City \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -Djava.awt.headless=true"
WORKDIR /app
COPY --from=build /app/app.jar app.jar
USER app
# Railway inyecta PORT; application.yml usa ${PORT:8080}
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
