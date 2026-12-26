import java.util.List;

public class Main {

    public static void main(String[] args) {
        Formula first = new Sum(new Num(2), new Product(new Num(3), new Num(4)));
        Formula second = new Product(new Sum(new Num(2), new Num(3)), new Num(4));

        for (Formula formula : List.of(first, second)) {
            System.out.println(formula.accept(new Print()) + " = " + formula.accept(new Calculate()));
            System.out.println("  operations: " + formula.accept(new CountOperations()));
        }
    }
}
