<<<<<<< HEAD
# PassItOn

PassItOn is a campus resource-sharing platform. Students and faculty can discover learning materials, share resources, and coordinate textbook or equipment borrowing and exchanges.

## What you can do

- Browse and search campus resources, including course notes, textbooks, and lab equipment.
- Download digital resources or request a physical item to borrow or exchange.
- Share resources with the campus community.
- View your activity and requests from your dashboard.
- Use study tools to practice with quizzes and flashcards.

## Run PassItOn on Windows

### Requirements

- Java 21
- Node.js (LTS) and npm
- Git, if you are cloning the project

### 1. Get the project

If you already have the project folder, open PowerShell in that folder. Otherwise, clone the project using its repository URL:

```powershell
git clone <repository-url>
cd PassItOn
```

### 2. Start the application service

Open a PowerShell terminal in the project folder and run:

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE = "dev"
.\mvnw.cmd spring-boot:run
```

Keep this terminal open while using PassItOn. The first run may take a few minutes while required packages are downloaded. The development profile uses a temporary local database, so you do not need to install or configure MySQL.

### 3. Start the website

Open a **second** PowerShell terminal in the project folder and run:

```powershell
cd frontend
npm install
npm run dev
```

Keep this terminal open too. Open the website in your browser at:

**http://localhost:5173**

The application service runs locally at **http://localhost:8081** and is accessed by the website automatically.

## Try the app

For a quick tour, sign in with one of the sample accounts:

| Account | Email | Password |
| --- | --- | --- |
| Student | `student@campus.edu` | `Pass1234!` |
| Faculty | `faculty@campus.edu` | `Pass1234!` |
| Administrator | `admin@campus.edu` | `Pass1234!` |

These accounts are provided for local demonstration. Use them to explore the site; do not use the sample credentials for a public or production deployment.

1. Open **Catalog** to browse the available resources. Search or filter to find a resource.
2. Select a resource to view its information. Digital materials can be downloaded, and physical items can be requested for borrowing or exchange.
3. Sign in and open your **Dashboard** to follow your requests and account activity.
4. Use **Upload** to share a resource with the campus community.
5. Open **AI Study Tools** to explore quizzes and flashcards. Some AI-generated study features may require a Gemini API key.

You can also create a student account from the sign-in page using **Create an account**.

## Stop the application

In each terminal, press **Ctrl+C** to stop the process running there.

## Troubleshooting

- **Java version error:** Confirm Java 21 is installed and available in PowerShell with `java -version`.
- **Website dependencies or startup error:** Run `npm install` from the `frontend` folder, then retry `npm run dev`.
- **Website cannot reach the application service:** Check that the backend terminal is still running, then refresh **http://localhost:5173**.
- **Port already in use:** Stop the other local application using port `5173` or `8081`, then restart PassItOn.
=======
# PassItOn
>>>>>>> dd3ad0b0d4f211a17800fab2ba5e14965cac49de
