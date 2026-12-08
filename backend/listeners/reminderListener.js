const appointmentEvents = require("../events/appointmentEvents");

let isRegistered = false;

const registerReminderListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on("appointment-booked", (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload;
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | Appointment ${appointmentNo} with ${doctorName} on ${new Date(date).toISOString().slice(0, 10)} at ${timeSlot}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done  | ${doneTime} | SMS reminder dispatched for ${appointmentNo} (${doctorName}, ${timeSlot})`
          );
        } catch (innerErr) {
          console.error(`[REMINDER] error in timer: ${innerErr.message}`);
        }
      }, 2000);
    } catch (err) {
      console.error(`[REMINDER] listener error: ${err.message}`);
    }
  });
};

module.exports = registerReminderListener;
