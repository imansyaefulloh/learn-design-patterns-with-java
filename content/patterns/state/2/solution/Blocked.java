public class Blocked implements LockerState {

    @Override
    public LockerState store(String code) {
        System.out.println("Store: the locker is blocked");
        return this;
    }

    @Override
    public LockerState open(String code) {
        System.out.println("Open: the locker is blocked");
        return this;
    }
}
