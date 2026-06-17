
import { useAuth } from '@/context/auth-context';

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 h-[60px] z-50 w-full backdrop-blur bg-background/95 border-b border-border">
      <div className="h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <p className="font-semibold text-foreground text-2xl">
            <span>Arena-24</span>
          </p>
        </div>
        <div className="font-semibold text-foreground text-2xl">
          {user?.name ? `Bună, ${user.name}` : 'Bună'}
        </div>
      </div>
    </header>
  );
}
