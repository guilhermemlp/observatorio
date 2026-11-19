import { useState } from 'react';
import { markWelcomeSeen, welcomeSeen } from '../lib/prefs';
import { Button, Card, Eyebrow, Title } from '../components/ui';

/** Três linhas para quem abre o Amparo pela primeira vez e não conhece nada. */
export function WelcomeCard() {
  const [visible, setVisible] = useState(() => !welcomeSeen());

  if (!visible) return null;

  return (
    <Card className="border-sage-200 bg-sage-50">
      <Eyebrow>Primeira vez aqui</Eyebrow>
      <Title>Um diário de trinta segundos</Title>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
        <li>
          Toque em um rosto para registrar como você está. Energia, sono e impulso são opcionais —
          um campo já basta.
        </li>
        <li>
          Tudo fica <strong className="font-medium">neste aparelho</strong>. Sem conta, sem envio,
          sem julgamento. Você pode exportar uma cópia quando quiser.
        </li>
        <li>
          Não existe sequência a manter. Dias sem registro ficam em branco, não viram falta.
        </li>
      </ul>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-300">
        Se você também quiser as leituras diárias de recuperação, elas ficam na aba Mensagem.
      </p>
      <div className="mt-4">
        <Button
          onClick={() => {
            markWelcomeSeen();
            setVisible(false);
          }}
        >
          Entendi
        </Button>
      </div>
    </Card>
  );
}
