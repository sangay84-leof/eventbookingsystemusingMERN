const express = require("express");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

const router = express.Router();

// Create event
router.post("/", async (req, res) => {
    const event = new Event(req.body);
    await event.save();
    res.json({ message: "Event Created", event });
});

// Get all events
router.get("/", async (req, res) => {
    const events = await Event.find();
    res.json(events);
});

// Get single event
router.get("/:id", async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
});

// Update event
router.put("/:id", async (req, res) => {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event Updated", event });
});

// Delete event
router.delete("/:id", async (req, res) => {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event Deleted" });
});

// Get all bookings
router.get("/bookings", async (req, res) => {
    const bookings = await Booking.find().populate("eventId");
    res.json(bookings);
});

// Create booking
router.post("/bookings", async (req, res) => {
    const { eventId, seatsBooked, userName } = req.body;
    const event = await Event.findById(eventId);

    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.booked + seatsBooked > event.seats)
        return res.status(400).json({ message: "Not enough seats available" });

    const booking = new Booking({ eventId, seatsBooked, userName });
    await booking.save();

    event.booked += seatsBooked;
    await event.save();

    res.json({ message: "Booking Created", booking });
});

// Update booking
router.put("/bookings/:id", async (req, res) => {
    const { seatsBooked } = req.body;
    const booking = await Booking.findById(req.params.id).populate("eventId");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const event = booking.eventId;
    const seatDifference = seatsBooked - booking.seatsBooked;

    if (event.booked + seatDifference > event.seats)
        return res.status(400).json({ message: "Not enough seats available" });

    booking.seatsBooked = seatsBooked;
    await booking.save();

    event.booked += seatDifference;
    await event.save();

    res.json({ message: "Booking Updated", booking });
});

// Delete booking
router.delete("/bookings/:id", async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate("eventId");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const event = booking.eventId;
    event.booked -= booking.seatsBooked;
    await event.save();

    await Booking.findByIdAndDelete(req.params.id);

    res.json({ message: "Booking Deleted" });
});

// Book event (legacy, for single seat booking)
router.post("/book/:id", async (req, res) => {
    const event = await Event.findById(req.params.id);

    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.booked >= event.seats)
        return res.status(400).json({ message: "No seats left" });

    event.booked += 1;
    await event.save();

    res.json({ message: "Booking Successful", event });
});

module.exports = router;
