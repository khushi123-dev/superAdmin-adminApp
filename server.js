const express = require('express');
const app = express();
const cors = require('cors');
const http = require('http');
const { initialize } = require('./socket');
require('dotenv').config();


app.use(express.json());
const allowedOrigins =[
    "http://localhost:3000",
    "http://localhost:5008",
]
app.use(
  cors({
    exposedHeaders: ["X-Total-Count"],
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(msg, false);
      }
      return callback(null, true);
    },
  })
);
app.use('/api/auth', require('./route/authRoutes'));
app.use('/api/organization', require('./route/organizationRoutes'));
app.use('/api/employees', require('./route/employeeRoutes'));
app.use('/api/subscription', require('./route/subscriptionRoutes'));
app.use('/api/payments', require('./route/paymentRoutes'));
app.use('/api/documents', require('./route/documentRoutes'));
require('./cron/expire');
  
const server = http.createServer(app);
initialize(server);
server.listen(5008, () => console.log('Server running on port 5008'));