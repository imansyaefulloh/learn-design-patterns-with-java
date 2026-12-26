public class PhoneDesk {

    private final VisitBooking booking = new VisitBooking();

    public void onCall(String patient, String doctor, String time) {
        boolean booked = booking.book(patient, doctor, time);
        System.out.println("Phone desk: " + (booked ? "see you at " + time : "sorry, " + time + " is taken"));
    }
}
