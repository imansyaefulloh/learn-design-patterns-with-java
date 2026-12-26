public class BakeryReport extends DailyReport {

    @Override
    protected String shopName() {
        return "Bakery";
    }

    @Override
    protected void printTasks(int totalInCents) {
        System.out.println("Give unsold bread to the food bank");
    }
}
