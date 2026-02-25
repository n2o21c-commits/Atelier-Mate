import { Sun, Moon, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/context/AppContext';

export function Header() {
  const { theme, toggleTheme, history, setHistoryOpen } = useAppContext();

  return (
    <header className="sticky top-0 z-50 bg-background/95 border-b border-border shadow-sm">
      <div className="max-w-xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex flex-col leading-tight group cursor-default">
          <span className="text-lg font-extrabold tracking-tight text-foreground group-hover:text-primary transition-colors">
            아뜰리에 메이트
          </span>
          <span className="text-[10px] text-muted-foreground tracking-[0.2em] uppercase font-bold">
            Atelier Mate
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground hover:text-foreground hover:bg-accent rounded-2xl w-10 h-10 transition-all duration-300"
            onClick={() => setHistoryOpen(true)}
            aria-label="계산 기록 열기"
          >
            <History className="h-5 w-5" />
            {history.length > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-0.5 -right-0.5 h-4.5 min-w-[1.125rem] px-1 flex items-center justify-center text-[10px] bg-primary text-primary-foreground border-2 border-background shadow-lg scale-90"
              >
                {history.length > 9 ? '9+' : history.length}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground hover:bg-accent rounded-2xl w-10 h-10 transition-all duration-300"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
          >
            {theme === 'light' ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
