# Kisan Mandi - Real-Time Crop Price App

## Project Structure
```
farmer/
├── backend/          → Java Spring Boot REST API
├── frontend/         → Python Kivy Mobile App
└── database/         → MySQL schema + seed data
```

---

## Backend Setup (Java Spring Boot)

### Dependencies (pom.xml)
| Dependency | Purpose |
|---|---|
| spring-boot-starter-web | REST API |
| spring-boot-starter-data-jpa | ORM / Database |
| spring-boot-starter-security | Auth & password encoding |
| spring-boot-starter-validation | Input validation |
| mysql-connector-j | MySQL JDBC driver |
| jjwt-api / jjwt-impl / jjwt-jackson | JWT token generation & validation |
| lombok | Reduce boilerplate (@Data, @RequiredArgsConstructor) |

### Steps
1. Install Java 17+ and Maven
2. Create MySQL database:
   ```
   mysql -u root -p < database/schema.sql
   ```
3. Update `backend/src/main/resources/application.properties`:
   ```
   spring.datasource.password=your_mysql_password
   ```
4. Run backend:
   ```
   cd backend
   mvn spring-boot:run
   ```
   API runs at: http://localhost:8080

---

## Frontend Setup (Python Kivy)

### Dependencies (requirements.txt)
| Package | Purpose |
|---|---|
| kivy==2.3.0 | Mobile UI framework |
| kivymd==1.2.0 | Material Design components |
| requests==2.31.0 | HTTP calls to backend API |
| python-dotenv==1.0.0 | Environment config |

### Steps
1. Install Python 3.10+
2. Install dependencies:
   ```
   cd frontend
   pip install -r requirements.txt
   ```
3. Update `api_client.py` BASE_URL:
   - Emulator: `http://10.0.2.2:8080/api`
   - Real device: `http://<your-pc-ip>:8080/api`
4. Run app:
   ```
   python main.py
   ```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register farmer |
| POST | /api/auth/login | Login & get JWT |
| GET | /api/prices/district/{district} | Prices by district |
| GET | /api/prices/search?crop=tomato | Search by crop name |
| GET | /api/prices/mandi/{mandiId} | Prices by mandi |
| GET | /api/mandis/district/{district} | Mandis in district |
| POST | /api/mandis | Add new mandi |
| POST | /api/prices | Add crop price |
