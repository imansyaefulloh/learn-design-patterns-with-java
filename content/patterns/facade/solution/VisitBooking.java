/** The one way to book a visit. Hides four systems and the order they are used in. */
public class VisitBooking {

    private static final int VISIT_PRICE_IN_CENTS = 5000;

    private final DoctorCalendar calendar = new DoctorCalendar();
    private final PatientRecords records = new PatientRecords();
    private final Billing billing = new Billing();
    private final Reminders reminders = new Reminders();

    /** Returns false if the time is already taken. */
    public boolean book(String patient, String doctor, String time) {
        if (!calendar.isFree(doctor, time)) {
            return false;
        }
        int patientId = records.findOrCreate(patient);
        calendar.reserve(doctor, time);
        billing.openInvoice(patientId, VISIT_PRICE_IN_CENTS);
        reminders.schedule(patientId, time);
        return true;
    }
}
