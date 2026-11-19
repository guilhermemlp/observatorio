const WELCOME_KEY = 'amparo.welcome.v1';

/** A apresentação aparece uma vez por aparelho. Se o armazenamento falhar, não insiste. */
export function welcomeSeen(): boolean {
  try {
    return localStorage.getItem(WELCOME_KEY) === '1';
  } catch {
    return true;
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(WELCOME_KEY, '1');
  } catch {
    // Sem armazenamento: a tela aparece de novo, mas nada é perdido.
  }
}
