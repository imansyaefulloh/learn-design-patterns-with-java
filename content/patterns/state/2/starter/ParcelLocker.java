public class ParcelLocker {

    private boolean full = false;
    private boolean blocked = false;
    private String code = "";
    private int wrongAttempts = 0;

    public void store(String newCode) {
        if (blocked) {
            System.out.println("Store: the locker is blocked");
        } else if (full) {
            System.out.println("Store: there is a parcel inside already");
        } else {
            full = true;
            code = newCode;
            wrongAttempts = 0;
            System.out.println("Store: parcel stored");
        }
    }

    public void open(String typed) {
        if (blocked) {
            System.out.println("Open: the locker is blocked");
        } else if (!full) {
            System.out.println("Open: the locker is empty");
        } else if (typed.equals(code)) {
            full = false;
            System.out.println("Open: here is your parcel");
        } else {
            wrongAttempts++;
            System.out.println("Open: wrong code");
            if (wrongAttempts == 3) {
                blocked = true;
                System.out.println("Open: too many attempts, please call support");
            }
        }
    }
}
