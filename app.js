const express = require("express");
const app = express();
const dotenv = require("dotenv");
const morgan = require("morgan");
const rateLimiter = require("express-rate-limit");
const routeHandler = require("./routeHandler");
const mongoose = require("mongoose");

const limiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

app.use(express.json());
dotenv.config(".env");
app.use(morgan("dev"));
app.use(limiter);

const connectURL = process.env.URL;

try {
  (async (connectURL) => {
    await mongoose.connect(connectURL);
    console.log("connected to database");
  })(connectURL);
} catch (err) {
  console.log("could not connect to database", err);
}

app.use("/strings", routeHandler);
app.listen(process.env.PORT || 3000, () => {
  console.log(`app running on port ${process.env.PORT}`);
});

module.exports = app;
