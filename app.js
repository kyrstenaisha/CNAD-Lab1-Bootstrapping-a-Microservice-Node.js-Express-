// ============================================================================
// ET0745 - Cloud Native Applications
// Lab 1: Bootstrapping a Microservice (Node.js & Express)
// ============================================================================

// Load environment variables from the .env file into process.env at startup.
// 12-Factor App Principle (III. Config): Store configuration in the environment
// rather than hardcoding values in source code.
require('dotenv').config();

// Import the Express web framework and initialize the application instance
const express = require('express');
const app = express();

// Read configuration from environment variables, falling back to safe defaults
// if not provided by the host or container orchestrator (e.g., Kubernetes/AWS ECS).
const port = process.env.PORT || 3000;
const serviceName = process.env.SERVICE_NAME || 'unknown-service';

// Built-in Express middleware to parse incoming JSON payloads (Content-Type: application/json)
// and populate req.body. Replaces the older standalone 'body-parser' package.
app.use(express.json());

// ============================================================================
// Observability Middleware (Logging)
// ============================================================================
// Runs on EVERY incoming request before hitting specific route handlers.
// Logs an ISO timestamp, HTTP method, requested URL, and client IP to stdout.
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} IP: ${req.ip}`);
  
  // CRITICAL: next() passes control to the next middleware or route handler.
  // Forgetting next() will leave the client hanging until the request times out.
  next();
});

// ============================================================================
// Health Check Endpoint (Liveness Probe)
// ============================================================================
// Cloud orchestrators (Kubernetes, AWS ECS, Load Balancers) periodically ping
// this route to verify that the microservice process is alive and responsive.
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    uptime: process.uptime(),             // Number of seconds the Node.js process has been running
    timestamp: new Date().toISOString()   // Current server time in ISO 8601 format
  });
});

// ============================================================================
// User Resource Routes (RESTful JSON API)
// ============================================================================
// Temporary in-memory array acting as a database.
// Note: Data resets whenever the server restarts (12-Factor App: Stateless Processes).
const users = [];

// POST /api/users -> Create a new user
app.post('/api/users', (req, res) => {
  const userData = req.body;

  // Input validation: Ensure required fields exist before creating the record.
  // Return HTTP 400 (Bad Request) if client input is incomplete.
  if (!userData.name || !userData.email) {
    return res.status(400).json({ error: 'Name and Email are required' });
  }

  // Construct the new user object
  const newUser = {
    id: users.length + 1,
    name: userData.name,
    email: userData.email,
    createdAt: new Date().toISOString()
  };

  // Save to the in-memory store
  users.push(newUser);

  // Return HTTP 201 (Created) along with the newly created JSON resource
  return res.status(201).json(newUser);
});

// GET /api/users -> Retrieve all users
app.get('/api/users', (req, res) => {
  // Defaults to HTTP 200 (OK) and serializes the array as a JSON response
  res.json(users);
});

// ============================================================================
// Start HTTP Server
// ============================================================================
// Binds the Express app to the configured port and listens for connections.
app.listen(port, () => {
  console.log(`${serviceName} running on port ${port}`);
});