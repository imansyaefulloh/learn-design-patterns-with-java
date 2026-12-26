public class Main {

    public static void main(String[] args) {
        Invitation picnic = new Invitation.Builder("Summer picnic")
                .from(12)
                .to(16)
                .at("City park")
                .upTo(20)
                .build();
        System.out.println(picnic.text());

        try {
            Invitation quiz = new Invitation.Builder("Quiz night")
                    .from(20)
                    .to(10)
                    .build();
            System.out.println(quiz.text());
        } catch (IllegalStateException problem) {
            System.out.println("Not sent: " + problem.getMessage());
        }
    }
}
