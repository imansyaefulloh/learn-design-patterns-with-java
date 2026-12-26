public class Main {

    public static void main(String[] args) {
        print(new Parcel(1000, false, false, false));
        print(new Parcel(1000, false, true, false));
        print(new Parcel(1000, true, true, true));
    }

    private static void print(Parcel parcel) {
        System.out.println(parcel.description() + ": " + parcel.priceInCents() + " cents");
    }
}
