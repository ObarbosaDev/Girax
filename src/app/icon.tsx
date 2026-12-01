import { ImageResponse } from "next/og";

// Ícone da aba: a moldura do G de lâminas em prata sobre preto, com o esporão dourado.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icone() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0b0c0f", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="56" height="21" viewBox="0 0 404 146">
          <g transform="translate(62 4) skewX(-24)">
            <path d="M84 0 H340 V30 H6 Q10 0 84 0 Z" fill="#f5f6f7" />
            <path d="M0 38 H44 V104 H0 Z" fill="#f5f6f7" />
            <path d="M50 110 H152 V136 H50 Q0 136 0 110 Z" fill="#f5f6f7" />
            <path d="M160 110 H226 V136 H160 Z" fill="#f5f6f7" />
            <path d="M234 110 H270 V136 H234 Z" fill="#f5f6f7" />
            <path d="M304 74 H340 V136 H304 Z" fill="#d4af37" />
            <path d="M262 74 H340 V98 H262 Z" fill="#d4af37" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
