import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import type { AppRouter } from '@starter/backend/contract'
import { createTRPCClient, httpBatchLink } from '@trpc/client'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TRPCProvider, useTRPC } from '@/lib/trpc'
import { m } from '@/paraglide/messages'
import { getLocale, setLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: m.title() }, { name: 'description', content: m.description() }] }),
  component: NotesPage,
})

function NotesPage() {
  const locale = getLocale()

  return (
    <main className="mx-auto max-w-2xl px-6 py-10 sm:py-18">
      <header className="mb-9">
        <div className="mb-8 flex justify-end gap-1" role="group" aria-label={m.language()}>
          <Button type="button" lang="ru" aria-pressed={locale === 'ru'}
            variant={locale === 'ru' ? 'secondary' : 'ghost'} onClick={() => void setLocale('ru')}>
            Русский
          </Button>
          <Button type="button" lang="en" aria-pressed={locale === 'en'}
            variant={locale === 'en' ? 'secondary' : 'ghost'} onClick={() => void setLocale('en')}>
            English
          </Button>
        </div>
        <h1 className="text-5xl font-semibold tracking-tight">{m.title()}</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">{m.description()}</p>
      </header>
      <ClientOnly fallback={<p role="status">{m.loading()}</p>}>
        <NotesWorkspace />
      </ClientOnly>
    </main>
  )
}

function NotesWorkspace() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: false } },
  }))
  const [trpcClient] = useState(() => createTRPCClient<AppRouter>({
    links: [httpBatchLink({ url: '/api/trpc' })],
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <Notes />
      </TRPCProvider>
    </QueryClientProvider>
  )
}

function Notes() {
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [invalid, setInvalid] = useState(false)
  const list = useQuery(trpc.notes.list.queryOptions())
  const create = useMutation(trpc.notes.create.mutationOptions({
    onSuccess: async () => {
      setTitle('')
      await queryClient.invalidateQueries({ queryKey: trpc.notes.list.queryKey() })
    },
  }))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (create.isPending) return

    const text = title.trim()
    if (!text) {
      setInvalid(true)
      event.currentTarget.querySelector('input')?.focus()
      return
    }

    create.mutate({ title: text })
  }

  return (
    <>
      <form method="post" onSubmit={submit} className="rounded-2xl border bg-card p-5 sm:p-7">
        <label htmlFor="note-title" className="mb-2 block font-medium">{m.noteLabel()}</label>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <Input
            id="note-title"
            name="title"
            maxLength={120}
            required
            readOnly={create.isPending}
            className="h-12"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'note-help note-error' : 'note-help'}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              setInvalid(false)
              if (create.isError || create.isSuccess) create.reset()
            }}
            onInvalid={() => setInvalid(true)}
          />
          <Button type="submit" className="h-12" disabled={create.isPending}>
            {create.isPending ? m.saving() : m.addNote()}
          </Button>
        </div>
        <p id="note-help" className="mt-2 text-sm text-muted-foreground">{m.noteHelp()}</p>
        <div role="alert" className="text-sm text-destructive">
          {invalid && <p id="note-error" className="mt-2">{m.invalidNote()}</p>}
          {create.isError && <p className="mt-2">{m.saveError()}</p>}
        </div>
        <div role="status" className="text-sm">
          {create.isSuccess && <p className="mt-2">{m.saved()}</p>}
        </div>
      </form>

      <section aria-labelledby="recent-notes" className="mt-9">
        <h2 id="recent-notes" className="mb-4 text-xl font-semibold">{m.recent()}</h2>
        {list.isPending && <p role="status">{m.loading()}</p>}
        {list.isError && (
          <div className="flex flex-wrap items-center gap-3">
            <p role="alert">{m.loadError()}</p>
            <Button type="button" variant="outline" onClick={() => void list.refetch()}>
              {m.retry()}
            </Button>
          </div>
        )}
        {list.data?.length === 0 && <p className="text-muted-foreground">{m.empty()}</p>}
        {!!list.data?.length && (
          <ul className="divide-y divide-border rounded-2xl border bg-card">
            {list.data.map((note) => <li className="px-5 py-4 wrap-break-word" key={note.id}>{note.title}</li>)}
          </ul>
        )}
      </section>
    </>
  )
}
