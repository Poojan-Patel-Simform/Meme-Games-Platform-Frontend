import { Button } from '@/components/ui/button';

type ErrorViewProps = {
  reference?: string;
  onRetry: () => void;
};

export function ErrorView({ reference, onRetry }: ErrorViewProps) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
    >
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground">
        Please try again.{reference ? ` Reference: ${reference}` : ''}
      </p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
