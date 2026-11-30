# ET0745 Cloud Native Applications — Lab 1 Cheatsheet
**Lab 1: Bootstrapping a Microservice (Node.js & Express)**

A quick-reference cheatsheet covering setup commands, 12-Factor configuration, API testing with `curl`, and exam theory checkpoints for the `user-service` microservice.

---

## 1. Environment & Project Setup Commands

| Command | Purpose / What It Does |
| :--- | :--- |
| `sudo apt install curl npm` | Installs `curl` (CLI HTTP client for API testing) and `npm` (Node.js package manager) on Ubuntu/Linux. |
| `mkdir user-service && cd user-service` | Creates an isolated directory for this specific microservice and navigates into it. |
| `npm init -y` | Initializes a Node.js project and generates a default `package.json` (`-y` skips interactive prompts). |
| `npm install express dotenv` | Installs **Express** (API/web framework) and **dotenv** (loads `.env` variables into `process.env`) and logs them in `package.json`. |
| `sudo snap install code --classic` | Installs VS Code via Snap (`--classic` grants access to system paths and dev tools). |
| `code .` | Opens the current directory in Visual Studio Code. |
| `node app.js` | Starts the Node.js runtime and executes the microservice entry point (`app.js`). |

---

## 2. Externalizing Configuration (12-Factor App)

Never hardcode ports or secrets in source code; inject them via environment variables and exclude `.env` from Git.

### `.env`
```env
PORT=3000
SERVICE_NAME=user-service-v1
```

### `.gitignore`
```gitignore
.env
node_modules/
```

---

## 3. Testing Endpoints with `curl`

| Flag / Option | Meaning |
| :--- | :--- |
| `-X POST` | Explicitly sets the HTTP request method to `POST` (default in `curl` is `GET`). |
| `-H "Content-Type: application/json"` | Adds a request header telling Express to parse the payload as JSON (`express.json()`). |
| `-d '{...}'` | Attaches the JSON data payload in the HTTP request body. |

```bash
# 1. Health Check (Liveness Probe)
curl http://localhost:3000/health

# 2. Create a User (POST with JSON body)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@sp.ichat.edu.sg"}'

# 3. Retrieve All Users (GET)
curl http://localhost:3000/api/users
```

---

## 4. Key Concepts & Code Notes

| Concept / Method | Role in Microservice |
| :--- | :--- |
| `require('dotenv').config()` | Reads `.env` at startup and injects key-value pairs into `process.env` (12-Factor: **Config**). |
| `process.env.PORT \|\| 3000` | Uses the cloud orchestrator's assigned port if available, falling back to `3000` locally. |
| `app.use(express.json())` | Built-in middleware that parses incoming JSON request bodies into `req.body`. |
| `next()` in Middleware | Hands control to the next middleware or route handler; omitting it causes requests to hang indefinitely. |
| `GET /health` | Liveness probe endpoint returning HTTP `200`, uptime (`process.uptime()`), and ISO timestamp so Kubernetes/ECS knows the container is alive. |
| In-memory `users = []` | Demonstrates **stateless processes** (12-Factor: **Disposability**) — data resets on restart; production services use an external database. |

---

## 5. Exam Theory Checkpoints (Q1–Q4)

| Question | Answer |
| :--- | :--- |
| **Q1:** In a microservices architecture, why do we create separate project folders/repositories for user-service versus order-service instead of keeping them together? | **Loose coupling & independent lifecycle:** Each microservice can be developed, tested, deployed, and scaled independently. It isolates faults (a crash in `order-service` won't take down `user-service`), avoids merge conflicts across teams, and allows different tech stacks per service. |
| **Q2:** If you deployed this container to a cloud platform like AWS, how would you change the port number without changing the code? | **Inject via Environment Variables:** Override the `PORT` environment variable in the cloud deployment config (e.g., AWS ECS Task Definition environment variables, App Runner config, or `docker run -e PORT=8080`). Because `app.js` reads `process.env.PORT`, no code edit or rebuild is needed. |
| **Q3:** Why is res.status(201) used for the POST response instead of the standard 200? What does HTTP 201 signify? | **HTTP `201 Created`:** Signals that the request succeeded *and* resulted in a new resource being created on the server (typically returned alongside the newly created JSON object), whereas `200 OK` is a generic success response. |
| **Q4:** In a real production system with 100 microservices, writing logs to console.log is just the first step. Where should these logs eventually go (e.g., ELK Stack, CloudWatch)? | **Centralized Log Aggregation:** Logs written to `stdout`/`stderr` should be collected and shipped to a centralized observability platform such as **Amazon CloudWatch Logs**, the **ELK/Elastic Stack** (Elasticsearch, Logstash, Kibana), **Grafana Loki**, or **Datadog** so logs persist after container restarts and can be searched across all services. |