import { Sparkles } from 'lucide-react';
import { AUTH_URL } from '@/services/api';
import { Button } from '@/components/ui/button';
import { ScoreRing } from '@/components/ScoreRing';

export function LoginPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Lado da marca */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground md:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Sparkles className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl font-bold">FinZen</span>
        </div>
        <div className="space-y-4">
          <h1 className="font-display text-4xl font-bold leading-tight">
            Suas financas, finalmente em paz.
          </h1>
          <p className="max-w-md text-lg text-primary-foreground/85">
            Registre um gasto em segundos, acompanhe metas e veja sua saude financeira
            crescer mes a mes.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/70">Simples para comecar. Poderoso para continuar.</p>
        <div className="pointer-events-none absolute -right-16 -top-16 opacity-20">
          <ScoreRing value={82} size={320} />
        </div>
      </div>

      {/* Lado do login */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8 text-center">
          <div className="space-y-2 md:hidden">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold">FinZen</h1>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold">Entrar</h2>
            <p className="text-muted-foreground">Use sua conta Google para comecar.</p>
          </div>
          <Button asChild size="lg" className="w-full">
            <a href={AUTH_URL}>
              <GoogleIcon />
              Continuar com Google
            </a>
          </Button>
          <p className="text-xs text-muted-foreground">
            Ao continuar, voce concorda em conectar sua conta. Seus dados ficam na sua planilha.
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24">
      <path fill="#FFC107" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C41.4 36.2 44 30.6 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}
