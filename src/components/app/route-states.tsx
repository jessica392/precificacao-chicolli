import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-primary">Não foi possível carregar</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Confira sua internet e tente de novo. Seus dados continuam guardados.
      </p>
      <Button
        className="mt-6 h-11"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar de novo
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-primary">Página não encontrada</h1>
      <p className="mt-2 text-sm text-muted-foreground">Esse endereço não existe no app.</p>
      <Button asChild className="mt-6 h-11">
        <Link to="/inicio">Voltar ao início</Link>
      </Button>
    </div>
  );
}
