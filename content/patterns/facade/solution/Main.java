public class Main {

    public static void main(String[] args) {
        new Website().onBookClicked("Ana", "Dr. Silva", "10:00");
        System.out.println();
        new PhoneDesk().onCall("Bruno", "Dr. Silva", "11:00");
        System.out.println();
        new PhoneDesk().onCall("Chen", "Dr. Silva", "09:00");
    }
}
