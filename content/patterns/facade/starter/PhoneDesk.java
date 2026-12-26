public class PhoneDesk {

    private final DoctorCalendar calendar = new DoctorCalendar();
    private final PatientRecords records = new PatientRecords();
    private final Billing billing = new Billing();

    public void onCall(String patient, String doctor, String time) {
        if (!calendar.isFree(doctor, time)) {
            System.out.println("Phone desk: sorry, " + time + " is taken");
            return;
        }
        int patientId = records.findOrCreate(patient);
        calendar.reserve(doctor, time);
        billing.openInvoice(patientId, 5000);
        System.out.println("Phone desk: see you at " + time);
    }
}
