public class DoctorCalendar {

    public boolean isFree(String doctor, String time) {
        return !time.equals("09:00");
    }

    public void reserve(String doctor, String time) {
        System.out.println("Calendar: " + doctor + " reserved at " + time);
    }
}
