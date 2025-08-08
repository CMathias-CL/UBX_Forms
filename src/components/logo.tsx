import Link from 'next/link';
import { FileText } from 'lucide-react';

const Logo = () => {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="FormFlow Home">
      <FileText className="h-6 w-6 text-primary" />
      <span className="text-xl font-headline font-bold text-foreground">
        FormFlow
      </span>
    </Link>
  );
};

export default Logo;
