public class Main {

    public static void main(String[] args) {
        print(new PlainParcel(1000));
        print(new Tracking(new PlainParcel(1000)));
        print(new Insurance(new Tracking(new GiftWrap(new PlainParcel(1000)))));
    }

    private static void print(Parcel parcel) {
        System.out.println(parcel.description() + ": " + parcel.priceInCents() + " cents");
    }
}
