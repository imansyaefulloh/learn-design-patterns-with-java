public class Main {

    public static void main(String[] args) {
        ParcelLocker locker = new ParcelLocker();

        locker.open("1111");
        locker.store("4711");
        locker.store("9999");
        locker.open("1234");
        locker.open("4711");

        locker.store("2580");
        locker.open("0000");
        locker.open("0001");
        locker.open("0002");
        locker.open("2580");
    }
}
