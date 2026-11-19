/**
 * Passa uma nota inicial entre telas (ex.: mensagem do dia → registro) sem
 * colocar o texto na URL nem no armazenamento.
 */
let pendingNote: string | null = null;
let lastRead: string | null = null;
let lastReadAt = 0;
const READ_WINDOW_MS = 3_000;

export function setNotePrefill(note: string): void {
  pendingNote = note;
  lastRead = null;
}

/**
 * Lê a nota pendente e a consome. A leitura se repete por alguns segundos
 * porque o React em modo estrito executa inicializadores duas vezes.
 */
export function takeNotePrefill(): string | null {
  if (pendingNote !== null) {
    lastRead = pendingNote;
    lastReadAt = Date.now();
    pendingNote = null;
    return lastRead;
  }
  if (lastRead !== null && Date.now() - lastReadAt < READ_WINDOW_MS) return lastRead;
  return null;
}
