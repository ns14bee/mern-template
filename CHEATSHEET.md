# Interview Cheatsheet

Quick copy-paste patterns for extending this template live. Everything here reflects the
actual code in this repo — file paths are real, not illustrative.

## Commands

```bash
# per-folder (run from backend/ or frontend/)
npm run dev         # dev server (backend: tsx watch, frontend: vite)
npm run build        # backend: tsc / frontend: tsc -b && vite build
npm run typecheck     # tsc --noEmit (frontend: tsc -b --noEmit)
npm run lint          # eslint .

# whole stack
docker compose up --build     # mongo + backend + frontend, http://localhost:8081
docker compose down -v         # stop + wipe DB volume
docker run -d -p 27017:27017 mongo:7   # just the DB, for non-Docker dev
```

---

## Backend: adding a new resource (copy the Task pattern)

`Task` (`backend/src/models/Task.ts` → `validations/task.validation.ts` →
`controllers/task.controller.ts` → `routes/task.routes.ts`) is the full reference — copy
these four files for a new resource. Steps:

**1. Model** (`backend/src/models/<Thing>.ts`)

```ts
import { Schema, model, type Model } from 'mongoose';

export interface IThing {
  title: string;
  owner: Types.ObjectId; // if user-owned
  createdAt: Date;
  updatedAt: Date;
}

type ThingModel = Model<IThing>;

const thingSchema = new Schema<IThing, ThingModel>(
  {
    title: { type: String, required: true, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

export const Thing = model<IThing, ThingModel>('Thing', thingSchema);
```

⚠️ **Mongoose is promise-based now** — `pre('save', async function () {...})` takes **no**
`next` callback. Just `return`/`throw`; don't call `next()` (this repo is on Mongoose 9).

**2. Validation** (`backend/src/validations/<thing>.validation.ts`)

```ts
import { z } from 'zod';

export const createThingSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
});
export const updateThingSchema = createThingSchema.partial();
export type CreateThingInput = z.infer<typeof createThingSchema>;
```

**3. Controller** (`backend/src/controllers/<thing>.controller.ts`) — the ownership pattern:

```ts
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';
import { Thing } from '../models/Thing';

export const getThings = asyncHandler(async (req, res) => {
  const things = await Thing.find({ owner: req.user!.id }).sort({ createdAt: -1 });
  res.json({ things });
});

export const getThing = asyncHandler(async (req, res) => {
  // {_id, owner} in ONE query — a non-owner gets 404, not 403 (doesn't leak existence)
  const thing = await Thing.findOne({ _id: req.params.id, owner: req.user!.id });
  if (!thing) throw new AppError('Thing not found', 404);
  res.json({ thing });
});
```

**4. Routes** (`backend/src/routes/<thing>.routes.ts`)

```ts
import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createThingSchema } from '../validations/thing.validation';
import { createThing, getThings } from '../controllers/thing.controller';

const router = Router();
router.use(protect); // everything below requires auth
router.get('/', getThings);
router.post('/', validate(createThingSchema), createThing);
export default router;
```

**5. Mount it** — add one line to `backend/src/routes/index.ts`:
`router.use('/things', thingRoutes);`

### Error handling reference

- Throw `new AppError('message', statusCode)` anywhere inside an `asyncHandler`-wrapped
  function — it's caught and formatted by `backend/src/middleware/error.middleware.ts`.
- That handler already maps `ZodError` → 400 w/ field errors, Mongoose `CastError` → 400,
  duplicate key (11000) → 409, `JsonWebTokenError`/`TokenExpiredError` → 401.
- Never write `try/catch` in a controller — wrap the handler in `asyncHandler` instead
  (`backend/src/utils/asyncHandler.ts`) and just `throw`.

### Auth reference

- `protect` middleware (`backend/src/middleware/auth.middleware.ts`) puts the user doc on
  `req.user` (typed via `backend/src/types/express.d.ts`).
- `req.user!.id` inside any protected route.
- Sign a token: `signToken(userId)` from `backend/src/utils/jwt.ts`.

---

## Frontend: adding a new page (lazy-loaded, copy this exactly)

All routing lives in `frontend/src/routes/AppRoutes.tsx`. To add a page:

```ts
// 1. Add the lazy import (named exports need the .then() adapter):
const Reports = lazy(() => import('../pages/Reports').then((m) => ({ default: m.Reports })));

// 2. Add a <Route>, inside the ProtectedRoute+AppLayout group if it needs auth:
<Route element={<ProtectedRoute />}>
  <Route element={<AppLayout />}>
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="reports" element={<Reports />} />   {/* new */}
  </Route>
</Route>
```

No other changes needed — the single `<Suspense>` wrapping `<Routes>` already covers it.

### Adding a nav link

Add a `<NavLink>` in `frontend/src/components/layout/Sidebar.tsx` (authenticated pages) —
it already has the active/inactive class pattern to copy.

### Frontend: new API resource (copy the Tasks pattern)

Reference: `frontend/src/types/task.ts`, `validations/task.schema.ts`,
`hooks/use{Tasks,CreateTask,UpdateTask,DeleteTask}.ts`.

```ts
// hooks/useThings.ts — query
export function useThings() {
  return useQuery({
    queryKey: ['things'],
    queryFn: async () => (await api.get<{ things: Thing[] }>('/things')).data.things,
  });
}

// hooks/useCreateThing.ts — mutation + cache invalidation
export function useCreateThing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: ThingFormValues) =>
      (await api.post<{ thing: Thing }>('/things', values)).data.thing,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['things'] }),
  });
}
```

`api` is the shared Axios instance (`frontend/src/api/axios.ts`) — already attaches the JWT
and handles 401 globally, just import and use it.

### Frontend: forms (react-hook-form + zod)

```tsx
const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
} = useForm<FormValues>({ resolver: zodResolver(formSchema) });

<form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate>
  <input {...register('title')} />
  {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
</form>;
```

Full examples: `frontend/src/pages/Login.tsx` (simple), `frontend/src/components/tasks/TaskForm.tsx`
(select fields + create/edit dual-mode + `reset()` after submit).

### Frontend: protecting a page / reading the current user

```tsx
import { useAuth } from '../hooks/useAuth';
const { user, logout, isLoading } = useAuth(); // user is null if logged out
```

Wrap protected routes in `<ProtectedRoute />` (already done for dashboard/tasks) — don't
re-check auth manually inside a page.

---

## Gotchas already solved in this codebase (don't rediscover them)

- **Express 5, not 4.** `req.query` is read-only now — never `req.query = x`, mutate in
  place instead (see `validate.middleware.ts`'s `Object.assign(req[source], result.data)`).
- **Zod v4.** `.flatten().fieldErrors` still works for validation error shaping — no need
  for the newer `z.treeifyError`/`z.prettifyError` unless you want a different shape.
- **`useEffect` + `setState`:** don't call `setState` synchronously in an effect body —
  `eslint-plugin-react-hooks`'s `set-state-in-effect` rule flags it. Wrap in an async
  helper function and call that instead (see `AuthProvider.tsx`'s `hydrateFromToken`).
- **Context + Fast Refresh:** never export a non-component (like a Context object) from the
  same file as a component — split into `AuthContext.ts` (context + types) and
  `AuthProvider.tsx` (the component), like this repo does.
- **Distinguish "logged out" from "can't verify session".** A 401 from `/auth/me` means an
  invalid/expired token — clear it. Any other error (network, 5xx) means the API is just
  unreachable — don't log the user out for that (see `AuthProvider.tsx`'s `authError` state).
- **React Router catch-all (`path="*"`) ordering doesn't matter** — it ranks routes by
  specificity across the whole tree, not declaration order, so a `*` route declared before
  `/dashboard` won't swallow it.

## Where does X go? (quick file map)

| I want to...                  | File                                               |
| ----------------------------- | -------------------------------------------------- |
| Add an env var                | `backend/src/config/env.ts` + both `.env.example`s |
| Add global Express middleware | `backend/src/app.ts`                               |
| Add a protected page          | `frontend/src/routes/AppRoutes.tsx` + `pages/`     |
| Add a nav link                | `frontend/src/components/layout/Sidebar.tsx`       |
| Change what's in the JWT      | `backend/src/utils/jwt.ts`                         |
| Add a shared UI component     | `frontend/src/components/`                         |
