import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";

export default function MemberHomePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bun venit</CardTitle>
        <CardDescription>
          Ești autentificat ca membru al clubului. Conținutul va apărea aici pe măsură ce
          îl adăugăm.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Momentan nu există alte secțiuni — revino curând.
      </CardContent>
    </Card>
  );
}
