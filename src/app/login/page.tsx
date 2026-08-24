import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const callbackUrlRaw = params?.callbackUrl;
  const callbackUrl = Array.isArray(callbackUrlRaw)
    ? callbackUrlRaw[0]
    : callbackUrlRaw ?? "/";

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-brand-900 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-brand-200 text-xs font-semibold tracking-widest uppercase mb-1">
            Blue Park Foz
          </p>
          <h1 className="text-white text-2xl font-bold leading-tight">
            Checklist Operacional
            <br />
            Guarda-Vidas
          </h1>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <LoginForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  );
}
