import { Sun, Moon, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/context/AppContext';

export function Header() {
  const { theme, toggleTheme, history, setHistoryOpen } = useAppContext();

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex flex-col leading-tight">
          <span className="text-base font-bold tracking-tight text-foreground">
            아뜰리에 메이트
          </span>
          <span className="text-[10px] text-muted-foreground tracking-wide">
            Atelier Mate
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setHistoryOpen(true)}
            aria-label="계산 기록 열기"
          >
            <History className="h-4 w-4" />
            {history.length > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
              >
                {history.length > 9 ? '9+' : history.length}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
