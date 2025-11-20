const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const eventRoutes = require("./routes/eventRoutes");

const app = express();
app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

// app.options("*", cors());

// DB Connectiona
mongoose.connect("mongodb://localhost:27017/eventDB")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

app.use("/api/events", eventRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));





