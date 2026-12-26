public class Main {

    public static void main(String[] args) {
        Invitation picnic = new Invitation();
        picnic.setTitle("Summer picnic");
        picnic.setStartHour(12);
        picnic.setEndHour(16);
        picnic.setPlace("City park");
        picnic.setGuestLimit(20);
        System.out.println(picnic.text());

        Invitation quiz = new Invitation();
        quiz.setTitle("Quiz night");
        quiz.setStartHour(20);
        quiz.setEndHour(10);
        System.out.println(quiz.text());
    }
}
