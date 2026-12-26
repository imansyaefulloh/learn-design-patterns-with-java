/** Only a full locker has a code and counts wrong attempts. */
public record Full(String code, int wrongAttempts) implements LockerState {

    @Override
    public LockerState store(String newCode) {
        System.out.println("Store: there is a parcel inside already");
        return this;
    }

    @Override
    public LockerState open(String typed) {
        if (typed.equals(code)) {
            System.out.println("Open: here is your parcel");
            return new Empty();
        }
        System.out.println("Open: wrong code");
        if (wrongAttempts + 1 == 3) {
            System.out.println("Open: too many attempts, please call support");
            return new Blocked();
        }
        return new Full(code, wrongAttempts + 1);
    }
}
