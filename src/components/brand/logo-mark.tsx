import { useId, type SVGProps } from "react";

export function LogoMark(props: SVGProps<SVGSVGElement>) {
  const id = useId().replace(/:/g, "");

  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient
          id={`${id}-main`}
          x1="15"
          y1="13"
          x2="80"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#20E4E5" />
          <stop offset="1" stopColor="#2738D8" />
        </linearGradient>
        <linearGradient
          id={`${id}-ribbon`}
          x1="20"
          y1="92"
          x2="83"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#39D8E0" />
          <stop offset=".58" stopColor="#126B9F" />
          <stop offset="1" stopColor="#071126" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id}-main)`}
        d="M16 82V20c0-5.8 6.8-8.4 10.5-4.2L82 76v15L31 38v27L16 82Z"
      />
      <path
        fill={`url(#${id}-ribbon)`}
        d="m19.2 80.8 46-58.2c4.2-5.3 11.6-6.1 16.3-1.6 4.7 4.4 4.8 11.4.5 16.7L36 91.9c-4.3 5.4-11.3 6-16 1.8-4.8-4.3-5.1-9.9-.8-12.9Z"
      />
      <path
        fill="#21E1E5"
        d="M23 80.4 67.7 24c2.8-3.5 6.9-4.7 10.4-3.1L32.5 79.7v-14L19.2 80.8l3.8-.4Z"
        opacity=".55"
      />
    </svg>
  );
}
