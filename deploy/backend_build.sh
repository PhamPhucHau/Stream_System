cd "Streaming System/Backend/"
mvn clean install
export $(grep -v '^#' .env | xargs)
echo $MONGODB_URI
echo $JWT_SECRET
echo $GOOGLE_CLIENT_ID
# Run
mvn spring-boot:run

# Or with Java
java -jar target/free4talk-backend-1.0.0.jar