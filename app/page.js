'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTracking } from '../hooks/useTracking';
import { useWhatsApp } from '../context/WhatsAppContext';
import { validatePhone, formatPhoneDisplay } from '../lib/phoneValidator';
import { PERFIS, MOTIVOS, MOTIVO_OUTROS, getPerfil } from '../lib/perfis';

const NOME_EMPRESA = 'XINA-ESPIRITO-SANTO';
const MAX_MOTIVO_OUTROS = 200;

const parseDigits = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
};

const formatMilhar = (value) => {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 12);
  return digits ? Number(digits).toLocaleString('pt-BR') : '';
};

const inputClass = (error) => `input ${error ? 'input-error' : ''}`;

function Field({ id, label, error, children }) {
  return (
    <div className="form-group">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && <span className="error-message">{error}</span>}
    </div>
  );
}

export default function Page() {
  const tracking = useTracking();
  const { buildLink } = useWhatsApp();

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [rejected, setRejected] = useState(false);

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [cidade, setCidade] = useState('');

  const [valorDesejado, setValorDesejado] = useState('');
  const [rendaMensal, setRendaMensal] = useState('');
  const [perfilValue, setPerfilValue] = useState('');
  const [motivoSelect, setMotivoSelect] = useState('');
  const [motivoOutros, setMotivoOutros] = useState('');

  const phoneDigits = useMemo(() => String(telefone || '').replace(/\D/g, ''), [telefone]);
  const phoneResult = useMemo(() => validatePhone(phoneDigits), [phoneDigits]);
  const phoneDisplay = useMemo(() => (phoneDigits ? formatPhoneDisplay(phoneDigits) : ''), [phoneDigits]);

  const emailValid = useMemo(() => {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }, [email]);

  const perfil = getPerfil(perfilValue);
  const valorNum = parseDigits(valorDesejado);
  const rendaNum = parseDigits(rendaMensal);
  const motivoFinal =
    motivoSelect === MOTIVO_OUTROS ? `${MOTIVO_OUTROS}: ${motivoOutros.trim()}` : motivoSelect;

  const step1Valid = Boolean(
    nome.trim().length > 1 && phoneResult.valid && emailValid && cidade.trim().length > 1
  );

  const step2Valid = Boolean(
    perfil &&
    valorNum > 0 &&
    rendaNum > 0 &&
    motivoSelect &&
    (motivoSelect !== MOTIVO_OUTROS || motivoOutros.trim().length > 0)
  );

  useEffect(() => {
    tracking.trackViewContent();
  }, [tracking]);

  const handleStep1Next = () => {
    const newErrors = {};
    if (!nome.trim()) newErrors.nome = 'Nome é obrigatório';
    if (!phoneResult.valid) newErrors.telefone = phoneResult.error || 'Telefone inválido';
    if (email && !emailValid) newErrors.email = 'Email inválido';
    if (!cidade.trim()) newErrors.cidade = 'Cidade é obrigatória';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setCurrentStep(2);
  };

  const handleStep2Back = () => {
    setErrors({});
    setCurrentStep(1);
  };

  const handleStep2Submit = () => {
    const newErrors = {};
    if (!perfil) newErrors.perfil = 'Selecione uma opção';
    if (valorNum <= 0) newErrors.valorDesejado = 'Informe o valor desejado';
    if (rendaNum <= 0) newErrors.rendaMensal = 'Informe sua renda mensal';
    if (!motivoSelect) newErrors.motivo = 'Selecione o motivo';
    if (motivoSelect === MOTIVO_OUTROS && !motivoOutros.trim()) {
      newErrors.motivoOutros = 'Descreva o motivo';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const contactBase = {
      nomeEmpresa: NOME_EMPRESA,
      nome: nome.trim(),
      cargo: perfil.label,
      tipoVinculo: perfil.vinculo,
      telefone: phoneDigits,
      email: email.trim() || undefined,
      cidade: cidade.trim(),
      rendaMensal: String(rendaNum),
      valorDesejado: String(valorNum),
      nomeEmpresa2: '',
      motivo: motivoFinal,
    };

    if (!perfil.whatsapp) {
      saveContactAsync(contactBase);
      setRejected(true);
      return;
    }

    const link = buildLink({
      nome: nome.trim(),
      cidade: cidade.trim(),
      telefone: phoneDisplay || phoneDigits,
      valorDesejado: valorNum,
      rendaMensal: rendaNum,
      perfil: perfil.label,
      motivo: motivoFinal,
    });

    window.open(link, '_blank', 'noopener,noreferrer');

    if (perfil.pixel) {
      tracking.trackContact({
        nome: nome.trim(),
        telefone: phoneDigits,
        email: email.trim() || undefined,
        cidade: cidade.trim(),
        valorDesejado: valorNum,
      });
    }

    saveContactAsync({ ...contactBase, whatsappLink: link });
  };

  const saveContactAsync = async (data) => {
    try {
      const response = await fetch('/api/save-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true,
      });

      if (!response.ok) {
        console.warn('Erro ao salvar contato:', response.status);
      }
    } catch (error) {
      console.warn('Erro ao conectar com servidor:', error);
    }
  };

  return (
    <main className="container">
      <div className="split">
        <section className="hero">
          <div className="badge">
            <i className="fa-solid fa-lock" style={{ color: 'var(--gold)' }}></i>
            Atendimento rápido e seguro
          </div>
          <h1 className="h1">
            Fale com um <em>especialista</em> agora no WhatsApp
          </h1>
          <p className="subtitle hero-md">
            Preencha seus dados e receba uma orientação personalizada, com atendimento humano e sigiloso.
          </p>
          <ul className="chips hero-md">
            <li className="chip">Atendimento humano</li>
            <li className="chip">Retorno rápido</li>
            <li className="chip">Sem compromisso</li>
          </ul>
          <ol className="pillars hero-md">
            <li className="pillar">
              <span className="pillar-n">01</span>
              <strong>Preencha</strong>
              <span>Conte rapidamente sobre você.</span>
            </li>
            <li className="pillar">
              <span className="pillar-n">02</span>
              <strong>Converse</strong>
              <span>Fale com um especialista no WhatsApp.</span>
            </li>
            <li className="pillar">
              <span className="pillar-n">03</span>
              <strong>Avance</strong>
              <span>Receba a orientação para o seu caso.</span>
            </li>
          </ol>
        </section>

        <section className="card">
          <div className="card-strip" aria-hidden="true"></div>
          <div className="card-kicker">
            <span className="pulse-dot" aria-hidden="true"></span>
            Atendimento humano via WhatsApp
          </div>
          <p className="card-eyebrow">Vamos conversar</p>
          <h2 className="card-title">Receba uma orientação personalizada</h2>

          {!rejected && (
            <div className="progress" aria-label={`Etapa ${currentStep} de 2`}>
              <span className={`progress-seg ${currentStep >= 1 ? 'on' : ''}`}></span>
              <span className={`progress-seg ${currentStep >= 2 ? 'on' : ''}`}></span>
            </div>
          )}

          <div className="form" role="form" aria-label="Formulário de contato">
            {currentStep === 1 && (
              <>
                <Field id="nome" label="Qual seu nome?" error={errors.nome}>
                  <input
                    id="nome"
                    className={inputClass(errors.nome)}
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome completo"
                    autoComplete="name"
                  />
                </Field>

                <div className="fields-row">
                  <Field id="telefone" label="Qual seu WhatsApp?" error={errors.telefone}>
                    <input
                      id="telefone"
                      className={inputClass(errors.telefone)}
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="DD + número (ex: 31987654321)"
                      autoComplete="tel"
                      inputMode="numeric"
                    />
                    {phoneResult.valid && phoneDisplay && (
                      <span className="trust-text">
                        <i className="fa-solid fa-circle-check"></i> {phoneDisplay}
                      </span>
                    )}
                  </Field>

                  <Field id="cidade" label="De qual cidade?" error={errors.cidade}>
                    <input
                      id="cidade"
                      className={inputClass(errors.cidade)}
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      placeholder="Ex: Belo Horizonte"
                      autoComplete="address-level2"
                    />
                  </Field>
                </div>

                <Field id="email" label="E-mail (opcional)" error={errors.email}>
                  <input
                    id="email"
                    className={inputClass(errors.email)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    type="email"
                  />
                </Field>

                <div className="cta">
                  <button
                    className="btn-whatsapp"
                    type="button"
                    onClick={handleStep1Next}
                    disabled={!step1Valid}
                  >
                    Próximo passo
                  </button>
                  <div className="trust">
                    <i className="fa-solid fa-lock"></i>
                    Seus dados são protegidos e usados apenas para contato e atendimento.
                  </div>
                </div>
              </>
            )}

            {currentStep === 2 && rejected && (
              <div className="reject-message">
                <i className="fa-solid fa-circle-info"></i>
                <p className="reject-title">
                  No momento, não estamos atendendo quem trabalha de carteira assinada (CLT).
                </p>
                <p className="subtitle">Assim que abrirmos vagas para o seu perfil, avisaremos por aqui.</p>
              </div>
            )}

            {currentStep === 2 && !rejected && (
              <>
                <div className="fields-row">
                  <Field id="valorDesejado" label="Qual valor você deseja?" error={errors.valorDesejado}>
                    <input
                      id="valorDesejado"
                      className={inputClass(errors.valorDesejado)}
                      value={valorDesejado}
                      onChange={(e) => setValorDesejado(formatMilhar(e.target.value))}
                      placeholder="Ex: 50.000"
                      inputMode="numeric"
                      aria-label="Valor desejado"
                    />
                  </Field>

                  <Field id="rendaMensal" label="Qual sua renda mensal?" error={errors.rendaMensal}>
                    <input
                      id="rendaMensal"
                      className={inputClass(errors.rendaMensal)}
                      value={rendaMensal}
                      onChange={(e) => setRendaMensal(formatMilhar(e.target.value))}
                      placeholder="Ex: 5.000"
                      inputMode="numeric"
                    />
                  </Field>
                </div>

                <fieldset className="form-group fieldset">
                  <legend className="label">Você é:</legend>
                  <div className="options">
                    {PERFIS.map((p) => (
                      <label
                        key={p.value}
                        className={`option ${perfilValue === p.value ? 'option-on' : ''}`}
                      >
                        <input
                          type="radio"
                          name="perfil"
                          value={p.value}
                          checked={perfilValue === p.value}
                          onChange={(e) => setPerfilValue(e.target.value)}
                        />
                        <span>{p.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.perfil && <span className="error-message">{errors.perfil}</span>}
                </fieldset>

                <Field id="motivo" label="Qual o motivo do valor?" error={errors.motivo}>
                  <select
                    id="motivo"
                    className={`input select ${errors.motivo ? 'input-error' : ''}`}
                    value={motivoSelect}
                    onChange={(e) => setMotivoSelect(e.target.value)}
                  >
                    <option value="" disabled>
                      Selecione uma opção
                    </option>
                    {MOTIVOS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </Field>

                {motivoSelect === MOTIVO_OUTROS && (
                  <Field id="motivoOutros" label="Descreva o motivo" error={errors.motivoOutros}>
                    <input
                      id="motivoOutros"
                      className={inputClass(errors.motivoOutros)}
                      value={motivoOutros}
                      onChange={(e) => setMotivoOutros(e.target.value.slice(0, MAX_MOTIVO_OUTROS))}
                      placeholder="Conte o motivo"
                      maxLength={MAX_MOTIVO_OUTROS}
                      autoComplete="off"
                    />
                    <span className="counter">
                      {motivoOutros.length}/{MAX_MOTIVO_OUTROS}
                    </span>
                  </Field>
                )}

                <div className="cta">
                  <div className="cta-row">
                    <button className="btn-secondary" type="button" onClick={handleStep2Back}>
                      ← Voltar
                    </button>
                    <button
                      className="btn-whatsapp"
                      type="button"
                      onClick={handleStep2Submit}
                      disabled={!step2Valid}
                    >
                      <i className="fa-brands fa-whatsapp"></i>
                      CHAMAR NO WHATSAPP
                    </button>
                  </div>
                  <div className="trust">
                    <i className="fa-solid fa-lock"></i>
                    Seus dados são protegidos e usados apenas para contato e atendimento.
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <footer className="footer">
        © {new Date().getFullYear()} Atendimento via WhatsApp. Todos os direitos reservados.
      </footer>
    </main>
  );
}
