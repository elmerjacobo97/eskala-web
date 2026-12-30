import type { Locale } from "@/shared/i18n/config";
import { t, type Localized } from "@/shared/i18n/t";

export type MicrointeractionCategory =
	| "buttons"
	| "inputs"
	| "navigation"
	| "cards"
	| "feedback"
	| "text";

export type MicrointeractionId =
	| "hold-to-confirm"
	| "sliding-tabs"
	| "spring-switch"
	| "spotlight-card"
	| "floating-slider"
	| "submit-state-button"
	| "magnetic-dock"
	| "tilt-card"
	| "like-burst"
	| "otp-code"
	| "spring-menu"
	| "stacked-cards"
	| "slide-to-confirm"
	| "password-strength"
	| "expandable-pill"
	| "hover-preview-list"
	| "quantity-stepper"
	| "toast-stack"
	| "rolling-price"
	| "scramble-text"
	| "copy-command"
	| "bookmark-save";

const PROMPT_QUALITY_RULES: Localized = {
	es: "\n\nReglas de fluidez y acabado:\n- Prioriza propiedades aceleradas por GPU (transform, opacity) y evita disparar re-renders en eventos continuos (pointermove o arrastre).\n- Reserva anchos, alturas y espacios de íconos fijos para evitar saltos de layout (CLS) o reacomodos de texto al cambiar de estado.\n- Evita saltos en el montaje inicial (initial={false}) y usa salidas rápidas sin delays que recorten el contenido.\n- Respeta prefers-reduced-motion, soporta teclado/táctil y limpia timers o listeners al desmontar.",
	en: "\n\nFluidity & craft rules:\n- Prioritize GPU-composited properties (transform, opacity) and avoid React re-renders on continuous pointer or drag events.\n- Reserve fixed widths, heights, and icon slots so state changes never cause layout shifts (CLS) or text reflow.\n- Avoid mount-time jumps (initial={false}) and use immediate, clean exit transitions without clipping content.\n- Respect prefers-reduced-motion, support keyboard/touch input, and clean up timers and listeners on unmount.",
};

export function buildMicrointeractionPrompt(
	item: Microinteraction,
	locale: Locale,
): string {
	return `${t(item.prompt, locale)}${t(PROMPT_QUALITY_RULES, locale)}`;
}

export type Microinteraction = {
	id: MicrointeractionId;
	category: MicrointeractionCategory;
	title: Localized;
	hint: Localized;
	requirements: readonly string[];
	installCommand?: string;
	prompt: Localized;
	code: string;
};

export const microinteractions: readonly Microinteraction[] = [
	{
		id: "hold-to-confirm",
		category: "buttons",
		title: {
			es: "Mantener para confirmar",
			en: "Hold to confirm",
		},
		hint: {
			es: "Mantén apretado el botón 1 segundo",
			en: "Press and hold the button for 1 second",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un botón para acciones destructivas que requiera mantener presionado durante 1 segundo para confirmar. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Al presionar (mouse, toque o teclado Space/Enter), el botón se hunde sutilmente a scale(0.97) en 160ms con curva cubic-bezier(0.22, 1, 0.36, 1).\n- Mientras se mantiene presionado durante 1000ms, una capa de relleno absoluto (origin-left) crece de scaleX(0) a scaleX(1) de forma fluida cuadro a cuadro (sin transición CSS mientras sube para que siga el tiempo real).\n- Cuando el relleno supera ~52%, el texto y el ícono cambian al color contrastado para mantenerse legibles.\n- Si el usuario suelta o saca el puntero antes del 100%, el relleno vuelve suavemente a scaleX(0) en 220ms con cubic-bezier(0.22, 1, 0.36, 1).\n- Al llegar a 100%, cambia el ícono a un check y el texto a estado confirmado, dispara onConfirm() y vuelve al estado inicial después de 1.6 segundos.\n- Accesibilidad: usa aria-live='polite', soporte de teclado Space/Enter (evitando repeat) y respeta prefers-reduced-motion.",
			en: "Build a destructive-action button that requires pressing and holding for 1 second to confirm. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- On press (pointer or Space/Enter key), the button subtly depresses to scale(0.97) over 160ms with cubic-bezier(0.22, 1, 0.36, 1).\n- While held for 1000ms, an absolute fill layer (origin-left) progresses smoothly from scaleX(0) to scaleX(1) in real time.\n- Once the fill passes ~52%, flip the text and icon color so contrast stays readable.\n- If released or pointer leaves before 100%, smoothly reset the fill back to scaleX(0) over 220ms with cubic-bezier(0.22, 1, 0.36, 1).\n- At 100%, swap to a check icon and confirmed label, invoke onConfirm(), and reset after 1.6 seconds.\n- Accessibility: include aria-live='polite', Space/Enter keyboard support (ignoring key repeat), and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const HOLD_MS = 1000;
const RESET_MS = 1600;
const EASE = [0.22, 1, 0.36, 1] as const;

export function HoldToConfirmButton({
  onConfirm,
}: {
  onConfirm?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  }, []);

  const start = useCallback(() => {
    if (confirmed || rafRef.current !== null) return;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const next = Math.min(1, (now - startRef.current) / HOLD_MS);
      setProgress(next);

      if (next >= 1) {
        rafRef.current = null;
        setHolding(false);
        setConfirmed(true);
        onConfirm?.();
        resetTimerRef.current = setTimeout(() => {
          setConfirmed(false);
          setProgress(0);
        }, RESET_MS);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [confirmed, onConfirm]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const inverted = confirmed || progress > 0.52;

  return (
    <motion.button
      type="button"
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16, ease: EASE }}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      aria-live="polite"
      className="relative inline-flex min-h-11 cursor-pointer select-none items-center gap-2 overflow-hidden rounded-lg border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-medium text-neutral-100"
    >
      <span
        aria-hidden
        style={{
          transform: \`scaleX(\${confirmed ? 1 : progress})\`,
          transition:
            holding || prefersReduced
              ? "none"
              : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute inset-0 origin-left bg-[#6B8AFF]"
      />
      <span
        className={\`relative z-10 inline-flex items-center gap-2 transition-colors duration-150 \${
          inverted ? "text-neutral-950" : "text-neutral-100"
        }\`}
      >
        {confirmed ? <Check size={15} /> : <Trash2 size={15} />}
        {confirmed ? "Eliminado" : holding ? "Sigue manteniendo…" : "Mantén para eliminar"}
      </span>
    </motion.button>
  );
}`,
	},
	{
		id: "sliding-tabs",
		category: "navigation",
		title: {
			es: "Pestañas con fondo deslizante",
			en: "Sliding indicator tabs",
		},
		hint: {
			es: "Cambia de pestaña o usa las flechas",
			en: "Switch tabs or use arrow keys",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea un componente de pestañas (tabs) con un indicador de fondo que se desliza suavemente detrás de la pestaña activa. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor segmentado con padding de 4px, borde sutil y radios concéntricos acordes al diseño del proyecto (por defecto ~12px exterior y ~8px en el indicador interior).\n- Al seleccionar una pestaña, un fondo absoluto detrás de los botones sigue la posición y ancho de la pestaña activa con física de resorte real si la librería lo soporta (ej. stiffness: 380, damping: 30, mass: 0.85 en Framer Motion; o 320ms cubic-bezier(0.22, 1, 0.36, 1) en CSS).\n- La primera medición al montar no debe animar (evitar salto inicial); solo anima cuando el usuario cambia de pestaña. Recalcula si cambia el tamaño del contenedor (ResizeObserver).\n- El texto de la pestaña activa invierte color para contrastar con el fondo deslizante en 180ms.\n- Debajo de las pestañas, muestra una breve descripción que cambia con un fade sutil.\n- Accesibilidad: usa role='tablist', role='tab', aria-selected, navegación por teclado con ArrowLeft, ArrowRight, Home y End, y respeta prefers-reduced-motion.",
			en: "Build a segmented tabs component with a background indicator that glides smoothly behind the active tab. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Segmented container with 4px inner padding, a subtle border, and concentric radii matching the project's design system (defaulting to ~12px outer and ~8px inner indicator).\n- An absolute indicator behind the tab buttons tracks the active tab's position and width using real spring physics when supported (e.g. stiffness: 380, damping: 30, mass: 0.85 in Framer Motion; or 320ms cubic-bezier(0.22, 1, 0.36, 1) in CSS).\n- Do not animate on initial mount (avoid a jump on load); animate only on subsequent tab changes, and re-measure on container resize (ResizeObserver).\n- Transition the active tab label color over 180ms to maintain contrast against the sliding background.\n- Render a short caption underneath that updates with a subtle fade when switching tabs.\n- Accessibility: use role='tablist', role='tab', aria-selected, keyboard navigation with ArrowLeft, ArrowRight, Home, and End, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type TabItem = {
  id: string;
  label: string;
  caption: string;
};

const TAB_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.85,
} as const;

const TABS: TabItem[] = [
  { id: "landing", label: "Landing", caption: "Una página para convertir visitas." },
  { id: "webapp", label: "Web App", caption: "Panel con usuarios y lógica a medida." },
  { id: "saas", label: "SaaS", caption: "Producto con suscripciones y cobros." },
];

export function SlidingTabs({ items = TABS }: { items?: TabItem[] }) {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState(items[0].id);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, hasMeasured: false });
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const measure = useCallback(
    (animate: boolean) => {
      const el = tabRefs.current[activeId];
      if (!el) return;
      setIndicator({
        x: el.offsetLeft - 4,
        width: el.offsetWidth,
        hasMeasured: animate,
      });
    },
    [activeId],
  );

  useLayoutEffect(() => {
    measure(indicator.width > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(node);
    return () => ro.disconnect();
  }, [measure]);

  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % items.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;

    e.preventDefault();
    const target = items[next];
    setActiveId(target.id);
    tabRefs.current[target.id]?.focus();
  }

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div
        ref={containerRef}
        role="tablist"
        aria-label="Tipo de proyecto"
        className="relative inline-flex rounded-xl border border-neutral-800 bg-neutral-950 p-1"
      >
        {indicator.width > 0 ? (
          <motion.span
            aria-hidden
            initial={false}
            animate={{ x: indicator.x, width: indicator.width }}
            transition={
              prefersReduced || !indicator.hasMeasured ? { duration: 0 } : TAB_SPRING
            }
            className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg bg-[#6B8AFF]"
          />
        ) : null}

        {items.map((item, index) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={\`relative z-10 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 \${
                isActive ? "text-neutral-950" : "text-neutral-400 hover:text-neutral-100"
              }\`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <motion.p
        key={activeTab.id}
        initial={prefersReduced ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="text-center text-sm text-neutral-400"
      >
        {activeTab.caption}
      </motion.p>
    </div>
  );
}`,
	},
	{
		id: "spring-switch",
		category: "inputs",
		title: {
			es: "Interruptor con resorte",
			en: "Spring toggle switch",
		},
		hint: {
			es: "Toca o mantén apretado el interruptor",
			en: "Click or press and hold the switch",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea un interruptor (toggle switch) táctil con efecto de resorte físico y estiramiento al presionar. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Pista de 52px × 28px (padding interno de 3px) con borde sutil cuando está apagado y fondo del color acento cuando está encendido (transición de color en 250ms).\n- Círculo interior (thumb) de 20px × 20px que se desplaza 24px a la derecha al encenderse usando física de resorte real si la librería lo soporta (por ejemplo stiffness: 360, damping: 24, mass: 0.9 en Framer Motion; o cubic-bezier(0.34, 1.56, 0.64, 1) en ~380ms si es CSS).\n- Al mantener presionado (pointerdown / :active), el thumb se estira horizontalmente de 20px a 26px; si está encendido, compensa su desplazamiento (x: 18px) para que el estiramiento crezca hacia adentro sin salirse del borde.\n- Al lado muestra la etiqueta y el estado actual (Activado / Desactivado) clicable en conjunto.\n- Accesibilidad: botón nativo con role='switch', aria-checked, soporte automático de Space/Enter y prefers-reduced-motion desactivando el estiramiento y el rebote.",
			en: "Build a tactile toggle switch with real spring physics and a horizontal press stretch. Adapt it to my project's existing stack, styling system, and animation library (or native CSS if none is installed), without adding new dependencies.\n\nExact behavior:\n- 52px × 28px track (3px inner padding) with a subtle border when off and the project's accent fill when on (250ms color transition).\n- 20px × 20px inner thumb that translates 24px to the right when checked using real spring physics when supported (e.g. stiffness: 360, damping: 24, mass: 0.9 in Framer Motion; or cubic-bezier(0.34, 1.56, 0.64, 1) over ~380ms in CSS).\n- While pressed (pointerdown / :active), the thumb stretches horizontally from 20px to 26px; when checked, offset x to 18px so it stretches inward without clipping the right edge.\n- Show the label and current status (Enabled / Disabled) beside the switch as a single clickable control.\n- Accessibility: native button with role='switch', aria-checked, Space/Enter support, and respect prefers-reduced-motion by disabling stretch and overshoot.",
		},
		code: `"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 24,
  mass: 0.9,
} as const;

export function SpringSwitch({
  label = "Recibir novedades",
  defaultChecked = true,
  onChange,
}: {
  label?: string;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [checked, setChecked] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);

  function toggle() {
    const next = !checked;
    setChecked(next);
    onChange?.(next);
  }

  const thumbWidth = pressed && !prefersReduced ? 26 : 20;
  const thumbX = checked ? (pressed && !prefersReduced ? 18 : 24) : 0;

  return (
    <div className="inline-flex select-none items-center gap-3.5">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={toggle}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        className={\`relative inline-flex h-7 w-[52px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 \${
          checked
            ? "border-[#6B8AFF] bg-[#6B8AFF]"
            : "border-neutral-700 bg-neutral-900"
        }\`}
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ x: thumbX, width: thumbWidth }}
          transition={prefersReduced ? { duration: 0 } : SPRING}
          className={\`block h-5 rounded-full transition-colors duration-200 \${
            checked ? "bg-neutral-950" : "bg-neutral-100"
          }\`}
        />
      </button>

      <button
        type="button"
        onClick={toggle}
        className="cursor-pointer text-left"
      >
        <span className="block text-sm font-medium text-neutral-100">
          {label}
        </span>
        <span className="block text-xs text-neutral-400">
          {checked ? "Activado" : "Desactivado"}
        </span>
      </button>
    </div>
  );
}`,
	},
	{
		id: "spotlight-card",
		category: "cards",
		title: {
			es: "Tarjeta con luz al cursor",
			en: "Cursor spotlight card",
		},
		hint: {
			es: "Mueve el cursor sobre la tarjeta",
			en: "Move your cursor over the card",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea una tarjeta interactiva con un resplandor radial suave que sigue el cursor con ligera inercia, sin provocar re-renders en cada movimiento del puntero. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor tipo tarjeta con overflow hidden, borde sutil y radios concéntricos acordes al diseño del proyecto.\n- Al mover el puntero sobre la tarjeta (onPointerMove), calcula la posición (x, y) relativa al rectángulo de la tarjeta y actualiza un radial-gradient de 180px con el color acento a baja opacidad (~14%–18%) sin disparar re-renders (en Framer Motion usa useMotionValue + useSpring con stiffness: 260, damping: 28 y useMotionTemplate; en CSS/JS nativo actualiza variables CSS --mx y --my).\n- Al entrar el puntero, la opacidad de la capa de luz aparece en 250ms; al salir (onPointerLeave), se desvanece suavemente a 0.\n- El borde de la tarjeta también sube ligeramente de contraste en hover.\n- Accesibilidad: la capa de luz lleva pointer-events: none y aria-hidden='true'; respeta prefers-reduced-motion omitiendo el seguimiento dinámico.",
			en: "Build an interactive card with a soft radial spotlight that trails the cursor with subtle inertia without causing React re-renders on pointer move. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Card container with overflow hidden, a subtle border, and concentric radii matching the project's design system.\n- On pointer move, compute (x, y) relative to the card bounds and drive a 180px radial-gradient using the project's accent color at low opacity (~14%–18%) without re-rendering (in Framer Motion use useMotionValue + useSpring with stiffness: 260, damping: 28 and useMotionTemplate; in native CSS/JS update --mx and --my CSS variables).\n- Fade the spotlight layer in over 250ms on pointer enter and smoothly back to 0 on pointer leave.\n- Slightly raise the card border contrast on hover.\n- Accessibility: mark the glow layer with pointer-events: none and aria-hidden='true', and respect prefers-reduced-motion by disabling cursor tracking.",
		},
		code: `"use client";

import { useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

const SPOT_SPRING = { stiffness: 260, damping: 28, mass: 0.5 } as const;

export function SpotlightCard({
  kicker = "01 · Spotlight",
  title = "Superficie reactiva",
  description = "Luz radial con inercia suave que sigue el cursor.",
}: {
  kicker?: string;
  title?: string;
  description?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(120);
  const mouseY = useMotionValue(60);
  const smoothX = useSpring(mouseX, SPOT_SPRING);
  const smoothY = useSpring(mouseY, SPOT_SPRING);

  const spotlight = useMotionTemplate\`radial-gradient(180px circle at \${smoothX}px \${smoothY}px, rgba(232, 220, 192, 0.16), transparent 72%)\`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="relative w-full max-w-[260px] overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 p-5 transition-colors duration-250 hover:border-neutral-600"
    >
      {!prefersReduced ? (
        <motion.div
          aria-hidden
          style={{ background: spotlight }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute inset-0"
        />
      ) : null}

      <div className="relative z-10">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[#6B8AFF]">
          {kicker}
        </p>
        <p className="mt-2 text-sm font-semibold text-neutral-100">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-400">
          {description}
        </p>
      </div>
    </div>
  );
}`,
	},
	{
		id: "floating-slider",
		category: "inputs",
		title: {
			es: "Slider con valor flotante",
			en: "Floating value slider",
		},
		hint: {
			es: "Arrastra el control o usa las flechas",
			en: "Drag the thumb or use arrow keys",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea un control deslizante (range slider) con una etiqueta flotante que sigue al pulgar con física de resorte e inclinación según la velocidad del arrastre. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Usa un <input type='range'> nativo invisible superpuesto sobre una pista visual personalizada de 6px de altura con barra de progreso rellena en el color acento y un thumb circular de 20px.\n- Encima del thumb, una etiqueta flotante con el valor formateado (ej. 'USD 2,400') y tabular-nums sigue la posición porcentual exacta (compensando el radio del thumb: calc(pct * 100% + (10 - pct * 20)px)).\n- Mientras el usuario arrastra, la etiqueta se inclina suavemente en la dirección del movimiento (rotación acotada entre -10deg y 10deg según el delta del valor) y escala ligeramente a 1.06; al soltar o pausar el arrastre, regresa con resorte (stiffness: 320, damping: 20) a 0deg y escala 1.\n- El thumb también escala a 1.15 mientras está activo (dragging) y muestra anillo de foco visible al navegar con teclado.\n- Accesibilidad: mantiene todas las funciones nativas de <input type='range'> (teclas ArrowLeft/Right, Home/End, lectores de pantalla) y respeta prefers-reduced-motion desactivando inclinación y escalado.",
			en: "Build a range slider with a floating value badge that tracks the thumb using spring physics and tilts subtly with drag velocity. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Layer a native transparent <input type='range'> over a custom 6px track with an accent-colored filled bar and a 20px circular thumb.\n- Above the thumb, render a floating badge showing the formatted value (e.g. 'USD 2,400') with tabular-nums, aligned to the exact thumb center (compensating for thumb radius: calc(pct * 100% + (10 - pct * 20)px)).\n- While dragging, tilt the badge gently in the direction of travel (clamped between -10deg and 10deg based on value delta) and scale up slightly to 1.06; when released or paused, spring smoothly back to 0deg and scale 1 (stiffness: 320, damping: 20).\n- Scale the thumb to 1.15 while dragging and show a clear focus ring for keyboard navigation.\n- Accessibility: preserve full native <input type='range'> semantics (Arrow keys, Home/End, screen readers) and respect prefers-reduced-motion by disabling tilt and scale.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const TILT_SPRING = { stiffness: 320, damping: 20, mass: 0.6 } as const;

export function FloatingValueSlider({
  min = 500,
  max = 5000,
  step = 100,
  defaultValue = 2400,
  prefix = "USD",
  onChange,
}: {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  prefix?: string;
  onChange?: (value: number) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);

  const lastValueRef = useRef(defaultValue);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rawTilt = useMotionValue(0);
  const tilt = useSpring(rawTilt, TILT_SPRING);

  useEffect(() => {
    return () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, []);

  const pct = (value - min) / (max - min);
  const thumbCenter = \`calc(\${pct * 100}% + \${10 - pct * 20}px)\`;

  function handleChange(next: number) {
    const delta = next - lastValueRef.current;
    lastValueRef.current = next;
    setValue(next);
    onChange?.(next);

    if (!prefersReduced) {
      const clamped = Math.max(-10, Math.min(10, delta * 0.045));
      rawTilt.set(clamped);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      settleTimerRef.current = setTimeout(() => rawTilt.set(0), 110);
    }
  }

  return (
    <div className="w-full max-w-[260px] select-none pt-10">
      <div className="relative flex h-6 items-center">
        <motion.div
          aria-hidden
          style={{ left: thumbCenter, rotate: prefersReduced ? 0 : tilt }}
          animate={{
            scale: dragging && !prefersReduced ? 1.06 : 1,
            y: dragging && !prefersReduced ? -2 : 0,
          }}
          transition={{ type: "spring", stiffness: 400, damping: 24 }}
          className="pointer-events-none absolute -top-9 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#6B8AFF] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-neutral-950"
        >
          {prefix} {value.toLocaleString("en-US")}
        </motion.div>

        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
          <div
            style={{ width: \`\${pct * 100}%\` }}
            className="h-full rounded-full bg-[#6B8AFF]"
          />
        </div>

        <motion.span
          aria-hidden
          style={{ left: thumbCenter }}
          animate={{ scale: dragging && !prefersReduced ? 1.15 : 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neutral-950 bg-[#6B8AFF] shadow-sm"
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label="Presupuesto estimado"
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => {
            setDragging(false);
            rawTilt.set(0);
          }}
          onPointerCancel={() => {
            setDragging(false);
            rawTilt.set(0);
          }}
          onBlur={() => {
            setDragging(false);
            rawTilt.set(0);
          }}
          onChange={(e) => handleChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-grab opacity-0 active:cursor-grabbing"
        />
      </div>

      <div className="mt-2.5 flex justify-between font-mono text-[11px] tabular-nums text-neutral-500">
        <span>
          {prefix} {min.toLocaleString("en-US")}
        </span>
        <span>
          {prefix} {max.toLocaleString("en-US")}
        </span>
      </div>
    </div>
  );
}`,
	},
	{
		id: "submit-state-button",
		category: "buttons",
		title: {
			es: "Envío con carga y confirmación",
			en: "Loading to confirmed button",
		},
		hint: {
			es: "Haz clic para ver los tres estados",
			en: "Click to cycle through all three states",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un botón de envío con tres estados fluidos (inicial, cargando y confirmado) usando transiciones verticales dentro del mismo contenedor sin saltos de ancho. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Ancho mínimo fijo (min-w-[184px]) y overflow hidden para que el botón nunca salte de tamaño al cambiar de texto.\n- Estado inicial: botón con ícono de envío + etiqueta y hundimiento táctil a scale(0.97) al presionar.\n- Al hacer clic: cambia a estado 'loading' (botón no clicable, aria-busy='true') donde el contenido anterior sube y desaparece (y: 0 → -12px, opacity: 1 → 0) mientras el spinner rotatorio + texto 'Enviando…' entra desde abajo (y: 12px → 0, opacity: 0 → 1) en 220ms con curva cubic-bezier(0.22, 1, 0.36, 1).\n- Al completarse (ej. tras la promesa o 1.1s en demo): pasa a estado 'success', el fondo cambia al color acento en 250ms, y entra un check con un ligero resorte (scale: 0.6 → 1, stiffness: 420, damping: 22) junto al texto 'Enviado'.\n- Tras ~1.8s vuelve suavemente al estado inicial (o se mantiene confirmado si así lo requiere el formulario).\n- Accesibilidad: usa aria-live='polite', aria-busy durante la carga, limpia todos los timers al desmontar y respeta prefers-reduced-motion.",
			en: "Build a submit button with three fluid states (idle, loading, and confirmed) using vertical content swaps inside a stable-width button. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Keep a stable minimum width (min-w-[184px]) with overflow hidden so the button never shifts width when labels change.\n- Idle state: send icon + label with a subtle tactile press down to scale(0.97).\n- On click: enter 'loading' (non-interactive, aria-busy='true'), sliding the previous label up and out (y: 0 → -12px, opacity: 1 → 0) while a spinning loader + 'Sending…' slides up from below (y: 12px → 0, opacity: 0 → 1) over 220ms with cubic-bezier(0.22, 1, 0.36, 1).\n- On completion (promise resolve or 1.1s in demo): enter 'success', transition the button background to the project's accent fill over 250ms, and pop in a check icon with a crisp spring (scale: 0.6 → 1, stiffness: 420, damping: 22) beside 'Sent'.\n- Return cleanly to idle after ~1.8s (or keep confirmed when used in a real form).\n- Accessibility: set aria-live='polite' and aria-busy while loading, clean up timers on unmount, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Status = "idle" | "loading" | "success";

const EASE = [0.22, 1, 0.36, 1] as const;

export function SubmitStateButton({
  onSubmit,
}: {
  onSubmit?: () => Promise<void> | void;
}) {
  const prefersReduced = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  async function handleClick() {
    if (status !== "idle") return;
    setStatus("loading");

    if (onSubmit) {
      await onSubmit();
      setStatus("success");
    } else {
      const t1 = setTimeout(() => setStatus("success"), 1100);
      const t2 = setTimeout(() => setStatus("idle"), 2900);
      timersRef.current.push(t1, t2);
      return;
    }

    const reset = setTimeout(() => setStatus("idle"), 1800);
    timersRef.current.push(reset);
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={status !== "idle"}
      aria-busy={status === "loading"}
      aria-live="polite"
      whileTap={status === "idle" && !prefersReduced ? { scale: 0.97 } : undefined}
      transition={{ duration: 0.16, ease: EASE }}
      className={\`relative inline-flex min-h-11 min-w-[184px] items-center justify-center overflow-hidden rounded-lg border px-5 py-3 text-sm font-medium transition-colors duration-250 \${
        status === "success"
          ? "border-[#6B8AFF] bg-[#6B8AFF] text-neutral-950"
          : "border-neutral-700 bg-neutral-900 text-neutral-100 hover:border-[#6B8AFF] disabled:cursor-default"
      }\`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="inline-flex items-center gap-2"
        >
          {status === "idle" ? (
            <>
              <Send size={15} />
              <span>Enviar consulta</span>
            </>
          ) : null}

          {status === "loading" ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Enviando…</span>
            </>
          ) : null}

          {status === "success" ? (
            <>
              <motion.span
                initial={prefersReduced ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 22 }}
                className="inline-flex"
              >
                <Check size={15} strokeWidth={2.25} />
              </motion.span>
              <span>Enviado</span>
            </>
          ) : null}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}`,
	},
	{
		id: "magnetic-dock",
		category: "navigation",
		title: {
			es: "Barra de íconos con magnificación",
			en: "Magnifying icon dock",
		},
		hint: {
			es: "Pasa el cursor por los íconos y haz clic",
			en: "Sweep your cursor across the icons and click",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea una barra de navegación tipo dock (estilo macOS) donde los íconos aumentan de tamaño de forma proporcional a la cercanía del cursor, sin causar re-renders al mover el puntero. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor horizontal con altura fija (58px), alineado al borde inferior (items-end), padding de 8px, borde sutil y radios concéntricos acordes al diseño del proyecto.\n- 5 botones de ícono con tamaño base de 40px × 40px que crecen hacia arriba hasta 56px × 56px cuando el cursor pasa por encima, inflando también suavemente los íconos vecinos dentro de un radio de 110px.\n- Usa un valor reactivo sin re-renders para la coordenada X del cursor (en Framer Motion: useMotionValue + useTransform sobre la distancia al centro de cada ícono + useSpring con mass: 0.2, stiffness: 300, damping: 22; al salir el puntero, vuelve a Infinity para restaurar todos a 40px).\n- Al hacer hover o focus en un ícono, aparece un tooltip limpio arriba con fade + slide vertical (y: 4 → 0 en 160ms).\n- Al hacer clic en un ícono, marca ese elemento como activo con un punto indicador de 4px debajo.\n- Accesibilidad: envuelve en <nav aria-label>, usa aria-label y aria-current='page' en cada botón, y respeta prefers-reduced-motion desactivando la magnificación.",
			en: "Build a macOS-style dock navigation bar where icons scale smoothly based on proximity to the cursor without triggering re-renders on pointer move. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Horizontal bar with a fixed height (58px), bottom-aligned items (items-end), 8px padding, a subtle border, and concentric radii matching the project's design system.\n- 5 icon buttons with a 40px × 40px base size that grow upward to 56px × 56px when hovered, also gently magnifying neighboring icons within a 110px influence radius.\n- Track cursor X without re-rendering (in Framer Motion: useMotionValue + useTransform against each icon's center distance + useSpring with mass: 0.2, stiffness: 300, damping: 22; reset to Infinity on pointer leave).\n- On hover or keyboard focus, reveal a crisp tooltip above the icon with a 160ms fade + upward slide (y: 4 → 0).\n- Clicking an icon marks it active with a 4px indicator dot beneath it.\n- Accessibility: wrap in <nav aria-label>, set aria-label and aria-current='page' on buttons, and respect prefers-reduced-motion by disabling magnification.",
		},
		code: `"use client";

import { useRef, useState } from "react";
import { BookOpen, Folder, Home, Mail, Sparkles, type LucideIcon } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

const DOCK_ITEMS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Inicio", icon: Home },
  { id: "projects", label: "Proyectos", icon: Folder },
  { id: "resources", label: "Recursos", icon: Sparkles },
  { id: "blog", label: "Blog", icon: BookOpen },
  { id: "contact", label: "Contacto", icon: Mail },
];

const BASE_SIZE = 40;
const MAX_SIZE = 56;
const DISTANCE = 110;
const SPRING = { mass: 0.2, stiffness: 300, damping: 22 } as const;

function DockIcon({
  item,
  mouseX,
  active,
  onSelect,
}: {
  item: (typeof DOCK_ITEMS)[number];
  mouseX: MotionValue<number>;
  active: boolean;
  onSelect: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return Infinity;
    return val - rect.left - rect.width / 2;
  });

  const rawSize = useTransform(
    distance,
    [-DISTANCE, 0, DISTANCE],
    [BASE_SIZE, MAX_SIZE, BASE_SIZE],
  );
  const size = useSpring(rawSize, SPRING);
  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {hovered ? (
          <motion.span
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-md border border-neutral-800 bg-neutral-950 px-2 py-0.5 font-mono text-[11px] text-neutral-100"
          >
            {item.label}
          </motion.span>
        ) : null}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        style={prefersReduced ? { width: BASE_SIZE, height: BASE_SIZE } : { width: size, height: size }}
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={\`flex cursor-pointer items-center justify-center rounded-lg border transition-colors duration-200 \${
          active
            ? "border-[#6B8AFF] bg-[#6B8AFF] text-neutral-950"
            : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600 hover:text-neutral-100"
        }\`}
      >
        <Icon size={17} strokeWidth={1.75} />
      </motion.button>

      <span
        aria-hidden
        className={\`mt-1.5 size-1 rounded-full transition-opacity duration-200 \${
          active ? "bg-[#6B8AFF] opacity-100" : "opacity-0"
        }\`}
      />
    </div>
  );
}

export function MagneticDock() {
  const [activeId, setActiveId] = useState("home");
  const mouseX = useMotionValue(Infinity);

  return (
    <nav
      aria-label="Accesos rápidos"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") mouseX.set(e.clientX);
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
      className="flex h-[68px] items-end gap-2 rounded-xl border border-neutral-800 bg-neutral-950 px-3 pt-2 pb-1.5"
    >
      {DOCK_ITEMS.map((item) => (
        <DockIcon
          key={item.id}
          item={item}
          mouseX={mouseX}
          active={activeId === item.id}
          onSelect={() => setActiveId(item.id)}
        />
      ))}
    </nav>
  );
}`,
	},
	{
		id: "tilt-card",
		category: "cards",
		title: {
			es: "Tarjeta que se inclina en 3D",
			en: "3D tilt perspective card",
		},
		hint: {
			es: "Inclina la tarjeta moviendo el cursor",
			en: "Move your cursor across the card to tilt it",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea una tarjeta con inclinación 3D reactiva al cursor, perspectiva realista, profundidad en el contenido y un reflejo sutil que se desplaza al inclinarla, sin causar re-renders en cada movimiento. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Envuelve la tarjeta en un contenedor con perspective: 900px y aplica transform-style: preserve-3d en la tarjeta.\n- Al mover el puntero (pointerType === 'mouse'), normaliza la posición del cursor a un rango [-0.5, 0.5] en X e Y respecto al centro de la tarjeta.\n- Mapea Y a rotateX entre 10deg y -10deg, y X a rotateY entre -10deg y 10deg usando física de resorte (en Framer Motion: useMotionValue + useSpring con stiffness: 240, damping: 22, mass: 0.6 y useTransform) para evitar re-renders.\n- Proyecta un reflejo radial sutil (12%–15% de opacidad) cuya posición se mueve en sincronía con el puntero y se desvanece suavemente al salir.\n- Eleva ligeramente el bloque interior de texto (translateZ(20px)) para acentuar la sensación de profundidad.\n- Al salir el cursor (onPointerLeave), la tarjeta vuelve suavemente con resorte a rotateX: 0 y rotateY: 0.\n- Accesibilidad: el reflejo usa pointer-events: none y aria-hidden='true'; respeta prefers-reduced-motion desactivando toda inclinación 3D y reflejo.",
			en: "Build a cursor-reactive 3D tilt card with realistic perspective, subtle inner depth, and a moving glare highlight without triggering re-renders on pointer move. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Wrap the card in a perspective: 900px container and set transform-style: preserve-3d on the card surface.\n- On mouse pointer move, normalize cursor coordinates to [-0.5, 0.5] along X and Y relative to the card center.\n- Map Y to rotateX (10deg to -10deg) and X to rotateY (-10deg to 10deg) driven by spring physics (in Framer Motion: useMotionValue + useSpring with stiffness: 240, damping: 22, mass: 0.6 and useTransform) with zero React re-renders.\n- Overlay a subtle radial glare (~12%–15% opacity) that shifts in sync with the pointer and fades out cleanly on leave.\n- Elevate the inner copy block slightly with translateZ(20px) for tactile depth.\n- On pointer leave, spring smoothly back to rotateX: 0 and rotateY: 0.\n- Accessibility: mark the glare with pointer-events: none and aria-hidden='true', and respect prefers-reduced-motion by disabling 3D tilt and glare.",
		},
		code: `"use client";

import { useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const TILT_SPRING = { stiffness: 240, damping: 22, mass: 0.6 } as const;

export function TiltCard({
  badge = "3D · Perspectiva",
  title = "Tarjeta interactiva",
  meta = "Inclinación física + reflejo suave",
}: {
  badge?: string;
  title?: string;
  meta?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(normX, TILT_SPRING);
  const smoothY = useSpring(normY, TILT_SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const glareX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
  const glare = useMotionTemplate\`radial-gradient(200px circle at \${glareX}% \${glareY}%, rgba(232, 220, 192, 0.16), transparent 70%)\`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    normX.set((e.clientX - rect.left) / rect.width - 0.5);
    normY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    setHovered(false);
    normX.set(0);
    normY.set(0);
  }

  return (
    <div style={{ perspective: 900 }} className="w-full max-w-[260px]">
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 p-5 shadow-lg transition-colors duration-250 hover:border-neutral-600"
      >
        {!prefersReduced ? (
          <motion.div
            aria-hidden
            style={{ background: glare }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0"
          />
        ) : null}

        <div
          style={prefersReduced ? undefined : { transform: "translateZ(20px)" }}
          className="relative z-10"
        >
          <span className="inline-block rounded-md border border-neutral-800 bg-neutral-900 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#6B8AFF]">
            {badge}
          </span>
          <p className="mt-3 text-sm font-semibold text-neutral-100">{title}</p>
          <p className="mt-1 text-xs text-neutral-400">{meta}</p>
        </div>
      </motion.div>
    </div>
  );
}`,
	},
	{
		id: "like-burst",
		category: "buttons",
		title: {
			es: "Me gusta con partículas",
			en: "Like button with particle burst",
		},
		hint: {
			es: "Toca el corazón para ver el estallido",
			en: "Click the heart to trigger the burst",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un botón de 'Me gusta' con corazón animado, estallido radial de partículas y contador numérico deslizante. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Botón compacto con ícono de corazón a la izquierda y contador tabular-nums a la derecha; al presionar se comprime a scale(0.95).\n- Al activar 'Me gusta':\n  - El corazón se rellena con el color acento y hace un pop con resorte (scale: 0.7 → 1.3 → 1 en ~380ms).\n  - Un aro sutil se expande desde el centro del corazón (scale: 0.5 → 1.9, opacity: 0.7 → 0 en 420ms).\n  - 8 partículas circulares pequeñas (3px–5px) salen disparadas en ángulos uniformes (cada 45°) a 22px–28px de distancia con curva cubic-bezier(0.22, 1, 0.36, 1) durante 500ms, escalando de 0 → 1 → 0 y desvaneciéndose al final.\n  - El contador se desliza verticalmente hacia arriba (el número nuevo entra desde y: 10px mientras el anterior sale a y: -10px en 200ms).\n- Al quitar 'Me gusta': el corazón vuelve a solo contorno sin disparar partículas y el contador se desliza en dirección inversa (entra desde y: -10px).\n- Accesibilidad: usa aria-pressed, aria-label descriptivo, marca partículas y aro con aria-hidden='true' y pointer-events: none, y respeta prefers-reduced-motion desactivando partículas y rebote.",
			en: "Build a 'Like' button with a spring-animated heart, radial particle burst, and directional rolling counter. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Compact button with a heart icon on the left and a tabular-nums counter on the right; compresses to scale(0.95) on press.\n- When toggled ON:\n  - The heart fills with the project's accent color and pops with a crisp spring (scale: 0.7 → 1.3 → 1 over ~380ms).\n  - A subtle ring expands outward from the heart center (scale: 0.5 → 1.9, opacity: 0.7 → 0 over 420ms).\n  - 8 small circular particles (3px–5px) burst radially at evenly spaced 45° angles to 22px–28px distance over 500ms with cubic-bezier(0.22, 1, 0.36, 1), scaling 0 → 1 → 0 and fading out.\n  - The counter rolls upward (new count enters from y: 10px while previous exits to y: -10px over 200ms).\n- When toggled OFF: return to outline heart with no particles and roll the counter downward (enters from y: -10px).\n- Accessibility: set aria-pressed and a clear aria-label, mark particles and ring with aria-hidden='true' and pointer-events: none, and respect prefers-reduced-motion by disabling particles and bounce.",
		},
		code: `"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const PARTICLES = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI * 2) / 8;
  const radius = index % 2 === 0 ? 26 : 21;
  return {
    id: index,
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
    size: index % 2 === 0 ? 5 : 3.5,
  };
});

export function LikeBurstButton({
  initialCount = 248,
}: {
  initialCount?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [liked, setLiked] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const count = initialCount + (liked ? 1 : 0);

  function toggle() {
    setLiked((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      return next;
    });
  }

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Quitar me gusta" : "Dar me gusta"}
      whileTap={prefersReduced ? undefined : { scale: 0.95 }}
      transition={{ duration: 0.14, ease: EASE }}
      className={\`relative inline-flex min-h-11 cursor-pointer select-none items-center gap-2.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-200 \${
        liked
          ? "border-[#6B8AFF] bg-[#6B8AFF]/12 text-[#6B8AFF]"
          : "border-neutral-700 bg-neutral-900 text-neutral-200 hover:border-neutral-500"
      }\`}
    >
      <span className="relative inline-flex items-center justify-center">
        {!prefersReduced && liked && burstKey > 0 ? (
          <span
            key={burstKey}
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.span
              initial={{ scale: 0.5, opacity: 0.7 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.42, ease: EASE }}
              className="absolute size-5 rounded-full border border-[#6B8AFF]"
            />
            {PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: p.x, y: p.y, scale: [0, 1, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.5, ease: EASE }}
                style={{ width: p.size, height: p.size }}
                className="absolute rounded-full bg-[#6B8AFF]"
              />
            ))}
          </span>
        ) : null}

        <motion.span
          key={liked ? "liked" : "idle"}
          initial={prefersReduced ? false : liked ? { scale: 0.7 } : { scale: 0.92 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 460, damping: 18 }}
          className="relative z-10 inline-flex"
        >
          <Heart
            size={16}
            strokeWidth={1.75}
            className={liked ? "fill-[#6B8AFF] text-[#6B8AFF]" : "text-current"}
          />
        </motion.span>
      </span>

      <span className="relative inline-flex h-5 min-w-[3ch] items-center justify-center overflow-hidden font-mono text-xs tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: liked ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: liked ? -10 : 10 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}`,
	},
	{
		id: "otp-code",
		category: "inputs",
		title: {
			es: "Código de verificación OTP",
			en: "OTP verification code input",
		},
		hint: {
			es: "Escribe o pega 6 números en las casillas",
			en: "Type or paste 6 digits into the slots",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un input de código de verificación (OTP) de 6 dígitos con avance automático, soporte de pegado y ola de confirmación animada al completarse. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- 6 casillas individuales en fila (38px × 44px, fuente monoespaciada tabular-nums) con borde sutil que resalta al enfocarse.\n- Al escribir un dígito numérico (0–9), reemplaza el valor de la casilla, anima la casilla con un pop sutil (scale: 0.92 → 1 con resorte stiffness: 460, damping: 24) y mueve el foco automáticamente a la siguiente casilla.\n- Soporta Backspace (borra la casilla actual o retrocede a la anterior si está vacía), ArrowLeft / ArrowRight para moverse entre casillas, y onPaste para pegar hasta 6 dígitos de golpe extrayendo solo números.\n- Al completar los 6 dígitos, dispara una ola secuencial (stagger de 35ms por casilla, y: [0, -4, 0] en 280ms) iluminando los bordes con el color acento, muestra un mensaje 'Código verificado' con ícono de check y ejecuta onComplete(code), además de un botón pequeño para limpiar y volver a probar.\n- Accesibilidad: cada input usa inputMode='numeric', maxLength={1}, autoComplete='one-time-code' en el primero, aria-label descriptivo ('Dígito 1 de 6'...), aria-live='polite' para el estado y respeta prefers-reduced-motion.",
			en: "Build a 6-digit OTP verification code input with auto-advance, paste support, and a staggered completion wave. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- 6 individual slot inputs in a row (38px × 44px, monospace tabular-nums) with a subtle border that highlights on focus.\n- Typing a numeric digit (0–9) fills the slot, pops it lightly with a spring (scale: 0.92 → 1, stiffness: 460, damping: 24), and auto-advances focus to the next slot.\n- Support Backspace (clears current slot or steps back to the previous slot if empty), ArrowLeft / ArrowRight navigation, and onPaste to fill up to 6 digits at once by stripping non-digits.\n- Once all 6 slots are filled, play a staggered wave across the slots (35ms stagger per slot, y: [0, -4, 0] over 280ms) highlighting borders in the project's accent color, reveal a 'Code verified' status with a check icon, call onComplete(code), and offer a small reset action.\n- Accessibility: set inputMode='numeric', maxLength={1}, autoComplete='one-time-code' on the first input, descriptive aria-labels ('Digit 1 of 6'...), aria-live='polite' status, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const LENGTH = 6;

export function OtpCodeInput({
  onComplete,
}: {
  onComplete?: (code: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const complete = digits.every((d) => d !== "");

  function updateAt(index: number, raw: string) {
    const clean = raw.replace(/\\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (clean && index < LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (next.every((d) => d !== "")) {
      onComplete?.(next.join(""));
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, index: number) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\\D/g, "").slice(0, LENGTH);
    if (!pasted) return;
    const next = Array.from({ length: LENGTH }, (_, i) => pasted[i] ?? "");
    setDigits(next);
    const focusIndex = Math.min(pasted.length, LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
    if (next.every((d) => d !== "")) {
      onComplete?.(next.join(""));
    }
  }

  function reset() {
    setDigits(Array(LENGTH).fill(""));
    inputRefs.current[0]?.focus();
  }

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="flex items-center gap-2">
        {digits.map((digit, index) => (
          <motion.div
            key={index}
            animate={
              prefersReduced
                ? undefined
                : complete
                  ? { y: [0, -4, 0] }
                  : digit
                    ? { scale: [0.92, 1] }
                    : { scale: 1, y: 0 }
            }
            transition={
              complete
                ? { duration: 0.28, delay: index * 0.035, ease: [0.22, 1, 0.36, 1] }
                : { type: "spring", stiffness: 460, damping: 24 }
            }
          >
            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              value={digit}
              aria-label={\`Dígito \${index + 1} de \${LENGTH}\`}
              onChange={(e) => updateAt(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className={\`h-11 w-9 rounded-lg border text-center font-mono text-base font-semibold tabular-nums outline-none transition-colors duration-200 focus:border-[#6B8AFF] \${
                complete
                  ? "border-[#6B8AFF] bg-[#6B8AFF]/12 text-[#6B8AFF]"
                  : digit
                    ? "border-neutral-600 bg-neutral-900 text-neutral-100"
                    : "border-neutral-800 bg-neutral-950 text-neutral-100"
              }\`}
            />
          </motion.div>
        ))}
      </div>

      <div aria-live="polite" className="flex min-h-6 items-center gap-3 text-xs">
        {complete ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-mono text-[#6B8AFF]">
              <Check size={13} strokeWidth={2.25} />
              Código verificado
            </span>
            <button
              type="button"
              onClick={reset}
              className="inline-flex cursor-pointer items-center gap-1 text-neutral-400 transition-colors hover:text-neutral-100"
            >
              <RotateCcw size={12} />
              Limpiar
            </button>
          </>
        ) : (
          <span className="text-neutral-400">Escribe o pega 6 dígitos</span>
        )}
      </div>
    </div>
  );
}`,
	},
	{
		id: "spring-menu",
		category: "navigation",
		title: {
			es: "Menú que nace del botón",
			en: "Spring dropdown menu",
		},
		hint: {
			es: "Haz clic en Compartir o usa las flechas",
			en: "Click Share or navigate with arrow keys",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un menú desplegable que nace desde el propio botón con física de resorte y entrada escalonada de opciones. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Botón disparador ('Compartir') con ícono, flecha chevron que rota 180° al abrir (200ms) y leve hundimiento al presionar (scale: 0.97).\n- Al abrir, el panel del menú aparece anclado debajo (origin-top) escalando desde scale: 0.92, y: -6px, opacity: 0 hasta scale: 1, y: 0, opacity: 1 con resorte (stiffness: 420, damping: 28, mass: 0.8); al cerrar se contrae rápido en 150ms hacia scale: 0.95, y: -4px, opacity: 0.\n- Las 3 opciones dentro del menú ('Copiar enlace', 'Enviar por WhatsApp', 'Enviar por email') entran de forma escalonada (stagger de 30ms cada una, x: -4px → 0, opacity: 0 → 1).\n- Al elegir una opción, cierra el menú y muestra un breve estado de confirmación con check durante 1.6s.\n- Se cierra automáticamente al hacer clic fuera o al presionar Escape (devolviendo el foco al botón).\n- Accesibilidad: usa aria-expanded, aria-haspopup='menu', role='menu', role='menuitem', navegación con ArrowDown / ArrowUp / Escape y respeta prefers-reduced-motion.",
			en: "Build a dropdown menu that springs open from its trigger button with staggered item entrances. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Trigger button ('Share') with an icon, a chevron that rotates 180° when open (200ms), and a subtle press scale (0.97).\n- On open, the menu panel expands from origin-top starting at scale: 0.92, y: -6px, opacity: 0 to scale: 1, y: 0, opacity: 1 with spring physics (stiffness: 420, damping: 28, mass: 0.8); on close it retracts cleanly over 150ms to scale: 0.95, y: -4px, opacity: 0.\n- The 3 menu items ('Copy link', 'Send via WhatsApp', 'Send by email') stagger in by 30ms each (x: -4px → 0, opacity: 0 → 1).\n- Selecting an option closes the menu and displays a brief check confirmation state for 1.6s.\n- Close on outside pointer down or Escape (returning focus to the trigger).\n- Accessibility: set aria-expanded, aria-haspopup='menu', role='menu', role='menuitem', ArrowDown / ArrowUp / Escape keyboard support, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Link2, Mail, MessageCircle, Share2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const MENU_SPRING = { type: "spring", stiffness: 420, damping: 28, mass: 0.8 } as const;

const ITEMS = [
  { id: "copy", label: "Copiar enlace", feedback: "Copiado", icon: Link2 },
  { id: "whatsapp", label: "Enviar por WhatsApp", feedback: "WhatsApp listo", icon: MessageCircle },
  { id: "email", label: "Enviar por email", feedback: "Email listo", icon: Mail },
] as const;

export function SpringMenu() {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleSelect(text: string) {
    setOpen(false);
    setFeedback(text);
    triggerRef.current?.focus();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFeedback(null), 1600);
  }

  function handleItemKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[(index + 1) % ITEMS.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      itemRefs.current[(index - 1 + ITEMS.length) % ITEMS.length]?.focus();
    }
  }

  return (
    <div ref={rootRef} className="relative inline-flex flex-col items-center">
      <motion.button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-live="polite"
        onClick={() => setOpen((prev) => !prev)}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.14 }}
        className="inline-flex min-h-11 min-w-[176px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm font-medium text-neutral-100 transition-colors hover:border-[#6B8AFF]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {feedback ? (
            <motion.span
              key="feedback"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 whitespace-nowrap text-[#6B8AFF]"
            >
              <Check size={15} />
              <span>{feedback}</span>
            </motion.span>
          ) : (
            <motion.span
              key="trigger"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Share2 size={15} />
              <span>Compartir</span>
              <ChevronDown
                size={14}
                className={\`transition-transform duration-200 \${open ? "rotate-180" : ""}\`}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: -4, transition: { duration: 0.15 } }
            }
            transition={MENU_SPRING}
            className="absolute top-full z-20 mt-2 w-52 origin-top rounded-xl border border-neutral-800 bg-neutral-950 p-1.5 shadow-xl"
          >
            {ITEMS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: prefersReduced ? 0 : index * 0.03, duration: 0.16 }}
                  onClick={() => handleSelect(item.feedback)}
                  onKeyDown={(e) => handleItemKeyDown(e, index)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-neutral-200 transition-colors hover:bg-neutral-900 hover:text-[#6B8AFF]"
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}`,
	},
	{
		id: "stacked-cards",
		category: "cards",
		title: {
			es: "Tarjetas apiladas expandibles",
			en: "Expandable stacked cards",
		},
		hint: {
			es: "Pasa el cursor o toca la pila para desplegar",
			en: "Hover or click the stack to fan it out",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea una pila de 3 tarjetas de actividad/notificación apiladas en profundidad que se despliegan verticalmente con física de resorte al pasar el cursor o hacer clic. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor de ancho compacto (~264px) y altura fija de 168px (para no provocar saltos de layout al desplegar).\n- 3 tarjetas de 50px de altura posicionadas absolutamente (top: 0, inset-x: 0), ordenadas con z-index descendente (la primera al frente).\n- En reposo (apiladas): centradas verticalmente; cada tarjeta i (0, 1, 2) aplica y: 50 + i * 9px, scale: 1 - i * 0.06 y opacity: 1 - i * 0.24, dejando asomar suavemente las tarjetas traseras como profundidad.\n- Al hacer hover (en mouse) o clic/toque (alterna en táctil y teclado): las 3 tarjetas se despliegan en columna limpia a y: i * 58px, scale: 1 y opacity: 1 usando resorte físico (stiffness: 360, damping: 28, mass: 0.85).\n- Cada tarjeta muestra un punto indicador de estado (resaltado en la más reciente), título, metadato corto y tiempo relativo en tabular-nums.\n- Accesibilidad: envuelve en un control interactivo con aria-expanded, soporte de teclado (Enter/Space) y respeta prefers-reduced-motion.",
			en: "Build a stack of 3 notification/activity cards layered with depth that fan out vertically with spring physics on hover or click. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Compact container (~264px wide) with a fixed height of 168px so expanding never causes layout shifts.\n- 3 cards of 50px height positioned absolutely (top: 0, inset-x: 0) with descending z-index (first card in front).\n- Collapsed (stacked): centered vertically; card index i (0, 1, 2) uses y: 50 + i * 9px, scale: 1 - i * 0.06, and opacity: 1 - i * 0.24 so rear cards peek softly behind the front card.\n- On hover (mouse) or click/tap (toggles on touch and keyboard): fan all 3 cards cleanly into a vertical list at y: i * 58px, scale: 1, and opacity: 1 driven by spring physics (stiffness: 360, damping: 28, mass: 0.85).\n- Each card displays a status dot (accented on the newest card), title, short metadata, and relative timestamp in tabular-nums.\n- Accessibility: use an interactive button trigger with aria-expanded, Enter/Space keyboard support, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const STACK_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 28,
  mass: 0.85,
} as const;

const ITEMS = [
  { id: "deploy", title: "Deploy en producción", meta: "main · 180 páginas", time: "Ahora" },
  { id: "payment", title: "Pago confirmado", meta: "Stripe · Plan Pro", time: "2m" },
  { id: "lead", title: "Nueva consulta", meta: "Landing + Web App", time: "14m" },
] as const;

export function StackedCards() {
  const prefersReduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-label="Expandir tarjetas apiladas"
      onClick={() => setExpanded((prev) => !prev)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setExpanded(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setExpanded(false);
      }}
      className="relative h-[168px] w-full max-w-[264px] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {ITEMS.map((item, index) => {
        const y = expanded ? index * 58 : 50 + index * 9;
        const scale = expanded ? 1 : 1 - index * 0.06;
        const opacity = expanded ? 1 : 1 - index * 0.24;

        return (
          <motion.div
            key={item.id}
            initial={false}
            animate={{ y, scale, opacity }}
            transition={prefersReduced ? { duration: 0 } : STACK_SPRING}
            style={{ zIndex: ITEMS.length - index }}
            className="absolute inset-x-0 top-0 flex h-[50px] items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 shadow-md"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden
                className={\`size-2 shrink-0 rounded-full \${
                  index === 0 ? "bg-[#6B8AFF]" : "bg-neutral-600"
                }\`}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-neutral-100">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-neutral-400">
                  {item.meta}
                </p>
              </div>
            </div>
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-neutral-500">
              {item.time}
            </span>
          </motion.div>
        );
      })}
    </button>
  );
}`,
	},
	{
		id: "slide-to-confirm",
		category: "buttons",
		title: {
			es: "Deslizar para confirmar",
			en: "Slide to confirm",
		},
		hint: {
			es: "Arrastra la perilla hasta el final",
			en: "Drag the handle all the way across",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un control deslizable ('Deslizar para confirmar') donde el usuario arrastra una perilla hasta el extremo derecho para confirmar una acción importante, sin provocar re-renders durante el arrastre. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Pista horizontal de ~256px de ancho, 48px de alto, padding interno de 4px, borde sutil y radios concéntricos acordes al diseño del proyecto.\n- Perilla cuadrada de 40px × 40px con ícono de flecha hacia la derecha que usa pointer capture (setPointerCapture) y touch-action: none para seguir el puntero 1:1 en mouse y móvil.\n- Mientras el usuario arrastra, una capa de relleno sutil del color acento crece detrás de la perilla y el texto centrado ('Desliza para confirmar') se desvanece progresivamente (opacity: 1 → 0 antes de la mitad del recorrido).\n- Si el usuario suelta antes de llegar al 82% del recorrido, la perilla regresa al inicio con física de resorte (stiffness: 420, damping: 28).\n- Al superar el 82%, la perilla encaja al final, la pista se rellena con el color acento, aparece un check con pop de resorte + 'Pedido confirmado', dispara onConfirm() y vuelve suavemente al inicio tras 1.8s.\n- Accesibilidad: permite confirmar con teclado (Enter o Space sobre la perilla), usa aria-live='polite' para anunciar la confirmación y respeta prefers-reduced-motion.",
			en: "Build a slide-to-confirm control where the user drags a handle to the right end to confirm an important action without triggering re-renders while dragging. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Horizontal track (~256px wide, 48px tall, 4px inner padding) with a subtle border and concentric radii matching the project's design system.\n- 40px × 40px handle with a right-arrow icon using pointer capture (setPointerCapture) and touch-action: none to track mouse and touch 1:1.\n- While dragging, a subtle accent fill layer grows behind the handle and the centered prompt ('Slide to confirm') fades out smoothly (opacity: 1 → 0 across the first half of the track).\n- Releasing before 82% springs the handle smoothly back to 0 (stiffness: 420, damping: 28).\n- Reaching 82% or beyond snaps to the end, fills the track with the accent color, reveals a spring-popped check icon + 'Order confirmed', calls onConfirm(), and smoothly resets after 1.8s.\n- Accessibility: allow keyboard confirmation with Enter or Space on the handle, announce completion via aria-live='polite', and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

const HANDLE_SIZE = 40;
const PADDING = 4;
const THRESHOLD = 0.82;
const RESET_MS = 1800;
const SNAP_SPRING = { type: "spring", stiffness: 420, damping: 28 } as const;

export function SlideToConfirm({
  onConfirm,
}: {
  onConfirm?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [confirmed, setConfirmed] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const maxTravelRef = useRef(208);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const x = useMotionValue(0);
  const fillWidth = useTransform(x, (val) => val + HANDLE_SIZE + PADDING);
  const hintOpacity = useTransform(x, [0, 90], [1, 0]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  function getMaxTravel() {
    const width = trackRef.current?.offsetWidth ?? 256;
    const max = Math.max(0, width - HANDLE_SIZE - PADDING * 2);
    maxTravelRef.current = max;
    return max;
  }

  function triggerConfirm() {
    const max = getMaxTravel();
    setConfirmed(true);
    onConfirm?.();
    if (prefersReduced) x.set(max);
    else animate(x, max, SNAP_SPRING);

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setConfirmed(false);
      if (prefersReduced) x.set(0);
      else animate(x, 0, SNAP_SPRING);
    }, RESET_MS);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (confirmed) return;
    draggingRef.current = true;
    startXRef.current = e.clientX - x.get();
    getMaxTravel();
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!draggingRef.current || confirmed) return;
    const next = Math.max(0, Math.min(maxTravelRef.current, e.clientX - startXRef.current));
    x.set(next);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const ratio = maxTravelRef.current > 0 ? x.get() / maxTravelRef.current : 0;
    if (ratio >= THRESHOLD) {
      triggerConfirm();
    } else if (prefersReduced) {
      x.set(0);
    } else {
      animate(x, 0, SNAP_SPRING);
    }
  }

  return (
    <div
      ref={trackRef}
      aria-live="polite"
      className={\`relative flex h-12 w-full max-w-[260px] select-none items-center overflow-hidden rounded-xl border p-1 transition-colors duration-250 \${
        confirmed
          ? "border-[#6B8AFF] bg-[#6B8AFF]"
          : "border-neutral-800 bg-neutral-950"
      }\`}
    >
      {!confirmed ? (
        <motion.div
          aria-hidden
          style={{ width: fillWidth }}
          className="pointer-events-none absolute inset-y-0 left-0 bg-[#6B8AFF]/14"
        />
      ) : null}

      {confirmed ? (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={SNAP_SPRING}
          className="relative z-10 flex w-full items-center justify-center gap-2 text-xs font-semibold text-neutral-950"
        >
          <Check size={15} strokeWidth={2.25} />
          <span>Pedido confirmado</span>
        </motion.div>
      ) : (
        <>
          <motion.span
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8 text-xs font-medium text-neutral-400"
          >
            Desliza para confirmar
          </motion.span>

          <motion.button
            type="button"
            aria-label="Deslizar para confirmar el pedido"
            style={{ x }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerConfirm();
              }
            }}
            className="relative z-10 flex size-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg bg-[#6B8AFF] text-neutral-950 active:cursor-grabbing"
          >
            <ArrowRight size={16} strokeWidth={2} />
          </motion.button>
        </>
      )}
    </div>
  );
}`,
	},
	{
		id: "password-strength",
		category: "inputs",
		title: {
			es: "Contraseña con medidor de fuerza",
			en: "Password strength meter",
		},
		hint: {
			es: "Escribe letras, números y símbolos",
			en: "Type letters, numbers, and symbols",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un campo de contraseña con botón de mostrar/ocultar animado, medidor de fuerza de 4 segmentos y etiquetas de requisitos que se iluminan en tiempo real. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Campo de texto (autoComplete='new-password') con botón de ojo a la derecha que alterna entre password y text con una micro-transición del ícono (scale: 0.75 → 1, opacity: 0 → 1 en 160ms).\n- Evalúa 4 criterios en vivo: mínimo 8 caracteres, al menos una mayúscula (A–Z), al menos un número (0–9) y al menos un símbolo.\n- Debajo del input muestra 4 barras segmentadas (4px de alto) que se rellenan de izquierda a derecha (scaleX: 0 → 1 con origin-left durante 260ms, curva cubic-bezier(0.22, 1, 0.36, 1)) según cuántos criterios se cumplen, subiendo progresivamente el contraste hasta llegar al color acento en nivel 4/4.\n- Muestra la etiqueta del nivel actual ('Débil', 'Media', 'Buena', 'Fuerte') con cambio vertical suave (y: 6 → 0 en 180ms) junto a 4 indicadores compactos de cada criterio con check cuando se cumplen.\n- Accesibilidad: el botón de mostrar/ocultar usa aria-label y aria-pressed, el nivel de fuerza usa aria-live='polite' y respeta prefers-reduced-motion.",
			en: "Build a password input with an animated show/hide toggle, a 4-segment strength meter, and live rule chips. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Password input (autoComplete='new-password') with a right-side eye button that swaps between password and text with a quick icon transition (scale: 0.75 → 1, opacity: 0 → 1 over 160ms).\n- Evaluate 4 live checks: at least 8 characters, an uppercase letter (A–Z), a number (0–9), and a symbol.\n- Render 4 segmented bars (4px tall) below the input that fill left-to-right (scaleX: 0 → 1 with origin-left over 260ms, cubic-bezier(0.22, 1, 0.36, 1)) based on the score, stepping up contrast until reaching the full accent color at 4/4.\n- Display the active strength label ('Weak', 'Fair', 'Good', 'Strong') with a subtle vertical swap (y: 6 → 0 over 180ms) alongside 4 compact rule badges that light up with a check as each rule passes.\n- Accessibility: set aria-label and aria-pressed on the visibility toggle, announce strength via aria-live='polite', and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const LEVELS = ["Débil", "Media", "Buena", "Fuerte"] as const;

const RULES = [
  { id: "len", label: "8+ car.", test: (v: string) => v.length >= 8 },
  { id: "upper", label: "A–Z", test: (v: string) => /[A-Z]/.test(v) },
  { id: "num", label: "0–9", test: (v: string) => /\\d/.test(v) },
  { id: "sym", label: "Símbolo", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

export function PasswordStrengthInput() {
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);

  const results = RULES.map((rule) => rule.test(value));
  const score = results.filter(Boolean).length;
  const levelLabel = score > 0 ? LEVELS[score - 1] : "Nivel de seguridad";

  const barTone =
    score === 4
      ? "bg-[#6B8AFF]"
      : score === 3
        ? "bg-neutral-200"
        : score === 2
          ? "bg-neutral-400"
          : "bg-neutral-500";

  return (
    <div className="w-full max-w-[312px] space-y-3">
      <div className="flex items-center rounded-xl border border-neutral-800 bg-neutral-950 transition-colors focus-within:border-[#6B8AFF]">
        <input
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Escribe una contraseña…"
          aria-label="Contraseña"
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3.5 py-2.5 font-mono text-xs text-neutral-100 placeholder:text-neutral-500 outline-none"
        />
        <button
          type="button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
          className="mr-1.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-neutral-100"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visible ? "hide" : "show"}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.15, ease: EASE }}
              className="inline-flex"
            >
              {visible ? <EyeOff size={15} /> : <Eye size={15} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden>
        {[0, 1, 2, 3].map((segment) => {
          const active = segment < score;
          return (
            <div
              key={segment}
              className="h-1 overflow-hidden rounded-full bg-neutral-800"
            >
              <motion.span
                initial={false}
                animate={{ scaleX: active ? 1 : 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.26, ease: EASE }
                }
                className={\`block h-full w-full origin-left rounded-full transition-colors duration-250 \${barTone}\`}
              />
            </div>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
          <div aria-live="polite" className="relative h-4 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={levelLabel}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: EASE }}
                className={\`block \${score === 4 ? "text-[#6B8AFF]" : "text-neutral-400"}\`}
              >
                {levelLabel}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="tabular-nums text-neutral-500">{score}/4</span>
        </div>

        <ul className="grid grid-cols-4 gap-1.5">
          {RULES.map((rule, index) => {
            const passed = results[index];
            return (
              <li
                key={rule.id}
                className={\`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-1 font-mono text-[10px] transition-colors duration-200 \${
                  passed
                    ? "border-[#6B8AFF]/60 bg-[#6B8AFF]/10 text-[#6B8AFF]"
                    : "border-neutral-800 text-neutral-500"
                }\`}
              >
                <span aria-hidden className="inline-flex size-2.5 shrink-0 items-center justify-center">
                  {passed ? (
                    <Check size={10} strokeWidth={2.5} />
                  ) : (
                    <span className="size-1 rounded-full bg-neutral-600" />
                  )}
                </span>
                <span>{rule.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}`,
	},
	{
		id: "expandable-pill",
		category: "navigation",
		title: {
			es: "Aviso que se expande",
			en: "Expandable status island",
		},
		hint: {
			es: "Toca el aviso para ver el progreso",
			en: "Click the status badge to expand details",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un aviso de estado compacto (estilo Dynamic Island) que al hacer clic se expande suavemente con física de resorte para mostrar una barra de progreso y detalle en vivo sin provocar saltos externos de layout. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor externo de altura fija (124px) centrado para que expandir/contraer nunca empuje el contenido de alrededor.\n- En reposo: botón compacto de 216px × 42px con borde sutil, punto indicador vivo con pulso suave, título corto ('Pedido en camino') y tiempo estimado ('12 min') en tabular-nums.\n- Al hacer clic: el contenedor se anima simultáneamente en ancho (216px → 284px) y alto (42px → 114px) usando resorte físico (stiffness: 360, damping: 28, mass: 0.85).\n- El contenido expandido entra con fade + desplazamiento vertical suave (y: 6 → 0 en 180ms con ligero delay de 60ms) mostrando un texto breve de estado y una barra de progreso en 3 pasos (66% completado con animación scaleX desde origin-left).\n- Al volver a hacer clic o presionar Escape, el contenido se desvanece rápido y la cápsula vuelve con resorte a 216px × 42px.\n- Accesibilidad: botón nativo con aria-expanded, soporte de teclado (Enter/Space/Escape) y respeta prefers-reduced-motion desactivando el pulso y el rebote.",
			en: "Build a compact live status badge (Dynamic Island style) that expands smoothly with spring physics on click to reveal a progress bar and live details without causing surrounding layout shifts. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Fixed-height centered wrapper (124px) so expanding and collapsing never shifts surrounding content.\n- Collapsed: 216px × 42px button with a subtle border, a gently pulsing live dot, short status label ('Order on the way'), and tabular-nums ETA ('12 min').\n- On click: animate width (216px → 284px) and height (42px → 114px) together with spring physics (stiffness: 360, damping: 28, mass: 0.85).\n- Reveal expanded details with a crisp fade + upward slide (y: 6 → 0 over 180ms with a 60ms delay), showing a short status sentence and a 3-step progress rail (66% filled via scaleX from origin-left).\n- Clicking again or pressing Escape fades the details out and springs the pill cleanly back to 216px × 42px.\n- Accessibility: native button with aria-expanded, Enter/Space/Escape keyboard support, and respect prefers-reduced-motion by disabling pulse and spring overshoot.",
		},
		code: `"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const ISLAND_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.8,
} as const;

const STEPS = ["Listo", "En camino", "Entrega"] as const;

export function ExpandableStatusIsland() {
  const prefersReduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex h-[124px] items-center justify-center">
      <motion.button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && expanded) {
            e.preventDefault();
            setExpanded(false);
          }
        }}
        initial={false}
        animate={{
          width: expanded ? 304 : 260,
          height: expanded ? 116 : 44,
        }}
        transition={prefersReduced ? { duration: 0 } : ISLAND_SPRING}
        className="flex cursor-pointer flex-col justify-start overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-left transition-colors hover:border-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="flex h-6 w-full shrink-0 items-center justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="relative flex size-2 shrink-0">
              {!prefersReduced ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6B8AFF] opacity-60" />
              ) : null}
              <span className="relative inline-flex size-2 rounded-full bg-[#6B8AFF]" />
            </span>
            <span className="text-xs font-medium text-neutral-100">
              Pedido en camino
            </span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] tabular-nums text-[#6B8AFF]">
            <Package size={12} />
            12 min
          </span>
        </div>

        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.18,
                  delay: prefersReduced ? 0 : 0.05,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              exit={{
                opacity: 0,
                transition: { duration: 0.08, ease: "linear" },
              }}
              className="mt-2.5 w-[276px] shrink-0 space-y-2.5"
            >
              <p className="truncate text-[11px] text-neutral-400">
                El repartidor está a 3 cuadras de tu dirección.
              </p>

              <div className="space-y-1.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-800">
                  <motion.span
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: 0.66 }}
                    transition={{
                      duration: 0.42,
                      delay: prefersReduced ? 0 : 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="block h-full w-full origin-left rounded-full bg-[#6B8AFF]"
                  />
                </div>

                <div className="flex justify-between font-mono text-[10px] text-neutral-500">
                  {STEPS.map((step, index) => (
                    <span
                      key={step}
                      className={index <= 1 ? "text-[#6B8AFF]" : undefined}
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}`,
	},
	{
		id: "hover-preview-list",
		category: "cards",
		title: {
			es: "Lista con vista previa al cursor",
			en: "Cursor-following preview list",
		},
		hint: {
			es: "Recorre las filas con el cursor",
			en: "Sweep your cursor across the rows",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea una lista editorial de proyectos con una tarjeta flotante de vista previa que sigue suavemente el cursor por cada fila sin causar re-renders al mover el puntero. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Lista vertical de 4 filas divididas por líneas finas (1px), cada una con título a la izquierda y año en tabular-nums a la derecha. Al pasar sobre una fila, el título se desplaza sutilmente 4px a la derecha y resalta en color acento mientras las demás atenúan ligeramente su opacidad.\n- Tarjeta flotante de vista previa (124px × 84px, pointer-events: none) anclada absolutamente dentro de la lista que aparece al entrar (scale: 0.92 → 1, opacity: 0 → 1 en 180ms) y sigue las coordenadas (x, y) del puntero con inercia de resorte (useMotionValue + useSpring stiffness: 280, damping: 26, mass: 0.5).\n- Al cambiar de fila, la vista previa interior hace un crossfade limpio (160ms) mostrando la miniatura o esquema visual de esa fila.\n- Al salir de la lista (onPointerLeave), la tarjeta flotante se desvanece suavemente a opacity: 0 y scale: 0.94.\n- Accesibilidad: cada fila es un botón enfocable; en teclado o toque, al enfocar/tocar una fila fija la vista previa en una posición estable sin depender del cursor, y respeta prefers-reduced-motion desactivando el seguimiento dinámico.",
			en: "Build an editorial project list with a floating preview card that smoothly trails the cursor across rows without triggering re-renders on pointer move. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Vertical list of 4 rows separated by 1px hairlines, showing title on the left and tabular-nums year on the right. Hovered row nudges its title 4px right and highlights in the accent color while inactive rows dim gently.\n- Floating preview card (124px × 84px, pointer-events: none) positioned inside the list container that fades/scales in on enter (scale: 0.92 → 1, opacity: 0 → 1 over 180ms) and tracks pointer (x, y) with spring inertia (useMotionValue + useSpring stiffness: 280, damping: 26, mass: 0.5).\n- Switching rows crossfades the inner thumbnail/visual schematic cleanly over 160ms.\n- On pointer leave, fade and scale the preview out smoothly (opacity: 0, scale: 0.94).\n- Accessibility: make each row a focusable button, anchor the preview cleanly on focus/tap for keyboard and touch users, and respect prefers-reduced-motion by disabling cursor tracking.",
		},
		code: `"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

const PREVIEW_SPRING = { stiffness: 280, damping: 26, mass: 0.5 } as const;

const ITEMS = [
  { id: "landing", title: "Landing SaaS", tag: "Conversión", year: "2026" },
  { id: "dashboard", title: "Panel FinTech", tag: "Analytics", year: "2026" },
  { id: "mobile", title: "App Móvil", tag: "iOS · Android", year: "2025" },
  { id: "erp", title: "Sistema interno", tag: "Operaciones", year: "2025" },
] as const;

export function HoverPreviewList() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(140);
  const rawY = useMotionValue(24);
  const x = useSpring(rawX, PREVIEW_SPRING);
  const y = useSpring(rawY, PREVIEW_SPRING);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(Math.min(rect.width - 130, Math.max(70, e.clientX - rect.left + 18)));
    rawY.set(Math.min(rect.height - 88, Math.max(0, e.clientY - rect.top - 42)));
  }

  function focusRow(index: number) {
    setActiveIndex(index);
    rawX.set(148);
    rawY.set(Math.max(0, index * 38 - 10));
  }

  const activeItem = activeIndex !== null ? ITEMS[activeIndex] : null;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setActiveIndex(null)}
      className="relative w-full max-w-[290px]"
    >
      <ul className="divide-y divide-neutral-800 border-y border-neutral-800">
        {ITEMS.map((item, index) => {
          const isActive = activeIndex === index;
          const isDimmed = activeIndex !== null && !isActive;
          return (
            <li key={item.id}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => focusRow(index)}
                onClick={() => focusRow(index)}
                className={\`flex w-full cursor-pointer items-center justify-between py-2.5 text-left transition-opacity duration-200 \${
                  isDimmed ? "opacity-45" : "opacity-100"
                }\`}
              >
                <span
                  className={\`text-xs font-medium transition-all duration-200 \${
                    isActive ? "translate-x-1 text-[#6B8AFF]" : "text-neutral-100"
                  }\`}
                >
                  {item.title}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-neutral-500">
                  {item.year}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {activeItem ? (
          <motion.div
            aria-hidden
            style={prefersReduced ? { right: 0, top: 8 } : { x, y }}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute top-0 left-0 z-20 flex h-[84px] w-[124px] flex-col justify-between overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 p-2.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="size-1.5 rounded-full bg-[#6B8AFF]" />
              <span className="font-mono text-[9px] text-neutral-400">
                {activeItem.year}
              </span>
            </div>
            <div className="space-y-1">
              <div className="h-1.5 w-3/4 rounded-full bg-neutral-700" />
              <div className="h-1.5 w-1/2 rounded-full bg-neutral-800" />
            </div>
            <span className="truncate font-mono text-[10px] text-[#6B8AFF]">
              {activeItem.tag}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}`,
	},
	{
		id: "quantity-stepper",
		category: "buttons",
		title: {
			es: "Botón que se convierte en cantidad",
			en: "Add-to-quantity stepper button",
		},
		hint: {
			es: "Agrega y ajusta la cantidad con − y +",
			en: "Add an item and adjust with − and +",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un botón 'Agregar' que al presionarlo se transforma dentro del mismo contenedor (sin cambios de ancho) en un selector de cantidad (− / número / +) con contador deslizante direccional. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor de dimensiones fijas (156px × 44px) con overflow hidden para que la transformación nunca produzca saltos de layout.\n- Cuando la cantidad es 0: muestra un botón relleno con el color acento ('Agregar' + ícono de suma) con hundimiento táctil scale(0.97) al presionar.\n- Al hacer clic en 'Agregar' (cantidad pasa a 1): el botón cambia con transición vertical suave (y: 10 → 0, opacity: 0 → 1 en 180ms) a un control de 3 columnas: botón restar (izquierda), número centrado en tabular-nums, botón sumar (derecha).\n- Al sumar (+), el número nuevo entra desde abajo (y: 12 → 0) mientras el anterior sale hacia arriba (y: -12); al restar (−), entra en sentido inverso (y: -12 → 0).\n- Cuando la cantidad es 1, el botón izquierdo cambia su ícono de '−' a un ícono de papelera; al presionarlo regresa la cantidad a 0 y vuelve suavemente al botón 'Agregar'.\n- Limita el máximo a 9 unidades deshabilitando '+' con baja opacidad cuando llega al tope.\n- Accesibilidad: aria-label claro en restar/quitar/sumar, aria-live='polite' en el contador y respeta prefers-reduced-motion.",
			en: "Build an 'Add' button that morphs inside the exact same container (zero width shift) into a quantity stepper (− / count / +) with a directional rolling counter. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Fixed-size container (156px × 44px) with overflow hidden so morphing never causes layout shifts.\n- When count is 0: render an accent-filled 'Add' button with a plus icon and a subtle press scale (0.97).\n- Clicking 'Add' (count becomes 1) swaps cleanly with a 180ms vertical transition (y: 10 → 0, opacity: 0 → 1) into a 3-part control: decrement button (left), centered tabular-nums count, increment button (right).\n- Incrementing rolls the new digit upward (enters from y: 12, exits to y: -12); decrementing reverses direction (enters from y: -12, exits to y: 12).\n- When count is 1, swap the left button icon from minus to a trash icon; clicking it resets count to 0 and morphs back to 'Add'.\n- Cap the maximum at 9 and disable '+' softly when reached.\n- Accessibility: clear aria-labels for decrease/remove/increase, aria-live='polite' on the count, and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_QTY = 9;

export function QuantityStepperButton({
  onChange,
}: {
  onChange?: (qty: number) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [qty, setQty] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  function update(next: number) {
    const clamped = Math.max(0, Math.min(MAX_QTY, next));
    setDirection(clamped >= qty ? 1 : -1);
    setQty(clamped);
    onChange?.(clamped);
  }

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        className={\`relative h-11 w-[156px] overflow-hidden rounded-xl border transition-colors duration-200 \${
          qty > 0
            ? "border-[#6B8AFF] bg-neutral-950"
            : "border-[#6B8AFF] bg-[#6B8AFF]"
        }\`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {qty === 0 ? (
            <motion.button
              key="add"
              type="button"
              onClick={() => update(1)}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.16, ease: EASE }}
              className="flex h-full w-full cursor-pointer items-center justify-center gap-2 text-xs font-semibold text-neutral-950"
            >
              <Plus size={15} strokeWidth={2.25} />
              <span>Agregar</span>
            </motion.button>
          ) : (
            <motion.div
              key="stepper"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.16, ease: EASE }}
              className="grid h-full w-full grid-cols-[40px_1fr_40px] items-center px-1"
            >
              <motion.button
                type="button"
                aria-label={qty === 1 ? "Quitar producto" : "Restar uno"}
                onClick={() => update(qty - 1)}
                whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-[#6B8AFF]"
              >
                {qty === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
              </motion.button>

              <span
                aria-live="polite"
                className="relative flex h-6 items-center justify-center overflow-hidden font-mono text-sm font-semibold tabular-nums text-[#6B8AFF]"
              >
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.span
                    key={qty}
                    initial={
                      prefersReduced ? { opacity: 0 } : { opacity: 0, y: direction * 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced ? { opacity: 0 } : { opacity: 0, y: direction * -12 }
                    }
                    transition={{ duration: 0.18, ease: EASE }}
                  >
                    {qty}
                  </motion.span>
                </AnimatePresence>
              </span>

              <motion.button
                type="button"
                aria-label="Sumar uno"
                disabled={qty >= MAX_QTY}
                onClick={() => update(qty + 1)}
                whileTap={qty < MAX_QTY && !prefersReduced ? { scale: 0.88 } : undefined}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-[#6B8AFF] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus size={14} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <span className="font-mono text-[11px] text-neutral-400">
        Plan Pro · USD 49
      </span>
    </div>
  );
}`,
	},
	{
		id: "toast-stack",
		category: "feedback",
		title: {
			es: "Notificaciones apiladas",
			en: "Stacked toast notifications",
		},
		hint: {
			es: "Pulsa varias veces para apilar avisos",
			en: "Click a few times to stack notifications",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un disparador de notificaciones apiladas (toasts) en profundidad donde cada aviso nuevo entra desde abajo con física de resorte y empuja suavemente a los anteriores hacia atrás. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Botón disparador ('Mostrar aviso') con hundimiento táctil scale(0.97) arriba de una zona reservada de altura fija (86px) para que aparecer/desaparecer nunca empuje el layout.\n- Mantiene hasta 3 avisos visibles a la vez (el más reciente al frente con z-index más alto).\n- Cada aviso entra desde y: 18px, scale: 0.94, opacity: 0 hasta su posición en pila usando resorte (stiffness: 380, damping: 28, mass: 0.8); los avisos anteriores retroceden a y: -index * 10px, scale: 1 - index * 0.06 y opacity: 1 - index * 0.28.\n- Incluye botón 'X' para cerrar el aviso frontal y autocierre suave tras 3.2s; al salir se desliza hacia abajo (y: 12px, opacity: 0 en 160ms).\n- Accesibilidad: envuelve la pila en role='status' aria-live='polite' y da aria-label al botón de cerrar.",
			en: "Build a stacked toast notification trigger where each new toast springs in from below and gently pushes older toasts back in depth. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Trigger button ('Show toast') with a subtle press scale (0.97) above a fixed-height stack area (86px) so showing/hiding never shifts surrounding layout.\n- Keep up to 3 visible toasts at once (newest in front with highest z-index).\n- Each new toast enters from y: 18px, scale: 0.94, opacity: 0 using spring physics (stiffness: 380, damping: 28, mass: 0.8); older toasts step back to y: -index * 10px, scale: 1 - index * 0.06, and opacity: 1 - index * 0.28.\n- Include a close 'X' button on the front toast and auto-dismiss after 3.2s; on exit slide downward cleanly (y: 12px, opacity: 0 over 160ms).\n- Accessibility: wrap the stack in role='status' aria-live='polite' and provide an aria-label on the dismiss button.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type ToastItem = {
  id: number;
  text: string;
};

const TOAST_SPRING = { type: "spring", stiffness: 380, damping: 28, mass: 0.8 } as const;
const MESSAGES = ["Cambios guardados", "Enlace copiado", "Deploy completado"] as const;

export function ToastStack() {
  const prefersReduced = useReducedMotion();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  function dismiss(id: number) {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }

  function pushToast() {
    const id = ++idRef.current;
    const text = MESSAGES[(id - 1) % MESSAGES.length];
    setToasts((prev) => [{ id, text }, ...prev].slice(0, 3));

    const timer = setTimeout(() => dismiss(id), 3200);
    timersRef.current.set(id, timer);
  }

  return (
    <div className="flex w-full max-w-[260px] flex-col items-center gap-5">
      <motion.button
        type="button"
        onClick={pushToast}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.14 }}
        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-neutral-100 transition-colors hover:border-[#6B8AFF]"
      >
        <Bell size={14} />
        <span>Mostrar aviso</span>
      </motion.button>

      <div
        role="status"
        aria-live="polite"
        className="relative h-[74px] w-full"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast, index) => (
            <motion.div
              key={toast.id}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{
                opacity: 1 - index * 0.28,
                y: -index * 10,
                scale: 1 - index * 0.06,
              }}
              exit={
                prefersReduced
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : { opacity: 0, y: 12, scale: 0.95, transition: { duration: 0.16 } }
              }
              transition={prefersReduced ? { duration: 0.12 } : TOAST_SPRING}
              style={{ zIndex: 10 - index }}
              className="absolute inset-x-0 bottom-0 flex h-11 items-center justify-between gap-2.5 rounded-xl border border-neutral-700 bg-neutral-950 px-3.5 shadow-lg"
            >
              <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-neutral-100">
                <Check size={14} className="shrink-0 text-[#6B8AFF]" />
                <span className="truncate">{toast.text}</span>
              </span>

              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => dismiss(toast.id)}
                className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-neutral-100"
              >
                <X size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}`,
	},
	{
		id: "rolling-price",
		category: "text",
		title: {
			es: "Precio con dígitos giratorios",
			en: "Odometer rolling price",
		},
		hint: {
			es: "Alterna entre Mensual y Anual",
			en: "Toggle between Monthly and Yearly",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea un selector de precio Mensual / Anual donde cada dígito del monto gira verticalmente de forma independiente (efecto odómetro) al cambiar de plan. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Arriba, un selector segmentado compacto ('Mensual' / 'Anual −20%') con fondo deslizante por resorte (stiffness: 380, damping: 30).\n- Debajo, el precio en tipografía grande tabular-nums (ej. '$49 / mes' en mensual y '$39 / mes' en anual).\n- Divide los dígitos en caracteres individuales dentro de celdas de ancho 1ch y altura fija con overflow hidden para que nunca haya saltos horizontales.\n- Al cambiar de plan, cada dígito que cambia gira en dirección coherente (si sube entra desde abajo y: 100% → 0%; si baja entra desde arriba y: -100% → 0%) con un pequeño escalonamiento de 35ms por dígito y curva cubic-bezier(0.22, 1, 0.36, 1) en 280ms.\n- Accesibilidad: el selector usa role='tablist' / role='tab', el precio usa aria-live='polite' y respeta prefers-reduced-motion cambiando los dígitos sin giro.",
			en: "Build a Monthly / Yearly pricing toggle where each digit of the price rolls vertically on its own (odometer effect) when switching plans. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- At the top, a compact segmented toggle ('Monthly' / 'Yearly −20%') with a spring sliding background (stiffness: 380, damping: 30).\n- Below, render the price in large tabular-nums typography (e.g. '$49 / mo' monthly and '$39 / mo' yearly).\n- Split the number into individual digit slots with fixed 1ch width and fixed height + overflow hidden so widths never shift.\n- When toggling plans, each changing digit rolls directionally (upward when increasing: y 100% → 0%; downward when decreasing: y -100% → 0%) with a 35ms per-digit stagger over 280ms using cubic-bezier(0.22, 1, 0.36, 1).\n- Accessibility: use role='tablist' / role='tab' on the toggle, aria-live='polite' on the price, and respect prefers-reduced-motion by disabling vertical roll.",
		},
		code: `"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function RollingPrice() {
  const prefersReduced = useReducedMotion();
  const [yearly, setYearly] = useState(false);

  const amount = yearly ? 39 : 49;
  const direction = yearly ? -1 : 1;
  const digits = String(amount).split("");

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        role="tablist"
        aria-label="Frecuencia de cobro"
        className="relative inline-grid grid-cols-2 rounded-xl border border-neutral-800 bg-neutral-950 p-1"
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ x: yearly ? "100%" : "0%" }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 380, damping: 30 }
          }
          className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-[#6B8AFF]"
        />

        <button
          type="button"
          role="tab"
          aria-selected={!yearly}
          onClick={() => setYearly(false)}
          className={\`relative z-10 cursor-pointer px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 \${
            !yearly ? "text-neutral-950" : "text-neutral-400 hover:text-neutral-100"
          }\`}
        >
          Mensual
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={yearly}
          onClick={() => setYearly(true)}
          className={\`relative z-10 cursor-pointer px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 \${
            yearly ? "text-neutral-950" : "text-neutral-400 hover:text-neutral-100"
          }\`}
        >
          Anual −20%
        </button>
      </div>

      <div aria-live="polite" className="flex items-end">
        <span className="mr-0.5 self-start pt-1 font-mono text-lg leading-none text-neutral-400">
          $
        </span>
        <span className="inline-flex font-mono text-4xl font-bold leading-none tabular-nums text-neutral-100">
          {digits.map((digit, index) => (
            <span
              key={index}
              className="relative inline-flex h-[1em] w-[1ch] items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={digit}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { y: \`\${direction * 100}%\`, opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { y: \`\${direction * -100}%\`, opacity: 0 }
                  }
                  transition={{
                    duration: 0.28,
                    delay: prefersReduced ? 0 : index * 0.035,
                    ease: EASE,
                  }}
                >
                  {digit}
                </motion.span>
              </AnimatePresence>
            </span>
          ))}
        </span>
        <span className="ml-1.5 pb-1 font-mono text-xs leading-none text-neutral-400">
          / mes
        </span>
      </div>
    </div>
  );
}`,
	},
	{
		id: "scramble-text",
		category: "text",
		title: {
			es: "Texto que se descifra en hover",
			en: "Scramble decode text",
		},
		hint: {
			es: "Pasa el cursor o haz clic en el botón",
			en: "Hover or click the button to decode",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un botón técnico con texto que se descifra letra por letra (efecto scramble) al pasar el cursor o hacer clic, manteniendo ancho estable en todo momento. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Usa fuente monoespaciada (font-mono) para que cada carácter ocupe exactamente el mismo ancho y el botón nunca vibre ni cambie de tamaño durante el efecto.\n- Al hacer hover, focus o clic, ejecuta un bucle con requestAnimationFrame durante ~420ms: cada carácter no resuelto cicla por un conjunto de glifos técnicos ('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#') cada ~28ms mientras los caracteres se van fijando progresivamente de izquierda a derecha hasta revelar la frase exacta (conservando siempre los espacios intactos).\n- Al terminar, muestra siempre el texto original limpio y cancela cualquier animación anterior si el usuario vuelve a dispararlo rápido.\n- Al presionar, aplica un hundimiento táctil sutil scale(0.97).\n- Accesibilidad: el texto real queda en un <span className='sr-only'> (o aria-label) mientras el texto animado lleva aria-hidden='true' para que los lectores de pantalla no lean caracteres aleatorios, y respeta prefers-reduced-motion desactivando el scramble.",
			en: "Build a technical button whose label scrambles and decodes character by character on hover or click while keeping a completely steady width. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Use a monospace font (font-mono) so every character has identical width and the button never jitters or resizes during the scramble.\n- On hover, focus, or click, run a requestAnimationFrame loop over ~420ms: unresolved characters cycle through technical glyphs ('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#') roughly every 28ms while characters lock into place progressively from left to right (keeping spaces untouched).\n- Cancel any in-flight frame if re-triggered quickly, and always settle on the exact original label.\n- Apply a subtle tactile press scale (0.97) on tap.\n- Accessibility: expose the real label via aria-label (or sr-only) and mark the animated text aria-hidden='true' so screen readers never announce gibberish, and respect prefers-reduced-motion by skipping the scramble.",
		},
		code: `"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#";
const DURATION_MS = 420;
const TICK_MS = 28;

export function ScrambleTextButton({
  label = "DESPLEGAR AHORA",
  onClick,
}: {
  label?: string;
  onClick?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(label);
  const rafRef = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => cancel, [cancel]);

  const scramble = useCallback(() => {
    if (prefersReduced) return;
    cancel();
    const start = performance.now();
    let lastTick = 0;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      if (progress >= 1) {
        setDisplay(label);
        rafRef.current = null;
        return;
      }

      if (now - lastTick >= TICK_MS) {
        lastTick = now;
        const locked = Math.floor(progress * label.length);
        const next = label
          .split("")
          .map((char, index) => {
            if (char === " " || index < locked) return char;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");
        setDisplay(next);
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [cancel, label, prefersReduced]);

  return (
    <motion.button
      type="button"
      aria-label={label}
      onMouseEnter={scramble}
      onFocus={scramble}
      onClick={() => {
        scramble();
        onClick?.();
      }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.14 }}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-neutral-700 bg-neutral-900 px-5 py-2.5 font-mono text-xs font-medium tracking-[0.14em] text-neutral-100 transition-colors duration-200 hover:border-[#6B8AFF] hover:text-[#6B8AFF]"
    >
      <Terminal size={14} aria-hidden />
      <span aria-hidden>{display}</span>
    </motion.button>
  );
}`,
	},
	{
		id: "copy-command",
		category: "feedback",
		title: {
			es: "Copiar comando con confirmación",
			en: "Copy command with feedback",
		},
		hint: {
			es: "Haz clic para copiar el comando",
			en: "Click to copy the terminal command",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion", "lucide-react"],
		installCommand: "npm i framer-motion lucide-react",
		prompt: {
			es: "Crea un chip de comando de terminal clicable que copia el texto al portapapeles y cambia de forma fluida entre 'Copiar' y 'Copiado' sin ningún salto de ancho. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Contenedor tipo terminal en fuente monoespaciada con prefijo '$', el comando ('pnpm add framer-motion') y un badge de estado a la derecha con ancho mínimo fijo (min-w-[88px]) y overflow hidden.\n- Al hacer clic: copia el comando usando navigator.clipboard.writeText (con fallback seguro), ilumina el borde con el color acento y el badge cambia de fondo al color acento.\n- Dentro del badge, el estado 'Copiar' (ícono Copy) sale hacia arriba (y: -8, opacity: 0) y entra 'Copiado' con un check que hace un pop de resorte (scale: 0.6 → 1, stiffness: 440, damping: 20) desde abajo (y: 8 → 0) en 160ms.\n- Tras 1.6 segundos regresa suavemente a 'Copiar', reiniciando el timer si el usuario vuelve a hacer clic antes.\n- Al presionar el chip entero, aplica un leve hundimiento táctil scale(0.98).\n- Accesibilidad: botón nativo con aria-label descriptivo y aria-live='polite' para anunciar 'Copiado'.",
			en: "Build a clickable terminal command chip that copies text to the clipboard and smoothly transitions between 'Copy' and 'Copied' with zero width shift. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Monospace terminal-style pill showing a '$' prefix, the command ('pnpm add framer-motion'), and a right-side status badge with a fixed minimum width (min-w-[88px]) and overflow hidden.\n- On click: copy the command via navigator.clipboard.writeText (with a safe fallback), highlight the outer border in the project's accent color, and flip the badge background to the accent fill.\n- Inside the badge, slide 'Copy' (Copy icon) up and out (y: -8, opacity: 0) while 'Copied' slides in from below (y: 8 → 0 over 160ms) with a spring-popped Check icon (scale: 0.6 → 1, stiffness: 440, damping: 20).\n- Reset cleanly back to 'Copy' after 1.6s, restarting the timer if clicked again early.\n- Apply a subtle tactile press scale (0.98) on the whole chip.\n- Accessibility: native button with a clear aria-label and aria-live='polite' status announcement.",
		},
		code: `"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CopyCommandChip({
  command = "pnpm add framer-motion",
}: {
  command?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = command;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      aria-label={\`Copiar \${command}\`}
      aria-live="polite"
      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.14, ease: EASE }}
      className={\`inline-flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-xl border py-1.5 pr-1.5 pl-3.5 font-mono text-xs transition-colors duration-200 \${
        copied
          ? "border-[#6B8AFF] bg-neutral-950"
          : "border-neutral-800 bg-neutral-950 hover:border-neutral-600"
      }\`}
    >
      <span className="inline-flex items-center gap-2 text-neutral-200">
        <span aria-hidden className="text-[#6B8AFF]">
          $
        </span>
        <span>{command}</span>
      </span>

      <span
        className={\`relative inline-flex h-8 min-w-[88px] items-center justify-center overflow-hidden rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-200 \${
          copied
            ? "border-[#6B8AFF] bg-[#6B8AFF] text-neutral-950"
            : "border-neutral-800 bg-neutral-900 text-neutral-300"
        }\`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: EASE }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <motion.span
                initial={prefersReduced ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 440, damping: 20 }}
                className="inline-flex"
              >
                <Check size={12} strokeWidth={2.5} />
              </motion.span>
              <span>Copiado</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: EASE }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Copy size={12} />
              <span>Copiar</span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}`,
	},
	{
		id: "bookmark-save",
		category: "feedback",
		title: {
			es: "Guardar con marcador que se llena",
			en: "Animated fill bookmark button",
		},
		hint: {
			es: "Haz clic para guardar o quitar el marcador",
			en: "Click to save or unsave the bookmark",
		},
		requirements: ["React", "Tailwind CSS", "framer-motion"],
		installCommand: "npm i framer-motion",
		prompt: {
			es: "Crea un botón de 'Guardar' con un ícono SVG de marcador (bookmark) que se rellena de arriba hacia abajo con un leve rebote táctil y cambio simultáneo de etiqueta sin ningún salto de ancho. Adáptalo al stack, estilos y librería de animaciones que ya usa mi proyecto (o CSS/JS nativo si no tiene ninguna), sin instalar dependencias nuevas.\n\nComportamiento exacto:\n- Botón de altura fija (h-11) con hundimiento scale(0.96) al presionar.\n- Ícono SVG de marcador (16px × 16px, shrink-0) con contorno base y una capa interna recortada con <clipPath> (usando un ID único por instancia vía useId) cuyo rectángulo interior anima height de 0 → 24 desde y=0 en 260ms con curva cubic-bezier(0.22, 1, 0.36, 1) al activar 'Guardado'.\n- Al activarse, el marcador realiza un pequeño impulso vertical (y: [0, 2.5, -1.5, 0], scale: [1, 0.92, 1.12, 1] en 340ms) y 3 pequeños destellos circulares salen suavemente hacia arriba y se desvanecen.\n- La etiqueta usa un inline-grid de 1 celda (h-5 overflow-hidden) con ambos textos ('Guardar' y 'Guardado') como sizers invisibles en col-start-1 row-start-1 para reservar el ancho máximo sin saltos en ningún idioma ni tipografía; los estados entran y salen en simultáneo en vertical (y: 10 → 0 → -10 en 200ms).\n- Al desactivar, el relleno vuelve suavemente a height: 0 sin destellos.\n- Accesibilidad: usa aria-pressed, aria-live='polite' y respeta prefers-reduced-motion.",
			en: "Build a 'Save' toggle button with an SVG bookmark icon that fills from top to bottom with a subtle tactile bounce and a simultaneous vertical label swap with zero width shift. Adapt it to my project's existing stack, styling system, and animation library (or native CSS/JS if none is installed), without adding new dependencies.\n\nExact behavior:\n- Fixed-height button (h-11) with a subtle press scale (0.96).\n- 16px × 16px inline SVG bookmark (shrink-0) with an outline path and an inner fill clipped via <clipPath> (unique ID per instance using useId) whose inner rect animates height from 0 → 24 from y=0 over 260ms with cubic-bezier(0.22, 1, 0.36, 1) when saved.\n- On save, give the bookmark a gentle dip-and-pop (y: [0, 2.5, -1.5, 0], scale: [1, 0.92, 1.12, 1] over 340ms) and emit 3 tiny upward dot sparks that fade out cleanly.\n- Use a single-cell inline-grid (h-5 overflow-hidden) with both labels ('Save' and 'Saved') rendered as invisible width sizers in col-start-1 row-start-1 so the button width never shifts in any locale or font; animate incoming and outgoing labels simultaneously in vertical motion (y: 10 → 0 → -10 over 200ms).\n- On unsave, smoothly retract the fill back to height: 0 with no sparks.\n- Accessibility: set aria-pressed and aria-live='polite', and respect prefers-reduced-motion.",
		},
		code: `"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPARKS = [
  { id: 0, x: -10, y: -14 },
  { id: 1, x: 0, y: -18 },
  { id: 2, x: 10, y: -14 },
] as const;

export function BookmarkSaveButton({
  idleLabel = "Guardar",
  savedLabel = "Guardado",
  defaultSaved = false,
  onChange,
}: {
  idleLabel?: string;
  savedLabel?: string;
  defaultSaved?: boolean;
  onChange?: (saved: boolean) => void;
}) {
  const prefersReduced = useReducedMotion();
  const clipId = useId();
  const [saved, setSaved] = useState(defaultSaved);
  const [burstKey, setBurstKey] = useState(0);

  function toggle() {
    setSaved((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      onChange?.(next);
      return next;
    });
  }

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-live="polite"
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.14, ease: EASE }}
      className={\`relative inline-flex h-11 cursor-pointer select-none items-center justify-center gap-2.5 rounded-lg border px-4 text-xs font-medium transition-colors duration-200 \${
        saved
          ? "border-[#6B8AFF] bg-[#6B8AFF]/12 text-[#6B8AFF]"
          : "border-neutral-700 bg-neutral-900 text-neutral-200 hover:border-neutral-500"
      }\`}
    >
      <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
        {!prefersReduced && saved && burstKey > 0 ? (
          <span
            key={burstKey}
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {SPARKS.map((spark) => (
              <motion.span
                key={spark.id}
                initial={{ x: 0, y: -2, scale: 0, opacity: 1 }}
                animate={{
                  x: spark.x,
                  y: spark.y,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.42, ease: EASE }}
                className="absolute size-1 rounded-full bg-[#6B8AFF]"
              />
            ))}
          </span>
        ) : null}

        <motion.svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4 overflow-visible"
          animate={
            prefersReduced
              ? undefined
              : saved
                ? { y: [0, 2.5, -1.5, 0], scale: [1, 0.92, 1.12, 1] }
                : { y: 0, scale: 1 }
          }
          transition={{ duration: 0.34, ease: EASE }}
        >
          <defs>
            <clipPath id={clipId}>
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </clipPath>
          </defs>

          <g clipPath={\`url(#\${clipId})\`}>
            <motion.rect
              x="0"
              y="0"
              width="24"
              fill="currentColor"
              initial={false}
              animate={{ height: saved ? 24 : 0 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.26, ease: EASE }}
            />
          </g>

          <path
            d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>

      <span className="relative inline-grid h-5 items-center overflow-hidden">
        <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {idleLabel}
        </span>
        <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {savedLabel}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={saved ? "saved" : "idle"}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="col-start-1 row-start-1 text-left whitespace-nowrap"
          >
            {saved ? savedLabel : idleLabel}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}`,
	},
];
