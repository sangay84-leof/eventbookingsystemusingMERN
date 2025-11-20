const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: String, required: true },
    location: { type: String, required: true },
    seats: { type: Number, required: true },
    booked: { type: Number, default: 0 }
});

module.exports = mongoose.model("Event", eventSchema);
