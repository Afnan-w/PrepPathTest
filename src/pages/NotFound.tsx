import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-lg p-10 text-center">
      <p className="text-5xl font-black text-brand-600">404</p>
      <h1 className="mt-3 text-xl font-bold">This path does not exist</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The page may have moved, or the link may be incomplete.
      </p>
      <Link to="/" className="mt-5 inline-block">
        <Button>Back to home</Button>
      </Link>
    </Card>
  );
}
