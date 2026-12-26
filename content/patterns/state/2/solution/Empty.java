public class Empty implements LockerState {

    @Override
    public LockerState store(String code) {
        System.out.println("Store: parcel stored");
        return new Full(code, 0);
    }

    @Override
    public LockerState open(String code) {
        System.out.println("Open: the locker is empty");
        return this;
    }
}
