public class Billing {

    public void openInvoice(int patientId, int amountInCents) {
        System.out.println("Billing: invoice for patient " + patientId + ", " + amountInCents + " cents");
    }
}
