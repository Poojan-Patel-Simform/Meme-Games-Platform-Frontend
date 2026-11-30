import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Meme &amp; Game Platform</CardTitle>
          <CardDescription>
            Setup complete. Start building features in src/features.
          </CardDescription>
        </CardHeader>
      </Card>
    </main>
  );
}
