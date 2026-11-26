
import { useState } from 'react';
import logo from '../assets/logo.png';
import fondoCamion from '../assets/123456.webp';

import {
  PackageCheck,
  Package,
  Truck,
  House,
  Store,
  ShoppingBag,
  Check,
  Search,
  SearchX,
  AlertTriangle,
  ExternalLink,
  UserRound,
  MapPin,
  ArrowRight,
  ShieldCheck,
  LockKeyhole,
  PackageSearch,
  MapPinned,
  Sparkles,
  XCircle,
  Copy,
  ClipboardCheck,
  BadgeInfo,
  RefreshCw,
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN
// ==========================================

const FONT_TITLE = "'Outfit', 'Arial Narrow', sans-serif";
const FONT_BODY = "'DM Sans', 'Arial Narrow', sans-serif";

const API_BASE = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/$/, '');

const TRANSPORT_URLS = {
  PDQ: 'https://www.pdq.cl/',
};

// ==========================================
// UTILIDADES
// ==========================================

function formatAddress(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  return raw
    .toLocaleLowerCase('es-CL')
    .replace(
      /(^|[\s,/-])(\p{L})/gu,
      (_, separator, letter) =>
        separator + letter.toLocaleUpperCase('es-CL')
    )
    .replace(
      /(\S)\s(De|Del)\s/gu,
      (_, previous, word) =>
        `${previous} ${word.toLowerCase()} `
    );
}

function safeTransportUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(String(value));
    return ['https:', 'http:'].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatCheckedAt(value) {
  if (!value) return null;

  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;

  return date.toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Santiago',
  });
}

// ==========================================
// ETAPAS
// ==========================================

const NORMAL_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'En camino', icon: Truck },
  { title: 'Entregado', icon: House },
];

const EXTERNAL_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'Con transporte', icon: Truck },
];

const PICKUP_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'Listo para retiro', icon: Store },
  { title: 'Retirado', icon: ShoppingBag },
];

const ETAPA_COLORES = [
  {
    icono: '#F4C65A',
    brillo: 'rgba(244,198,90,0.27)',
  },
  {
    icono: '#EAA15B',
    brillo: 'rgba(234,161,91,0.27)',
  },
  {
    icono: '#FFD34E',
    brillo: 'rgba(255,211,78,0.28)',
  },
  {
    icono: '#F6DCA1',
    brillo: 'rgba(246,220,161,0.27)',
  },
];

// ==========================================
// ESTADOS
// ==========================================

const STATUS_VIEW = {
  CREADO: {
    label: 'Recibido',
    title: '¡Recibimos tu pedido!',
    detail: 'Tu compra ya está registrada en nuestro sistema.',
    step: 1,
  },
  PREPARACION: {
    label: 'En preparación',
    title: '¡Estamos preparando tu pedido!',
    detail:
      'Nuestro equipo está trabajando para dejarlo listo para su despacho.',
    step: 2,
  },
  DESPACHADO: {
    label: 'En camino',
    title: '¡Tu pedido ya está en manos del transporte!',
    detail:
      'El pedido fue entregado al transportista para llevarlo a destino.',
    step: 3,
  },
  RENDIDO: {
    label: 'Entregado',
    title: '¡Tu pedido llegó a destino!',
    detail:
      'La entrega se ha completado. ¡Gracias por confiar en nosotros!',
    step: 4,
  },
  CERRADO: {
    label: 'Cancelado',
    title: 'Tu pedido fue cancelado',
    detail:
      'Si necesitas información o ayuda, comunícate con nuestro equipo.',
    step: 0,
  },
};

const PICKUP_STATUS = {
  CREADO: {
    label: 'Recibido',
    title: '¡Recibimos tu pedido!',
    detail: 'Tu compra está registrada para retiro por cliente.',
    step: 1,
  },
  PREPARACION: {
    label: 'En preparación',
    title: '¡Estamos preparando tu pedido!',
    detail:
      'Nuestro equipo está preparando tu compra para su retiro.',
    step: 2,
  },
  DESPACHADO: {
    label: 'En etapa de retiro',
    title: '¡Tu pedido avanzó a la etapa de retiro!',
    detail:
      'Confirma con el punto de retiro su disponibilidad antes de acudir.',
    step: 3,
  },
  RENDIDO: {
    label: 'Retirado',
    title: '¡Retiro registrado!',
    detail:
      'El retiro figura como finalizado en nuestro sistema. ¡Gracias por confiar en nosotros!',
    step: 4,
  },
  CERRADO: STATUS_VIEW.CERRADO,
};

// ==========================================
// MENSAJES DE ERROR
// ==========================================

function FeedbackState({
  type,
  title,
  message,
  onRetry,
}) {
  const isNotFound = type === 'not_found';

  return (
    <div className="flex h-full min-h-[360px] items-center justify-center p-4 sm:p-5">
      <div className="w-full max-w-[500px] rounded-[22px] border border-[#CFA044]/30 bg-[#0B0907]/88 p-5 text-center shadow-[0_20px_40px_rgba(0,0,0,0.35)] sm:p-6">
        <div
          className={`mx-auto flex h-[74px] w-[74px] items-center justify-center rounded-[22px] border ${
            isNotFound
              ? 'border-[#CFA044]/35 bg-[#2B210F]/75'
              : 'border-red-400/30 bg-red-950/35'
          }`}
        >
          {isNotFound ? (
            <SearchX size={34} className="text-[#FFD15A]" />
          ) : (
            <AlertTriangle size={34} className="text-red-400" />
          )}
        </div>

        <p
          className={`mt-4 text-[11px] font-bold uppercase tracking-[0.18em] ${
            isNotFound ? 'text-[#FFD15A]' : 'text-red-300'
          }`}
        >
          {isNotFound
            ? 'Seguimiento no disponible'
            : 'No disponible por ahora'}
        </p>

        <h3 className="mt-2 text-[24px] font-black leading-tight text-white">
          {title}
        </h3>

        <p className="mx-auto mt-3 max-w-[390px] text-sm leading-relaxed text-white/68 sm:text-[15px]">
          {message}
        </p>

        <div
          className={`mt-5 rounded-xl border px-4 py-3 text-left ${
            isNotFound
              ? 'border-[#CFA044]/18 bg-[#241A0B]/68'
              : 'border-red-400/18 bg-red-950/20'
          }`}
        >
          <div className="flex items-start gap-3">
            <BadgeInfo
              size={18}
              className={`mt-0.5 shrink-0 ${
                isNotFound ? 'text-[#FFD15A]' : 'text-red-300'
              }`}
            />

            <div>
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.08em] ${
                  isNotFound ? 'text-[#FFD15A]' : 'text-red-300'
                }`}
              >
                {isNotFound ? 'Qué puedes hacer' : 'Sugerencia'}
              </p>

              <p className="mt-1 text-[12px] leading-relaxed text-white/65">
                {isNotFound
                  ? 'Verifica que el número ingresado sea correcto. Puedes consultar con tu factura, factura de reserva u orden de venta.'
                  : 'Intenta nuevamente en unos minutos. Si el problema continúa, revisa la conexión con el servidor o comunícate con soporte.'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#CFA044]/30 bg-[#C68E26]/14 px-4 py-2 text-xs font-bold text-[#FFD15A] transition hover:bg-[#C68E26]/22"
        >
          <RefreshCw size={16} />
          Intentar otra búsqueda
        </button>
      </div>
    </div>
  );
}

// ==========================================
// DIRECCIÓN
// ==========================================

function AddressInfo({
  city,
  address,
  hasAddress,
  pickup,
}) {
  if (!city && !address && !hasAddress) return null;

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <MapPin size={16} className="shrink-0 text-[#FFD15A]" />

        <p className="text-[12px] font-medium text-white/60">
          {pickup
            ? 'Dirección del punto de retiro'
            : 'Dirección de destino'}
        </p>
      </div>

      {address ? (
        <p className="break-words text-[14px] font-bold leading-relaxed text-white">
          {formatAddress(address)}
        </p>
      ) : (
        <>
          {city && (
            <p className="text-[14px] font-bold text-white">
              {formatAddress(city)}
            </p>
          )}

          {hasAddress && (
            <div className="mt-2 flex items-start gap-2">
              <LockKeyhole
                size={14}
                className="mt-0.5 shrink-0 text-[#FFD15A]"
              />
              <p className="text-[12px] leading-relaxed text-white/60">
                La dirección completa está protegida para el comprador.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ==========================================
// MODALIDAD DE ENTREGA
// ==========================================

function DeliveryInfoCard({
  pickup,
  deliveryMode,
  city,
  address,
  hasAddress,
  children,
}) {
  const modeLabel = pickup
    ? 'Retiro por cliente'
    : /despacho/i.test(deliveryMode)
      ? 'Despacho a domicilio'
      : deliveryMode || 'Entrega de pedido';

  return (
    <div className="overflow-hidden rounded-xl border border-[#CFA044]/25 bg-[#18140F]/92">
      <div className="px-4 py-3">
        <div className="mb-2 flex items-center gap-2">
          {pickup ? (
            <Store size={17} className="text-[#FFD15A]" />
          ) : (
            <Truck size={17} className="text-[#FFD15A]" />
          )}

          <p className="text-[12px] font-medium text-white/60">
            Modalidad de entrega
          </p>
        </div>

        <p className="text-[14px] font-bold text-[#FFD15A]">
          {modeLabel}
        </p>
      </div>

      {(city || address || hasAddress) && (
        <div className="border-t border-white/10 px-4 py-3">
          <AddressInfo
            city={city}
            address={address}
            hasAddress={hasAddress}
            pickup={pickup}
          />
        </div>
      )}

      {children && <div className="px-4 pb-3">{children}</div>}
    </div>
  );
}

// ==========================================
// VERIFICACIÓN DE DIRECCIÓN
// ==========================================

function VerifyAddressForm({
  available,
  onVerify,
  value,
  onChange,
  verifying,
  error,
}) {
  if (!available) return null;

  return (
    <form
      onSubmit={onVerify}
      className="mt-3 border-t border-white/10 pt-3"
    >
      <label
        htmlFor="codigo-verificacion"
        className="text-[11px] font-semibold text-white/80"
      >
        Código privado para ver la dirección completa
      </label>

      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="codigo-verificacion"
          type="password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          minLength={16}
          maxLength={128}
          required
          placeholder="Código de verificación"
          className="min-h-10 min-w-0 flex-1 rounded-lg border border-[#CFA044]/35 bg-[#0C0A07]/80 px-3 text-xs text-white outline-none focus:border-[#CFA044]"
        />

        <button
          type="submit"
          disabled={verifying}
          className="min-h-10 rounded-lg bg-[#FFD21A] px-4 text-xs font-extrabold text-black hover:bg-[#FFE477] disabled:opacity-60"
        >
          {verifying ? 'Verificando...' : 'Ver dirección'}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-[11px] text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}

// ==========================================
// ESTADOS DEL PEDIDO
// ==========================================

function Timeline({ steps, currentStep }) {
  const count = steps.length;
  const progressWidth = `${
    Math.max(0, (currentStep - 1) / (count - 1)) * 100
  }%`;

  return (
    <div className="relative">
      <div
        className="absolute top-[23px] h-[3px] rounded-full bg-[#51402A]/85"
        style={{
          left: `${50 / count}%`,
          right: `${50 / count}%`,
        }}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#B87934] via-[#E8B24E] to-[#FFDC78] transition-all duration-500"
          style={{ width: progressWidth }}
        />
      </div>

      <div
        className={`relative z-10 grid gap-1 ${
          count === 3 ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >
        {steps.map((step, index) => {
          const number = index + 1;
          const done = number < currentStep;
          const active = number === currentStep;
          const Icon = step.icon;
          const color = ETAPA_COLORES[index % ETAPA_COLORES.length];

          return (
            <div
              key={step.title}
              className="flex min-w-0 flex-col items-center text-center"
            >
              <div className="relative flex h-12 w-12 items-center justify-center">
                {active && (
                  <div
                    className="absolute inset-0 animate-pulse rounded-full blur-[5px] motion-reduce:animate-none"
                    style={{ backgroundColor: color.brillo }}
                  />
                )}

                <div
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    done
                      ? 'bg-[#24190F]/95'
                      : active
                        ? 'bg-gradient-to-br from-[#FFEAA0] via-[#FFD453] to-[#E9A83A]'
                        : 'bg-[#1A160F]/95'
                  }`}
                  style={{
                    borderColor: done
                      ? color.icono
                      : active
                        ? '#FFE49C'
                        : 'rgba(163,127,66,0.45)',

                    boxShadow: active
                      ? `0 0 18px ${color.brillo}, inset 0 1px 1px rgba(255,255,255,.55)`
                      : done
                        ? `0 0 10px ${color.brillo}`
                        : 'none',
                  }}
                >
                  <Icon
                    size={21}
                    strokeWidth={2.2}
                    style={{
                      color: active
                        ? '#241805'
                        : done
                          ? color.icono
                          : '#9F8962',
                    }}
                  />

                  {done && (
                    <span
                      className="absolute -bottom-1 -right-1 flex h-[17px] w-[17px] items-center justify-center rounded-full border border-[#120F0A] text-[#1C1208]"
                      style={{ backgroundColor: color.icono }}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                </div>
              </div>

              <p
                className="mt-2 text-[11px] font-bold leading-tight"
                style={{
                  color: active || done
                    ? color.icono
                    : 'rgba(255,240,215,0.43)',
                }}
              >
                {step.title}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

export default function OrderTracking() {
  const [searchNumber, setSearchNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState('');
  const [loading, setLoading] = useState(false);

  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [copied, setCopied] = useState(false);

  // ========================================
  // BUSCAR PEDIDO
  // ========================================

  async function handleSearch(event) {
    event.preventDefault();

    const number = searchNumber.trim();

    setOrder(null);
    setError('');
    setErrorType('');
    setVerificationCode('');
    setVerificationError('');
    setCopied(false);

    if (!number) {
      setError(
        'Ingresa un número de factura, factura de reserva u orden de venta.'
      );
      setErrorType('validation');
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams({
        orderNumber: number,
        type: 'auto',
      });

      const response = await fetch(
        `${API_BASE}/track-order?${params}`,
        {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.order) {
        const backendError =
          data.error || 'No pudimos encontrar tu pedido.';

        if (
          response.status === 404 ||
          /no.*encontr/i.test(backendError) ||
          /no.*pedido/i.test(backendError) ||
          /no.*resultado/i.test(backendError)
        ) {
          setError(
            'No encontramos ese pedido. Puede estar pendiente de actualización.'
          );
          setErrorType('not_found');
        } else {
          setError(
            backendError || 'No fue posible consultar en este momento.'
          );
          setErrorType('server');
        }

        return;
      }

      setOrder(data.order);
    } catch {
      setError(
        'No fue posible conectar con el servidor de seguimiento.'
      );
      setErrorType('server');
    } finally {
      setLoading(false);
    }
  }

  // ========================================
  // VERIFICAR DIRECCIÓN
  // ========================================

  async function handleVerify(event) {
    event.preventDefault();

    if (!order || !verificationCode.trim()) return;

    setVerificationError('');
    setVerifying(true);

    try {
      const response = await fetch(
        `${API_BASE}/track-order/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          cache: 'no-store',
          body: JSON.stringify({
            orderNumber:
              order.searchedDocument?.number || order.orderNumber,
            type: order.searchedDocument?.type || 'auto',
            verificationCode: verificationCode.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.order?.verified) {
        setVerificationError(
          data.error || 'No pudimos verificar el código.'
        );
        return;
      }

      setOrder(data.order);
      setVerificationCode('');
    } catch {
      setVerificationError(
        'No fue posible verificar tu compra.'
      );
    } finally {
      setVerifying(false);
    }
  }

  // ========================================
  // COPIAR CÓDIGO
  // ========================================

  async function handleCopyTracking() {
    const code = String(order?.trackingNumber || '').trim();
    if (!code) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const input = document.createElement('textarea');
        input.value = code;
        input.style.position = 'fixed';
        input.style.opacity = '0';

        document.body.appendChild(input);
        input.select();

        const success = document.execCommand('copy');
        document.body.removeChild(input);

        if (!success) throw new Error('No se pudo copiar');
      }

      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handleRetry() {
    setError('');
    setErrorType('');
    setOrder(null);
  }

  // ========================================
  // DATOS DEL PEDIDO
  // ========================================

  const state = String(order?.status || '').trim().toUpperCase();
  const cancelled =
    state === 'CERRADO' || Boolean(order?.isCancelled);

  const checkedAt = formatCheckedAt(order?.checkedAt);
  const customerName = String(order?.customerName || '').trim();
  const verified = order?.verified === true;

  const destinationAddress = verified
    ? String(order?.destinationAddress || '').trim()
    : '';

  const pickupAddress = verified
    ? String(order?.pickupAddress || '').trim()
    : '';

  const visibleAddress = pickupAddress || destinationAddress;
  const destinationCity = String(order?.destinationCity || '').trim();
  const deliveryMode = String(order?.deliveryMode || '').trim();
  const hasDestinationAddress = Boolean(order?.hasDestinationAddress);
  const pickup = /retiro por cliente/i.test(deliveryMode);
  const carrier = String(order?.carrier || '').trim();
  const trackingNumber = String(order?.trackingNumber || '').trim();

  const carrierLabel = carrier
    ? /^transporte\s/i.test(carrier)
      ? carrier
      : `Transporte ${carrier}`
    : 'la empresa de transporte';

  const transportUrl = safeTransportUrl(
    order?.trackingUrl ||
    order?.carrierUrl ||
    TRANSPORT_URLS[carrier.toUpperCase()]
  );

  const showTransport =
    !cancelled &&
    !pickup &&
    Boolean(carrier || trackingNumber);

  const showDeliveryInfo =
    !showTransport &&
    Boolean(
      deliveryMode ||
      destinationCity ||
      hasDestinationAddress ||
      visibleAddress
    );

  const showAddress = Boolean(
    destinationCity ||
    hasDestinationAddress ||
    visibleAddress
  );

  const showAddressVerification =
    !verified &&
    hasDestinationAddress &&
    order?.verificationAvailable;

  const isExternalTransport =
    !cancelled &&
    !pickup &&
    (
      Boolean(
        carrier &&
        !/\binterno\b/i.test(carrier)
      ) ||
      Boolean(
        trackingNumber &&
        !/\binterno\b/i.test(carrier)
      )
    );

  const deliveredToCarrier =
    isExternalTransport &&
    ['DESPACHADO', 'RENDIDO'].includes(state);

  const displayedSteps = pickup
    ? PICKUP_STEPS
    : isExternalTransport
      ? EXTERNAL_STEPS
      : NORMAL_STEPS;

  const baseStatus = pickup
    ? PICKUP_STATUS[state]
    : STATUS_VIEW[state];

  const effectiveStatus = deliveredToCarrier
    ? {
        label: 'Entregado al transporte',
        title: '¡Tu pedido fue entregado al transporte!',
        step: 3,
      }
    : baseStatus;

  const currentStep = cancelled
    ? 0
    : deliveredToCarrier
      ? 3
      : Math.min(
          displayedSteps.length,
          effectiveStatus?.step ||
            Number(order?.timeline) ||
            0
        );

  // ========================================
  // INTERFAZ
  // ========================================

  return (
    <div
      className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-x-hidden bg-[#050505] px-3 py-4 sm:px-5"
      style={{ fontFamily: FONT_BODY }}
    >
      <link
        rel="preconnect"
        href="https://fonts.googleapis.com"
      />

      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />

      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&display=swap"
      />

      {/* FONDO ORIGINAL */}

      <img
        src={fondoCamion}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full scale-[1.02] object-cover object-[72%_center] sm:object-[65%_center] lg:object-[60%_center]"
        style={{
          filter:
            'brightness(0.87) contrast(1.08) saturate(1.08)',
        }}
      />

      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-r from-black/50 via-black/20 to-black/5" />

      {/* CONTENEDOR */}

      <div
        className="relative z-10 mx-auto w-full max-w-[1080px] overflow-hidden rounded-[26px] border border-[#BC903E]/35 shadow-[0_25px_85px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,214,120,0.06)] backdrop-blur-[10px]"
        style={{
          background:
            'linear-gradient(145deg, rgba(9,8,7,.88), rgba(17,13,8,.83) 54%, rgba(9,8,7,.87))',
        }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#F2BD55] to-transparent" />

        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_16%,rgba(242,189,85,0.10),transparent_22%),radial-gradient(circle_at_18%_100%,rgba(212,146,36,0.09),transparent_24%),linear-gradient(115deg,rgba(255,196,79,0.05)_0%,transparent_26%,transparent_72%,rgba(255,196,79,0.07)_100%)]" />
          <div className="absolute -left-24 bottom-4 h-24 w-[58%] rounded-full bg-[#F2B53C]/10 blur-3xl" />
          <div className="absolute right-[-72px] top-[-46px] h-44 w-44 rounded-full bg-[#D59B2C]/12 blur-3xl" />
          <div className="absolute bottom-10 left-[8%] h-[2px] w-[34%] bg-gradient-to-r from-transparent via-[#F0B84E]/40 to-transparent blur-[2px]" />
          <div className="absolute bottom-20 left-[16%] h-[1px] w-[28%] bg-gradient-to-r from-transparent via-[#FFD77A]/30 to-transparent blur-[1px]" />
          <div className="absolute inset-y-0 right-[18%] w-px bg-gradient-to-b from-transparent via-[#F1BD55]/12 to-transparent blur-[1px]" />
        </div>

        {/* =====================================
            ENCABEZADO ORIGINAL
            LOGO LEVEMENTE MÁS GRANDE
        ===================================== */}

        <header
          className="relative isolate z-10 flex flex-col gap-3 overflow-hidden border-b border-[#CFA044]/20 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5 lg:px-6"
          style={{
            background:
              'linear-gradient(105deg, rgba(8,8,7,.97), rgba(18,14,9,.94) 68%, rgba(19,14,7,.87))',
          }}
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-44 w-44 rounded-full bg-[#C68E26]/10 blur-3xl" />

          {/* CUADRO 200 x 72 PX, BORDES 8 PX */}

          <div className="flex h-[72px] w-[200px] shrink-0 self-start items-center justify-center overflow-hidden rounded-[8px] bg-[#FFD21A] sm:self-auto">
            <img
              src={logo}
              alt="Neumáticos y Llantas del Pacífico"
              className="block h-auto w-[198px] max-h-[69px] max-w-none object-contain"
            />
          </div>

          <div className="hidden h-14 w-px shrink-0 bg-gradient-to-b from-transparent via-[#E0AE40]/60 to-transparent sm:block" />

          <div className="relative min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(242,178,40,.65)]" />

              <p className="text-[11px] font-extrabold uppercase tracking-[0.20em] text-[#EED19A]">
                Servicio al cliente
              </p>
            </div>

            <h1
              className="font-extrabold uppercase leading-[1.06] text-white sm:whitespace-nowrap"
              style={{
                fontFamily: FONT_TITLE,
                fontSize: 'clamp(24px, 3.15vw, 37px)',
                letterSpacing: '-.05em',
              }}
            >
              TU COMPRA,{' '}
              <span className="text-[#FFD21A]">
                EN RUTA.
              </span>
            </h1>

            <p className="mt-2 text-[13px] font-medium leading-relaxed text-white/70 sm:text-[14px]">
              Cada etapa de tu compra, un paso más cerca de ti.
            </p>
          </div>
        </header>

        {/* =====================================
            CONTENIDO PRINCIPAL
        ===================================== */}

        <main className="relative z-10 p-3 sm:p-4">
          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[0.92fr_1.08fr]">

            {/* PANEL DE BÚSQUEDA */}

            <section className="relative flex flex-col overflow-hidden rounded-[20px] border border-[#BC903E]/25 bg-[#15120E]/95 shadow-lg backdrop-blur-md">
              <div className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-[#C68E26]/10 blur-3xl" />

              <div className="relative flex items-center gap-3 border-b border-white/10 px-4 py-4 sm:px-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#CFA044]/35 bg-[#C68E26]/15 text-[#FFD15A]">
                  <PackageSearch size={25} />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#FFD15A]">
                    Consulta en línea
                  </p>

                  <h2 className="mt-0.5 text-lg font-black text-white sm:text-xl">
                    Tu pedido, a un clic
                  </h2>

                  <p className="mt-1 text-[13px] text-white/65">
                    Descubre en qué etapa se encuentra tu compra.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSearch}
                className="relative flex flex-1 flex-col justify-center gap-5 p-4 sm:p-5"
              >
                <div>
                  <label
                    htmlFor="numero-seguimiento"
                    className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-white/80"
                  >
                    Número de seguimiento
                  </label>

                  <div className="relative">
                    <Search
                      size={20}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#FFD15A]"
                    />

                    <input
                      id="numero-seguimiento"
                      type="text"
                      maxLength={40}
                      autoComplete="off"
                      value={searchNumber}
                      onChange={(event) =>
                        setSearchNumber(event.target.value)
                      }
                      className="h-[56px] w-full rounded-xl border border-[#D3A846]/65 bg-[#0C0A07]/80 py-3 pl-12 pr-4 text-base font-semibold text-white outline-none transition-all placeholder:text-white/28 focus:border-[#CFA044] focus:ring-4 focus:ring-[#E0AA31]/15"
                    />
                  </div>

                  <p className="mt-2 text-[12px] leading-relaxed text-white/60">
                    Solo necesitas tu número de factura, factura de reserva u orden de venta.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || verifying}
                  className="group flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#FFD21A] px-3 py-3 text-center text-xs font-black uppercase tracking-wide text-black shadow-[0_8px_28px_rgba(240,168,24,0.25)] transition-all hover:bg-[#FFE477] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  <Search size={19} />

                  {loading ? 'Consultando...' : 'Buscar mi pedido'}

                  {!loading && (
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>

                <div className="rounded-xl border border-white/10 bg-[#181106]/65 px-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#CFA044]/30 bg-[#30220E]/75">
                      <ShieldCheck
                        size={19}
                        className="text-[#FFD15A]"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-white/85">
                        Seguimiento seguro
                      </p>

                      <p className="text-[12px] text-white/55">
                        Consulta el estado de tu compra de forma rápida y clara.
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </section>

            {/* PANEL DE RESULTADOS */}

            <section
              aria-label="Resultado de seguimiento"
              className="relative overflow-hidden rounded-[20px] border border-[#BC903E]/25 bg-[#0C0A08]/95 shadow-lg backdrop-blur-md"
            >
              {loading && (
                <div
                  role="status"
                  className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 p-6 text-center"
                >
                  <div className="h-11 w-11 animate-spin rounded-full border-4 border-white/20 border-t-yellow-400" />

                  <p className="text-sm text-white/75">
                    Consultando tu pedido...
                  </p>
                </div>
              )}

              {!loading && error && (
                <FeedbackState
                  type={
                    errorType === 'not_found'
                      ? 'not_found'
                      : 'server'
                  }
                  title={
                    errorType === 'not_found'
                      ? 'No encontramos ese pedido'
                      : 'No fue posible consultar'
                  }
                  message={error}
                  onRetry={handleRetry}
                />
              )}

              {/* PANTALLA INICIAL */}

              {!loading && !order && !error && (
                <div className="flex h-full min-h-[320px] items-center justify-center p-4 sm:p-5">
                  <div className="w-full max-w-[500px] rounded-[22px] border border-[#CFA044]/55 bg-[#0B0907]/85 px-5 py-6 text-center shadow-[0_10px_35px_rgba(0,0,0,0.25)]">
                    <div className="mx-auto flex h-[74px] w-[74px] items-center justify-center rounded-[22px] border border-[#CFA044]/30 bg-[#30220E]/75">
                      <Truck size={38} className="text-[#FFD15A]" />
                    </div>

                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD15A]">
                      Seguimiento en línea
                    </p>

                    <h3 className="mt-2 text-[22px] font-black text-white">
                      Tu pedido, paso a paso
                    </h3>

                    <p className="mx-auto mt-2 max-w-[360px] text-sm leading-relaxed text-white/60">
                      Consulta el avance de tu compra de forma simple, clara y ordenada.
                    </p>

                    <div className="mt-5 grid gap-2 sm:grid-cols-3">
                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">
                        <PackageCheck
                          size={20}
                          className="mx-auto mb-2 text-[#F4C65A]"
                        />

                        <p className="text-[12px] font-bold text-white">
                          Recibido
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Tu compra ingresa al sistema.
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">
                        <Package
                          size={20}
                          className="mx-auto mb-2 text-[#EAA15B]"
                        />

                        <p className="text-[12px] font-bold text-white">
                          Preparación
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Se organiza para despacho o retiro.
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">
                        <Truck
                          size={20}
                          className="mx-auto mb-2 text-[#FFD34E]"
                        />

                        <p className="text-[12px] font-bold text-white">
                          Entrega
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Revisa el estado final del pedido.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-[#CFA044]/20 bg-[#241A0B]/68 px-4 py-3 text-left">
                      <div className="flex items-start gap-3">
                        <BadgeInfo
                          size={18}
                          className="mt-0.5 shrink-0 text-[#FFD15A]"
                        />

                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FFD15A]">
                            Qué puedes consultar
                          </p>

                          <p className="mt-1 text-[12px] leading-relaxed text-white/65">
                            Estado del pedido, modalidad de entrega, dirección visible y seguimiento del transporte cuando corresponda.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PEDIDO ENCONTRADO */}

              {!loading && order && (
                <div className="flex h-full flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        Orden de venta
                      </p>

                      <h2 className="mt-1 text-[28px] font-black leading-none text-[#FFE077]">
                        #{order.orderNumber}
                      </h2>

                      {order.searchedDocument &&
                        order.searchedDocument.type !==
                          'orden_venta' && (
                          <p className="mt-1 text-[12px] text-white/60">
                            {order.searchedDocument.label}:{' '}
                            {order.searchedDocument.number}
                          </p>
                        )}
                    </div>

                    <div
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-extrabold ${
                        cancelled
                          ? 'border-red-400/50 bg-red-500/20 text-red-200'
                          : 'border-[#CFA044]/40 bg-[#C68E26]/15 text-[#FFDE85]'
                      }`}
                    >
                      {cancelled ? (
                        <XCircle size={15} />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-yellow-400" />
                      )}

                      {effectiveStatus?.label ||
                        order.statusMessage ||
                        'En seguimiento'}
                    </div>
                  </div>

                  {/* CLIENTE */}

                  {customerName && (
                    <div className="px-3 pt-3 sm:px-4 sm:pt-4">
                      <div className="rounded-xl border border-[#CFA044]/25 bg-[#18140F]/92 p-3">
                        <div className="mb-1.5 flex items-center gap-2 text-[11px] text-white/65">
                          <UserRound
                            size={16}
                            className="text-[#FFD15A]"
                          />
                          Nombre del cliente
                        </div>

                        <p className="break-words text-sm font-bold text-white">
                          {customerName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ENTREGA O RETIRO */}

                  {showDeliveryInfo && (
                    <div className="px-3 pb-3 pt-2 sm:px-4">
                      <DeliveryInfoCard
                        pickup={pickup}
                        deliveryMode={deliveryMode}
                        city={destinationCity}
                        address={visibleAddress}
                        hasAddress={hasDestinationAddress}
                      >
                        <VerifyAddressForm
                          available={showAddressVerification}
                          onVerify={handleVerify}
                          value={verificationCode}
                          onChange={setVerificationCode}
                          verifying={verifying}
                          error={verificationError}
                        />
                      </DeliveryInfoCard>
                    </div>
                  )}

                  {/* TRANSPORTE */}

                  {showTransport && (
                    <div className="px-3 pb-3 pt-2 sm:px-4">
                      <div className="overflow-hidden rounded-xl border border-[#CFA044]/35 bg-[#271C0D]/82">
                        <div className="flex items-center gap-2 px-3 py-3">
                          <Truck
                            size={19}
                            className="shrink-0 text-[#FFD15A]"
                          />

                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-[#FFD15A]">
                              Seguimiento de transporte
                            </p>

                            <p className="break-words text-sm font-extrabold text-white">
                              {carrierLabel}
                            </p>
                          </div>
                        </div>

                        {deliveredToCarrier && (
                          <div className="border-t border-[#CFA044]/15 bg-[#181106]/65 px-3 py-2">
                            <p className="text-[12px] leading-relaxed text-white/75">
                              Tu pedido está con{' '}
                              {carrierLabel}{' '}
                              para su traslado. La entrega al destinatario se consulta en la página del transporte.
                            </p>
                          </div>
                        )}

                        {showAddress && (
                          <div className="border-t border-[#CFA044]/15 px-3 py-3">
                            <AddressInfo
                              city={destinationCity}
                              address={visibleAddress}
                              hasAddress={hasDestinationAddress}
                              pickup={pickup}
                            />

                            <VerifyAddressForm
                              available={showAddressVerification}
                              onVerify={handleVerify}
                              value={verificationCode}
                              onChange={setVerificationCode}
                              verifying={verifying}
                              error={verificationError}
                            />
                          </div>
                        )}

                        {trackingNumber && (
                          <div className="border-t border-[#CFA044]/15 px-3 pb-3 pt-3">
                            <p className="mb-2 text-[12px] font-medium text-white/65">
                              Código de seguimiento
                            </p>

                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                              <div className="flex min-h-[43px] min-w-0 flex-1 items-center rounded-lg border border-[#CFA044]/30 bg-[#0B0907]/90 px-3">
                                <span className="break-all font-mono text-sm font-extrabold tracking-wide text-[#FFDE85]">
                                  {trackingNumber}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={handleCopyTracking}
                                className="inline-flex min-h-[43px] shrink-0 items-center justify-center gap-2 rounded-lg border border-[#CFA044]/40 bg-[#C68E26]/15 px-3 text-xs font-extrabold text-[#FFDE85] transition hover:bg-[#C68E26]/25"
                              >
                                {copied ? (
                                  <ClipboardCheck size={16} />
                                ) : (
                                  <Copy size={16} />
                                )}
                                {copied ? 'Copiado' : 'Copiar código'}
                              </button>
                            </div>

                            <p className="mt-2 text-[12px] leading-relaxed text-white/60">
                              Utiliza este código para consultar el movimiento de tu envío en la página del transporte.
                            </p>
                          </div>
                        )}

                        {transportUrl && (
                          <div className="border-t border-[#CFA044]/15 px-3 py-3">
                            <a
                              href={transportUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[43px] w-full items-center justify-center gap-2 rounded-lg bg-[#FFD21A] px-4 text-center text-xs font-black uppercase tracking-wide text-black transition hover:bg-[#FFE477]"
                            >
                              Ir a la página del transporte
                              <ExternalLink size={16} />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ESTADO DEL PEDIDO */}

                  <div className="flex-1 border-t border-white/10 px-3 pb-4 pt-4 sm:px-4">
                    <div className="mb-5 flex items-center gap-2">
                      <MapPinned
                        size={17}
                        className="text-[#F4C65A]"
                      />
                      <h3 className="text-sm font-black text-white">
                        Estado del pedido
                      </h3>
                    </div>

                    {cancelled ? (
                      <div
                        role="status"
                        className="rounded-xl border border-red-400/30 bg-red-950/40 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <XCircle
                            size={24}
                            className="shrink-0 text-red-400"
                          />

                          <div>
                            <p className="text-base font-extrabold text-red-100">
                              {STATUS_VIEW.CERRADO.title}
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-red-100/80">
                              {STATUS_VIEW.CERRADO.detail}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Timeline
                          steps={displayedSteps}
                          currentStep={currentStep}
                        />

                        {!deliveredToCarrier && (
                          <div className="mt-5 rounded-xl border border-[#CFA044]/40 bg-[#2C200F]/82 p-3.5 sm:p-4">
                            <div className="mb-1.5 flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />

                              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFD15A]">
                                Actualización de tu pedido
                              </span>
                            </div>

                            <p className="text-[15px] font-extrabold leading-snug text-white sm:text-[17px]">
                              {effectiveStatus?.title ||
                                order.statusMessage ||
                                'Tu pedido está en seguimiento'}
                            </p>

                            {effectiveStatus?.detail && (
                              <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-[13px]">
                                {effectiveStatus.detail}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <footer className="border-t border-white/10 bg-[#0B0907]/75 px-4 py-3">
                    {checkedAt && (
                      <p className="text-[12px] leading-relaxed text-white/45">
                        Última consulta registrada: {checkedAt}.
                      </p>
                    )}
                  </footer>
                </div>
              )}
            </section>
          </div>

          {/* PIE CORPORATIVO */}

          <div className="mt-3 flex items-center justify-center gap-2 text-center">
            <Sparkles size={14} className="text-[#FFD15A]" />

            <p className="text-[11px] font-medium tracking-wide text-white/55">
              Neumáticos y Llantas del Pacífico · Seguimiento de pedidos
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
