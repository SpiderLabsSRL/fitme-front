import { useState } from 'react';
import { useLogin } from '@/features/auth/auth.api.js';
import { useNombreDeTienda } from '@/features/catalog/store-name.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { TextField } from '@/shared/ui/Field.js';
import { ErrorNote } from '@/shared/ui/Feedback.js';

export function LoginPage() {
  const login = useLogin();
  const nombre = useNombreDeTienda();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="grid min-h-dvh place-items-center bg-butter px-5">
      <form
        className="w-full max-w-sm"
        onSubmit={(event) => {
          event.preventDefault();
          login.mutate({ email, password });
        }}
      >
        <p className="text-3xl font-extrabold tracking-tighter text-[color:var(--color-marca-legible,var(--color-pink-deep))]">
          {nombre}
        </p>
        <h1 className="mt-6 text-xl font-bold text-cocoa">Entrá al panel</h1>

        <div className="mt-8 space-y-6">
          <TextField
            label="Correo"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {login.isError ? (
          <div className="mt-5">
            <ErrorNote
              message={
                login.error instanceof ApiError
                  ? login.error.message
                  : 'No pudimos entrar. Probá de nuevo.'
              }
            />
          </div>
        ) : null}

        <Button type="submit" full className="mt-7" disabled={login.isPending}>
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </div>
  );
}
