public class Website {

    private final VisitBooking booking = new VisitBooking();

    public void onBookClicked(String patient, String doctor, String time) {
        boolean booked = booking.book(patient, doctor, time);
        System.out.println("Website: " + (booked ? "see you at " + time : "sorry, " + time + " is taken"));
    }
}
