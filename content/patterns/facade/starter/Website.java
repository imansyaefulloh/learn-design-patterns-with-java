public class Website {

    private final DoctorCalendar calendar = new DoctorCalendar();
    private final PatientRecords records = new PatientRecords();
    private final Billing billing = new Billing();
    private final Reminders reminders = new Reminders();

    public void onBookClicked(String patient, String doctor, String time) {
        if (!calendar.isFree(doctor, time)) {
            System.out.println("Website: sorry, " + time + " is taken");
            return;
        }
        int patientId = records.findOrCreate(patient);
        calendar.reserve(doctor, time);
        billing.openInvoice(patientId, 5000);
        reminders.schedule(patientId, time);
        System.out.println("Website: see you at " + time);
    }
}
