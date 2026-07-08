import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ModulePlaceholderProps = {
  title: string;
  description: string;
  phase: string;
};

export function ModulePlaceholder({ title, description, phase }: ModulePlaceholderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          โมดูลนี้จะพัฒนาใน <span className="font-medium text-foreground">{phase}</span>
        </p>
      </CardContent>
    </Card>
  );
}
