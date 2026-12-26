import java.util.List;

public class Main {

    public static void main(String[] args) {
        Bill bill = new Bill(List.of(
                new Order("Kim", 2500),
                new Order("Raj", 4200),
                new Order("Elsa", 3300)));

        bill.print(new EqualSplit());
        bill.print(new SplitByOrder());
    }
}
