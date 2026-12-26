public class Main {

    public static void main(String[] args) {
        Team web = new Team("Web");
        web.add(new Person("Ida", 40));

        Team engineering = new Team("Engineering");
        engineering.add(new Person("Omar", 40));
        engineering.add(web);

        Team company = new Team("Company");
        company.add(new Person("Grace", 40));
        company.add(new Person("Tim", 28));
        company.add(engineering);

        for (Team team : new Team[] {web, engineering, company}) {
            System.out.println(team.name() + ": " + team.headcount() + " people, " + team.hours() + " hours");
        }
    }
}
